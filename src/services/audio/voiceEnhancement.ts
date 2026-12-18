import type {
  DetectedSilenceCut,
  SilenceRemovalPreset,
  VoiceAnalysisSummary,
  VoiceEnhancementSettings,
  VoiceFillerCandidate,
  VoiceoverSegmentMapEntry,
} from '../../types/audio';
import { computePeaksFromBuffer } from './audioProcessing';

export const SILENCE_PRESET_CONFIGS: Record<
  Exclude<SilenceRemovalPreset, 'custom'>,
  Pick<
    VoiceEnhancementSettings,
    | 'silenceThresholdOffsetDb'
    | 'minSilenceDurationSeconds'
    | 'preSpeechBufferSeconds'
    | 'postSpeechBufferSeconds'
    | 'maxPauseSeconds'
    | 'crossfadeSeconds'
  >
> = {
  gentle: {
    silenceThresholdOffsetDb: -24,
    minSilenceDurationSeconds: 0.65,
    preSpeechBufferSeconds: 0.22,
    postSpeechBufferSeconds: 0.16,
    maxPauseSeconds: 0.34,
    crossfadeSeconds: 0.012,
  },
  balanced: {
    silenceThresholdOffsetDb: -21,
    minSilenceDurationSeconds: 0.5,
    preSpeechBufferSeconds: 0.16,
    postSpeechBufferSeconds: 0.12,
    maxPauseSeconds: 0.26,
    crossfadeSeconds: 0.01,
  },
};

export const DEFAULT_VOICE_ENHANCEMENT_SETTINGS: VoiceEnhancementSettings = {
  noiseReduction: true,
  silenceRemoval: true,
  silencePreset: 'gentle',
  ...SILENCE_PRESET_CONFIGS.gentle,
  normalization: true,
  deEss: true,
  clarityEq: true,
  compressionIntensity: 'medium',
  playbackRate: 1.0,
  removedFillerIds: [],
  restoredCutIds: [],
};

interface CutInterval {
  start: number;
  end: number;
  keepDuration: number;
}

function dbFromAmplitude(amp: number): number {
  return 20 * Math.log10(Math.max(1e-7, amp));
}

function amplitudeFromDb(db: number): number {
  return Math.pow(10, db / 20);
}

/**
 * Decodes any Blob or URL string via browser AudioContext.
 */
export async function decodeAudioSource(
  source: Blob | string,
): Promise<AudioBuffer> {
  let arrayBuffer: ArrayBuffer;
  if (typeof source === 'string') {
    const res = await fetch(source);
    if (!res.ok) {
      throw new Error(`Failed to fetch audio source (${res.status})`);
    }
    arrayBuffer = await res.arrayBuffer();
  } else {
    arrayBuffer = await source.arrayBuffer();
  }

  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext: typeof AudioContext })
      .webkitAudioContext;
  if (!AudioCtx) {
    throw new Error('Web Audio API is unavailable in this browser.');
  }
  const ctx = new AudioCtx();
  try {
    return await ctx.decodeAudioData(arrayBuffer.slice(0));
  } finally {
    await ctx.close().catch(() => {});
  }
}

/**
 * Analyzes an AudioBuffer for noise floor, active speech RMS, clipping,
 * silence gaps (via adaptive threshold), and potential hesitation fillers.
 */
export function analyzeVoiceAudioBuffer(
  buffer: AudioBuffer,
  settings: VoiceEnhancementSettings = DEFAULT_VOICE_ENHANCEMENT_SETTINGS,
  presetFillers: VoiceFillerCandidate[] = [],
): VoiceAnalysisSummary {
  const ch0 = buffer.getChannelData(0);
  const sr = buffer.sampleRate;
  const totalDur = buffer.duration;
  const winSamples = Math.max(1, Math.round(sr * 0.02)); // 20ms frame

  let peak = 0;
  let sumSq = 0;
  let clippingSamples = 0;

  for (let i = 0; i < ch0.length; i++) {
    const a = Math.abs(ch0[i]);
    if (a > peak) peak = a;
    if (a >= 0.99) clippingSamples++;
    sumSq += ch0[i] * ch0[i];
  }

  const rmsDb = dbFromAmplitude(Math.sqrt(sumSq / Math.max(1, ch0.length)));
  const peakDb = dbFromAmplitude(peak);

  const envFrames: { t: number; db: number; zcr: number }[] = [];
  for (let start = 0; start < ch0.length; start += winSamples) {
    const end = Math.min(ch0.length, start + winSamples);
    let sq = 0;
    let zeroCrossings = 0;
    for (let j = start; j < end; j++) {
      const s = ch0[j];
      sq += s * s;
      if (j > start && ((s >= 0 && ch0[j - 1] < 0) || (s < 0 && ch0[j - 1] >= 0))) {
        zeroCrossings++;
      }
    }
    const count = Math.max(1, end - start);
    envFrames.push({
      t: Number((start / sr).toFixed(3)),
      db: dbFromAmplitude(Math.sqrt(sq / count)),
      zcr: zeroCrossings / count,
    });
  }

  const sortedDb = [...envFrames.map((e) => e.db)].sort((a, b) => a - b);
  const noiseFloorDb =
    sortedDb[Math.min(sortedDb.length - 1, Math.floor(sortedDb.length * 0.1))] ??
    -75;
  const speechP90Db =
    sortedDb[Math.min(sortedDb.length - 1, Math.floor(sortedDb.length * 0.9))] ??
    -24;

  // Speech-aware hysteresis VAD: combines adaptive energy + zero-crossing rate
  // so quiet Hindi/English consonants (/s/, /h/, /k/, /p/) are never cut.
  const silenceExitDb = Math.max(
    noiseFloorDb + 11,
    speechP90Db + (settings.silenceThresholdOffsetDb ?? -24),
  );
  const speechEnterDb = silenceExitDb + 3.5;
  const minSilenceDur = Math.max(0.5, settings.minSilenceDurationSeconds ?? 0.65);

  const detectedSilences: { start: number; end: number; duration: number }[] =
    [];
  let inSpeech = true;
  let consecutiveSilentFrames = 0;
  let curStart: number | null = null;

  for (const frame of envFrames) {
    const isConsonantActivity = frame.db >= noiseFloorDb + 8 && frame.zcr >= 0.14;
    const isSpeechFrame = inSpeech
      ? frame.db >= silenceExitDb || isConsonantActivity
      : frame.db >= speechEnterDb || isConsonantActivity;

    if (!isSpeechFrame) {
      consecutiveSilentFrames++;
      // Require 120ms (6 frames) of continuous non-speech before marking silence
      if (inSpeech && consecutiveSilentFrames >= 6) {
        inSpeech = false;
        curStart = Math.max(0, frame.t - 0.1);
      }
    } else {
      consecutiveSilentFrames = 0;
      if (!inSpeech && curStart !== null) {
        const dur = frame.t - curStart;
        if (dur >= minSilenceDur) {
          detectedSilences.push({
            start: Number(curStart.toFixed(3)),
            end: Number(frame.t.toFixed(3)),
            duration: Number(dur.toFixed(3)),
          });
        }
        curStart = null;
      }
      inSpeech = true;
    }
  }
  if (!inSpeech && curStart !== null) {
    const dur = totalDur - curStart;
    if (dur >= minSilenceDur) {
      detectedSilences.push({
        start: Number(curStart.toFixed(3)),
        end: Number(totalDur.toFixed(3)),
        duration: Number(dur.toFixed(3)),
      });
    }
  }

  // Detect short isolated hesitation bursts between two silences if no preset fillers given
  const fillerCandidates: VoiceFillerCandidate[] =
    presetFillers.length > 0
      ? presetFillers.map((f) => ({
          ...f,
          remove: settings.removedFillerIds.includes(f.id),
        }))
      : [];

  if (presetFillers.length === 0) {
    let fillerIdx = 1;
    for (let i = 0; i < detectedSilences.length - 1; i++) {
      const gapEnd = detectedSilences[i].end;
      const nextStart = detectedSilences[i + 1].start;
      const speechDur = nextStart - gapEnd;
      if (
        speechDur >= 0.14 &&
        speechDur <= 0.48 &&
        detectedSilences[i].duration >= 0.35 &&
        detectedSilences[i + 1].duration >= 0.35
      ) {
        const id = `auto-filler-${fillerIdx++}`;
        fillerCandidates.push({
          id,
          text: 'Short hesitation / breath',
          start: Number(gapEnd.toFixed(2)),
          end: Number(nextStart.toFixed(2)),
          reason: `${speechDur.toFixed(2)}s isolated burst between pauses`,
          remove: settings.removedFillerIds.includes(id),
        });
      }
    }
  }

  const { cuts, detectedCuts } = buildCutIntervalsWithMetadata(
    totalDur,
    detectedSilences,
    fillerCandidates,
    settings,
  );
  const removedSec = cuts.reduce(
    (sum, c) => sum + Math.max(0, c.end - c.start - c.keepDuration),
    0,
  );
  const trimmedDur = Math.max(0.1, totalDur - removedSec);
  const speed = Math.max(0.8, Math.min(1.3, settings.playbackRate || 1));

  return {
    originalDuration: Number(totalDur.toFixed(2)),
    enhancedDuration: Number((trimmedDur / speed).toFixed(2)),
    silenceRemovedSeconds: Number(removedSec.toFixed(2)),
    peakDb: Number(peakDb.toFixed(1)),
    rmsDb: Number(rmsDb.toFixed(1)),
    noiseFloorDb: Number(noiseFloorDb.toFixed(1)),
    clippingSamples,
    detectedSilences,
    detectedCuts,
    fillerCandidates,
  };
}

function buildCutIntervals(
  totalDur: number,
  silences: { start: number; end: number; duration: number }[],
  fillers: VoiceFillerCandidate[],
  settings: VoiceEnhancementSettings,
): CutInterval[] {
  return buildCutIntervalsWithMetadata(totalDur, silences, fillers, settings).cuts;
}

function buildCutIntervalsWithMetadata(
  totalDur: number,
  silences: { start: number; end: number; duration: number }[],
  fillers: VoiceFillerCandidate[],
  settings: VoiceEnhancementSettings,
): { cuts: CutInterval[]; detectedCuts: DetectedSilenceCut[] } {
  const rawCuts: CutInterval[] = [];
  const detectedCuts: DetectedSilenceCut[] = [];
  const restoredSet = new Set(settings.restoredCutIds ?? []);

  const preBuf = Math.max(0.1, Math.min(0.3, settings.preSpeechBufferSeconds ?? 0.22));
  const postBuf = Math.max(0.08, Math.min(0.25, settings.postSpeechBufferSeconds ?? 0.16));

  if (settings.silenceRemoval) {
    const maxPause = Math.max(0.2, settings.maxPauseSeconds ?? 0.34);
    silences.forEach((s, idx) => {
      const isLeading = s.start <= 0.05;
      const isTrailing = s.end >= totalDur - 0.08;
      const safeStart = isLeading ? s.start : Math.min(s.end, s.start + postBuf);
      const safeEnd = isTrailing ? s.end : Math.max(safeStart, s.end - preBuf);
      const safeSpan = safeEnd - safeStart;

      const targetKeep = isLeading
        ? Math.min(safeSpan, 0.2)
        : isTrailing
          ? Math.min(safeSpan, 0.28)
          : Math.min(safeSpan, maxPause);

      const removable = Math.max(0, safeSpan - targetKeep);
      if (removable > 0.06) {
        const id = `cut-${idx + 1}`;
        const restored = restoredSet.has(id);
        detectedCuts.push({
          id,
          start: s.start,
          end: s.end,
          duration: s.duration,
          safeStart: Number(safeStart.toFixed(3)),
          safeEnd: Number(safeEnd.toFixed(3)),
          keepDuration: Number(targetKeep.toFixed(3)),
          removedSeconds: Number(removable.toFixed(3)),
          restored,
        });
        if (!restored) {
          rawCuts.push({
            start: safeStart,
            end: safeEnd,
            keepDuration: targetKeep,
          });
        }
      }
    });
  }

  for (const filler of fillers) {
    if (filler.remove && filler.end > filler.start) {
      rawCuts.push({
        start: Math.max(0, filler.start),
        end: Math.min(totalDur, filler.end),
        keepDuration: 0.08,
      });
    }
  }

  rawCuts.sort((a, b) => a.start - b.start);
  const merged: CutInterval[] = [];
  for (const c of rawCuts) {
    const prev = merged[merged.length - 1];
    if (prev && c.start <= prev.end + 0.03) {
      prev.end = Math.max(prev.end, c.end);
      prev.keepDuration = Math.min(
        prev.end - prev.start,
        Math.max(prev.keepDuration, c.keepDuration),
      );
    } else {
      merged.push({ ...c });
    }
  }
  return { cuts: merged, detectedCuts };
}

/**
 * Pure TypeScript WSOLA (Waveform Similarity Overlap-Add) pitch-preserving
 * time-scale adjustment for clean speed tweaks (e.g. 0.95x..1.10x).
 */
function timeStretchChannelWsola(
  input: Float32Array,
  sampleRate: number,
  playbackRate: number,
): Float32Array {
  if (Math.abs(playbackRate - 1) < 0.005 || input.length < sampleRate * 0.2) {
    return input;
  }

  const winSize = Math.round(sampleRate * 0.046); // ~46ms Hann window
  const halfWin = Math.floor(winSize / 2);
  const synthHop = halfWin;
  const searchRadius = Math.round(sampleRate * 0.012);
  const outLength = Math.max(1, Math.round(input.length / playbackRate));
  const output = new Float32Array(outLength);

  // Precompute periodic Hann window
  const hann = new Float32Array(winSize);
  for (let i = 0; i < winSize; i++) {
    hann[i] = 0.5 * (1 - Math.cos((2 * Math.PI * i) / winSize));
  }

  let outPos = 0;

  while (outPos + winSize < outLength) {
    const nominalIn = Math.round(outPos * playbackRate);
    let bestIn = nominalIn;

    if (outPos > 0 && nominalIn + winSize + searchRadius < input.length) {
      let bestCorr = -Infinity;
      const tailStart = outPos;
      for (let lag = -searchRadius; lag <= searchRadius; lag += 4) {
        const cand = nominalIn + lag;
        if (cand < 0 || cand + halfWin >= input.length) continue;
        let dot = 0;
        for (let k = 0; k < halfWin; k += 2) {
          dot += output[tailStart + k] * input[cand + k];
        }
        if (dot > bestCorr) {
          bestCorr = dot;
          bestIn = cand;
        }
      }
    } else if (nominalIn + winSize >= input.length) {
      bestIn = Math.max(0, input.length - winSize - 1);
    }

    for (let i = 0; i < winSize; i++) {
      if (outPos + i < outLength && bestIn + i < input.length) {
        output[outPos + i] += input[bestIn + i] * hann[i];
      }
    }
    outPos += synthHop;
  }

  return output;
}

/**
 * Encodes an AudioBuffer cleanly to 16-bit PCM WAV Blob.
 */
export function encodeAudioBufferToWavBlob(buffer: AudioBuffer): Blob {
  const numChannels = Math.min(2, buffer.numberOfChannels);
  const sampleRate = buffer.sampleRate;
  const length = buffer.length;
  const bytesPerSample = 2;
  const blockAlign = numChannels * bytesPerSample;
  const dataSize = length * blockAlign;
  const wavBuffer = new ArrayBuffer(44 + dataSize);
  const view = new DataView(wavBuffer);

  const writeStr = (offset: number, str: string) => {
    for (let i = 0; i < str.length; i++) {
      view.setUint8(offset + i, str.charCodeAt(i));
    }
  };

  writeStr(0, 'RIFF');
  view.setUint32(4, 36 + dataSize, true);
  writeStr(8, 'WAVE');
  writeStr(12, 'fmt ');
  view.setUint32(16, 16, true); // PCM chunk
  view.setUint16(20, 1, true); // Linear PCM
  view.setUint16(22, numChannels, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * blockAlign, true);
  view.setUint16(32, blockAlign, true);
  view.setUint16(34, 16, true);
  writeStr(36, 'data');
  view.setUint32(40, dataSize, true);

  const channels: Float32Array[] = [];
  for (let c = 0; c < numChannels; c++) {
    channels.push(buffer.getChannelData(c));
  }

  let offset = 44;
  for (let i = 0; i < length; i++) {
    for (let c = 0; c < numChannels; c++) {
      const s = Math.max(-1, Math.min(1, channels[c][i]));
      view.setInt16(offset, s < 0 ? s * 0x8000 : s * 0x7fff, true);
      offset += 2;
    }
  }

  return new Blob([wavBuffer], { type: 'audio/wav' });
}

export interface ProcessedVoiceResult {
  blob: Blob;
  durationSeconds: number;
  waveformPeaks: number[];
  summary: VoiceAnalysisSummary;
  segmentMap: VoiceoverSegmentMapEntry[];
}

/**
 * Full non-destructive voice enhancement pipeline:
 * 1) High-pass + Clarity EQ + De-ess + Compression via OfflineAudioContext
 * 2) Gentle adaptive downward noise gate
 * 3) Silence & approved filler trimming with 16ms cosine crossfades
 * 4) Pitch-preserving WSOLA speed adjustment
 * 5) Speech RMS loudness normalization (-16 dBFS) + soft safety limiter
 */
export async function processVoiceoverAudioBuffer(
  sourceBuffer: AudioBuffer,
  settings: VoiceEnhancementSettings,
  presetFillers: VoiceFillerCandidate[] = [],
): Promise<ProcessedVoiceResult> {
  const analysis = analyzeVoiceAudioBuffer(sourceBuffer, settings, presetFillers);
  const sr = sourceBuffer.sampleRate;
  const chCount = Math.min(2, sourceBuffer.numberOfChannels);

  // Step 1: Web Audio OfflineAudioContext Conditioning Chain
  const offline = new OfflineAudioContext(
    chCount,
    sourceBuffer.length,
    sr,
  );
  const srcNode = offline.createBufferSource();
  srcNode.buffer = sourceBuffer;

  let head: AudioNode = srcNode;

  // High-pass sub-rumble filter (85Hz)
  const highpass = offline.createBiquadFilter();
  highpass.type = 'highpass';
  highpass.frequency.value = 85;
  highpass.Q.value = 0.7;
  head.connect(highpass);
  head = highpass;

  if (settings.clarityEq) {
    const warmth = offline.createBiquadFilter();
    warmth.type = 'peaking';
    warmth.frequency.value = 185;
    warmth.Q.value = 1.0;
    warmth.gain.value = 1.2;
    head.connect(warmth);
    head = warmth;

    const presence = offline.createBiquadFilter();
    presence.type = 'peaking';
    presence.frequency.value = 3200;
    presence.Q.value = 1.1;
    presence.gain.value = 2.2;
    head.connect(presence);
    head = presence;
  }

  if (settings.deEss) {
    const deEss = offline.createBiquadFilter();
    deEss.type = 'peaking';
    deEss.frequency.value = 6800;
    deEss.Q.value = 2.4;
    deEss.gain.value = -2.6;
    head.connect(deEss);
    head = deEss;
  }

  if (settings.compressionIntensity !== 'off') {
    const comp = offline.createDynamicsCompressor();
    comp.threshold.value = Math.max(-48, Math.min(-14, analysis.rmsDb + 4));
    comp.knee.value = 18;
    comp.ratio.value =
      settings.compressionIntensity === 'low'
        ? 2.2
        : settings.compressionIntensity === 'high'
          ? 4.4
          : 3.1;
    comp.attack.value = 0.008;
    comp.release.value = 0.14;
    head.connect(comp);
    head = comp;
  }

  head.connect(offline.destination);
  srcNode.start(0);
  const filtered = await offline.startRendering();

  // Extract channel arrays for sample-accurate gate, trim, WSOLA & normalize
  const channels: Float32Array[] = [];
  for (let c = 0; c < chCount; c++) {
    channels.push(new Float32Array(filtered.getChannelData(c)));
  }

  // Step 2: Gentle Noise Gate / Downward Expander
  if (settings.noiseReduction) {
    const gateThresholdAmp = amplitudeFromDb(analysis.noiseFloorDb + 12);
    const attackCoef = Math.exp(-1 / (sr * 0.012));
    const releaseCoef = Math.exp(-1 / (sr * 0.085));
    let env = 0;
    for (let i = 0; i < channels[0].length; i++) {
      const sampleAbs = Math.abs(channels[0][i]);
      env =
        sampleAbs > env
          ? attackCoef * env + (1 - attackCoef) * sampleAbs
          : releaseCoef * env + (1 - releaseCoef) * sampleAbs;
      const gain =
        env >= gateThresholdAmp
          ? 1
          : Math.max(0.18, Math.pow(env / Math.max(1e-7, gateThresholdAmp), 0.75));
      for (let c = 0; c < chCount; c++) {
        channels[c][i] *= gain;
      }
    }
  }

  // Step 3: Silence & Approved Filler Trimming with 16ms Crossfades + Segment Map
  const cuts = buildCutIntervals(
    filtered.duration,
    analysis.detectedSilences,
    analysis.fillerCandidates,
    settings,
  );

  // Convert cuts into kept sample spans
  const keptOrigRanges: { startSample: number; endSample: number }[] = [];
  let cursorSample = 0;
  for (const cut of cuts) {
    const cutStartSample = Math.round(cut.start * sr);
    const cutEndSample = Math.round(cut.end * sr);
    const keepSamples = Math.round(cut.keepDuration * sr);
    const isLeading = cut.start <= 0.05;
    const isTrailing = cut.end >= filtered.duration - 0.08;

    if (isLeading) {
      const keepStart = Math.max(0, cutEndSample - keepSamples);
      cursorSample = keepStart;
    } else if (isTrailing) {
      const keepEnd = Math.min(filtered.length, cutStartSample + keepSamples);
      if (keepEnd > cursorSample) {
        keptOrigRanges.push({ startSample: cursorSample, endSample: keepEnd });
      }
      cursorSample = filtered.length;
    } else {
      const halfKeep = Math.floor(keepSamples / 2);
      const segEnd = Math.min(cutEndSample, cutStartSample + halfKeep);
      if (segEnd > cursorSample) {
        keptOrigRanges.push({ startSample: cursorSample, endSample: segEnd });
      }
      cursorSample = Math.max(segEnd, cutEndSample - (keepSamples - halfKeep));
    }
  }
  if (cursorSample < filtered.length) {
    keptOrigRanges.push({
      startSample: cursorSample,
      endSample: filtered.length,
    });
  }

  // Merge contiguous kept spans
  const mergedSpans: { startSample: number; endSample: number }[] = [];
  for (const span of keptOrigRanges) {
    const prev = mergedSpans[mergedSpans.length - 1];
    if (prev && span.startSample <= prev.endSample + Math.round(0.01 * sr)) {
      prev.endSample = Math.max(prev.endSample, span.endSample);
    } else if (span.endSample > span.startSample) {
      mergedSpans.push({ ...span });
    }
  }

  const crossfadeSec = Math.max(
    0.005,
    Math.min(0.015, settings.crossfadeSeconds ?? 0.012),
  );
  const fadeSamples = Math.round(sr * crossfadeSec);
  const totalOutSamples = mergedSpans.reduce(
    (s, r) => s + (r.endSample - r.startSample),
    0,
  );

  const stitchedChannels = channels.map(
    () => new Float32Array(Math.max(1, totalOutSamples)),
  );
  const segmentMap: VoiceoverSegmentMapEntry[] = [];
  let writeCursor = 0;

  for (let idx = 0; idx < mergedSpans.length; idx++) {
    const span = mergedSpans[idx];
    const len = span.endSample - span.startSample;
    const fadeInLen = idx === 0 ? Math.min(fadeSamples, Math.floor(len / 3)) : Math.min(fadeSamples, Math.floor(len / 3));
    const fadeOutLen = Math.min(fadeSamples, Math.floor(len / 3));

    for (let i = 0; i < len; i++) {
      let edgeGain = 1;
      if (i < fadeInLen) {
        edgeGain = 0.5 * (1 - Math.cos((Math.PI * i) / fadeInLen));
      } else if (i >= len - fadeOutLen) {
        const rem = len - 1 - i;
        edgeGain = 0.5 * (1 - Math.cos((Math.PI * rem) / Math.max(1, fadeOutLen)));
      }
      for (let c = 0; c < chCount; c++) {
        stitchedChannels[c][writeCursor + i] =
          channels[c][span.startSample + i] * edgeGain;
      }
    }

    segmentMap.push({
      origStart: Number((span.startSample / sr).toFixed(3)),
      origEnd: Number((span.endSample / sr).toFixed(3)),
      newStart: Number((writeCursor / sr).toFixed(3)),
      newEnd: Number(((writeCursor + len) / sr).toFixed(3)),
    });
    writeCursor += len;
  }

  // Step 4: Pitch-preserving speed adjustment (WSOLA)
  const rate = Math.max(0.85, Math.min(1.2, settings.playbackRate || 1));
  const spedChannels =
    Math.abs(rate - 1) >= 0.005
      ? stitchedChannels.map((ch) => timeStretchChannelWsola(ch, sr, rate))
      : stitchedChannels;

  if (Math.abs(rate - 1) >= 0.005) {
    for (const seg of segmentMap) {
      seg.newStart = Number((seg.newStart / rate).toFixed(3));
      seg.newEnd = Number((seg.newEnd / rate).toFixed(3));
    }
  }

  // Step 5: Active-Speech RMS Loudness Normalization (-16 dBFS) + Smooth Soft Limiter
  const outLen = spedChannels[0].length;
  if (settings.normalization) {
    let activeSq = 0;
    let activeCount = 0;
    const minGate = amplitudeFromDb(analysis.noiseFloorDb + 14);
    for (let i = 0; i < outLen; i++) {
      const a = Math.abs(spedChannels[0][i]);
      if (a > minGate) {
        activeSq += spedChannels[0][i] * spedChannels[0][i];
        activeCount++;
      }
    }
    const activeRms = Math.sqrt(activeSq / Math.max(1, activeCount));
    const targetRms = amplitudeFromDb(-16.0);
    const boost = activeRms > 1e-6 ? Math.min(28, targetRms / activeRms) : 1;

    for (let c = 0; c < chCount; c++) {
      const ch = spedChannels[c];
      for (let i = 0; i < outLen; i++) {
        let v = ch[i] * boost;
        // Transparent brickwall soft limiter ceiling at -1.2 dBFS (~0.87)
        const absV = Math.abs(v);
        if (absV > 0.78) {
          const sign = v < 0 ? -1 : 1;
          const excess = absV - 0.78;
          v = sign * (0.78 + 0.14 * Math.tanh(excess / 0.25));
        }
        ch[i] = Math.max(-0.94, Math.min(0.94, v));
      }
    }
  }

  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext: typeof AudioContext })
      .webkitAudioContext;
  const helperCtx = new AudioCtx();
  const outBuffer = helperCtx.createBuffer(chCount, outLen, sr);
  for (let c = 0; c < chCount; c++) {
    outBuffer.copyToChannel(new Float32Array(spedChannels[c]), c);
  }
  await helperCtx.close().catch(() => {});

  const blob = encodeAudioBufferToWavBlob(outBuffer);
  const waveformPeaks = computePeaksFromBuffer(outBuffer, 140);

  return {
    blob,
    durationSeconds: Number(outBuffer.duration.toFixed(2)),
    waveformPeaks,
    summary: {
      ...analysis,
      enhancedDuration: Number(outBuffer.duration.toFixed(2)),
    },
    segmentMap,
  };
}

/**
 * Remaps an original audio timestamp through the processed segmentMap
 * so captions, SFX, and scene durations remain tightly synchronized.
 */
export function remapTimeThroughSegmentMap(
  origSec: number,
  segmentMap: VoiceoverSegmentMapEntry[] | undefined,
): number {
  if (!segmentMap || segmentMap.length === 0) return origSec;

  for (const seg of segmentMap) {
    if (origSec <= seg.origStart) {
      return seg.newStart;
    }
    if (origSec <= seg.origEnd) {
      const origSpan = Math.max(0.001, seg.origEnd - seg.origStart);
      const ratio = (origSec - seg.origStart) / origSpan;
      return Number(
        (seg.newStart + ratio * (seg.newEnd - seg.newStart)).toFixed(3),
      );
    }
  }

  return segmentMap[segmentMap.length - 1].newEnd;
}
