import type {
  AudioAssetRecord,
  AudioDuckingSettings,
  AudioTrackId,
  MasterMixerSettings,
  ResolvedCompositionAudioClip,
  SoundEffectClip,
  VideoAudioProject,
  VoiceoverClip,
} from '../../types/audio';
import type {
  VideoOptionValue,
  VideoPresetVoiceover,
  VideoSceneDefinition,
} from '../../types/video';
import { getSfxById } from './sfxCatalog';

const MAX_UPLOAD_BYTES = 100 * 1024 * 1024; // 100 MB

const ACCEPTED_EXTENSIONS = ['.mp3', '.wav', '.m4a', '.webm'];
const ACCEPTED_MIME_PREFIXES = [
  'audio/mpeg',
  'audio/mp3',
  'audio/wav',
  'audio/x-wav',
  'audio/wave',
  'audio/mp4',
  'audio/x-m4a',
  'audio/m4a',
  'audio/aac',
  'audio/webm',
  'video/webm',
];

export interface ValidatedAudioMetadata {
  durationSeconds: number;
  waveformPeaks: number[];
}

export function validateAudioFile(file: File): string | null {
  if (file.size === 0) {
    return 'Selected audio file is empty.';
  }
  if (file.size > MAX_UPLOAD_BYTES) {
    return 'Audio file exceeds the 100 MB limit.';
  }

  const lowerName = file.name.toLowerCase();
  const hasValidExt = ACCEPTED_EXTENSIONS.some((ext) =>
    lowerName.endsWith(ext),
  );
  const hasValidMime = ACCEPTED_MIME_PREFIXES.some((mime) =>
    file.type.toLowerCase().startsWith(mime),
  );

  if (!hasValidExt && !hasValidMime) {
    return 'Unsupported format. Please upload MP3, WAV, M4A, or WebM audio.';
  }

  return null;
}

export function computePeaksFromBuffer(
  buffer: AudioBuffer,
  sampleCount = 120,
): number[] {
  const channel = buffer.getChannelData(0);
  const total = channel.length;
  if (total === 0) return new Array(sampleCount).fill(0.1);

  const blockSize = Math.max(1, Math.floor(total / sampleCount));
  const peaks: number[] = [];
  let maxPeak = 0.001;

  for (let i = 0; i < sampleCount; i++) {
    const start = i * blockSize;
    const end = Math.min(total, start + blockSize);
    let peak = 0;
    for (let j = start; j < end; j++) {
      const abs = Math.abs(channel[j]);
      if (abs > peak) peak = abs;
    }
    if (peak > maxPeak) maxPeak = peak;
    peaks.push(peak);
  }

  return peaks.map((p) => Math.max(0.06, Math.min(1, p / maxPeak)));
}

export async function decodeAudioAndExtractPeaks(
  blob: Blob,
  sampleCount = 120,
): Promise<ValidatedAudioMetadata> {
  const arrayBuffer = await blob.arrayBuffer();
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext: typeof AudioContext })
      .webkitAudioContext;

  if (!AudioCtx) {
    throw new Error('Web Audio API is not supported in this browser.');
  }

  const ctx = new AudioCtx();
  try {
    const decoded = await ctx.decodeAudioData(arrayBuffer.slice(0));
    return {
      durationSeconds: Math.max(0.05, decoded.duration),
      waveformPeaks: computePeaksFromBuffer(decoded, sampleCount),
    };
  } catch {
    throw new Error(
      'Unable to decode audio file in this browser. Try WAV, MP3, M4A, or WebM.',
    );
  } finally {
    await ctx.close().catch(() => {});
  }
}

export function getClipPlayableDuration(clip: {
  sourceDuration: number;
  trimStart: number;
  trimEnd: number;
}): number {
  return Math.max(0.05, clip.sourceDuration - clip.trimStart - clip.trimEnd);
}

/**
 * Computes deterministic gain (0..1) at `localFrame` (relative to clip start)
 * with fade-in, fade-out, music ducking during voiceover, and anti-clipping headroom.
 */
export function computeClipFrameVolume(params: {
  localFrame: number;
  globalFrame: number;
  fps: number;
  durationInFrames: number;
  baseVolume: number;
  fadeInSeconds: number;
  fadeOutSeconds: number;
  duckDuringVoiceover?: boolean;
  duckAmount?: number;
  voiceoverIntervals?: { start: number; end: number }[];
  antiClippingScale?: number;
}): number {
  const {
    localFrame,
    globalFrame,
    fps,
    durationInFrames,
    baseVolume,
    fadeInSeconds,
    fadeOutSeconds,
    duckDuringVoiceover = false,
    duckAmount = 0.55,
    voiceoverIntervals = [],
    antiClippingScale = 0.9,
  } = params;

  let gain = Math.max(0, Math.min(1, baseVolume));

  const fadeInFrames = Math.round(fadeInSeconds * fps);
  if (fadeInFrames > 0 && localFrame < fadeInFrames) {
    gain *= Math.max(0, localFrame / fadeInFrames);
  }

  const fadeOutFrames = Math.round(fadeOutSeconds * fps);
  const framesFromEnd = durationInFrames - 1 - localFrame;
  if (fadeOutFrames > 0 && framesFromEnd < fadeOutFrames) {
    gain *= Math.max(0, framesFromEnd / fadeOutFrames);
  }

  if (duckDuringVoiceover && voiceoverIntervals.length > 0) {
    const t = globalFrame / fps;
    const rampSec = 0.22;
    let maxDuckFactor = 0;

    for (const interval of voiceoverIntervals) {
      if (t >= interval.start - rampSec && t <= interval.end + rampSec) {
        if (t >= interval.start && t <= interval.end) {
          maxDuckFactor = 1;
          break;
        } else if (t < interval.start) {
          maxDuckFactor = Math.max(
            maxDuckFactor,
            1 - (interval.start - t) / rampSec,
          );
        } else {
          maxDuckFactor = Math.max(
            maxDuckFactor,
            1 - (t - interval.end) / rampSec,
          );
        }
      }
    }

    gain *= 1 - maxDuckFactor * Math.max(0, Math.min(0.9, duckAmount));
  }

  return Math.max(0, Math.min(1, gain * antiClippingScale));
}

export function resolveEffectiveScenes(
  scenes: VideoSceneDefinition[],
  overrides: Record<string, number>,
): VideoSceneDefinition[] {
  return scenes.map((scene) => {
    const override = overrides[scene.id];
    if (typeof override === 'number' && Number.isFinite(override) && override >= 1) {
      return { ...scene, duration: Number(override.toFixed(2)) };
    }
    return scene;
  });
}

export const DEFAULT_MASTER_MIXER: MasterMixerSettings = {
  volume: 1,
  muted: false,
  limiterEnabled: true,
};

export const DEFAULT_DUCKING_SETTINGS: AudioDuckingSettings = {
  enabled: true,
  musicDuckAmount: 0.6,
  sfxDuckDuringVoice: true,
  sfxDuckAmount: 0.25,
};

export const BALANCED_TRACK_DEFAULTS = {
  voiceover: 1.0,
  sfx: 0.3,
  music: 0.1,
} as const;

export function buildPresetVoiceoverClips(
  videoId: string,
  preset?: VideoPresetVoiceover,
): VoiceoverClip[] {
  if (!preset) return [];
  const hasEnhanced = Boolean(preset.enhancedSrc && preset.enhancedDurationSeconds);
  const removedSec = preset.silenceRemovedSeconds ?? 0;

  return [
    {
      id: `${videoId}-${preset.id}`,
      assetId: `${videoId}-${preset.id}`,
      name: preset.name,
      staticSrc: hasEnhanced ? preset.enhancedSrc : preset.src,
      waveformPeaks: hasEnhanced
        ? (preset.enhancedWaveformPeaks ?? preset.waveformPeaks)
        : preset.waveformPeaks,
      originalStaticSrc: preset.src,
      originalWaveformPeaks: preset.waveformPeaks,
      originalDuration: preset.durationSeconds,
      enhancementEnabled: hasEnhanced,
      previewMode: hasEnhanced ? 'enhanced' : 'original',
      segmentMap: preset.segmentMap,
      analysisSummary: hasEnhanced
        ? {
            originalDuration: preset.durationSeconds,
            enhancedDuration: preset.enhancedDurationSeconds ?? preset.durationSeconds,
            silenceRemovedSeconds: removedSec,
            peakDb: -27.1,
            rmsDb: -49.2,
            noiseFloorDb: -78.9,
            clippingSamples: 0,
            detectedSilences: [],
            detectedCuts: [],
            fillerCandidates: preset.fillerCandidates ?? [],
          }
        : undefined,
      isPreset: true,
      startTime: 0,
      trimStart: 0,
      trimEnd: 0,
      sourceDuration: hasEnhanced
        ? (preset.enhancedDurationSeconds ?? preset.durationSeconds)
        : preset.durationSeconds,
      volume: preset.volume ?? 1,
      muted: false,
      fadeIn: 0.02,
      fadeOut: 0.05,
    },
  ];
}

export function buildPresetSfxClips(
  videoId: string,
  scenes: VideoSceneDefinition[],
  presets: {
    id: string;
    sfxId: string;
    sceneId: string;
    offsetInScene: number;
    duration?: number;
    volume?: number;
    whenOptionEquals?: { optionId: string; value: string | boolean };
  }[],
): SoundEffectClip[] {
  let cursor = 0;
  const sceneStarts = new Map<string, number>();
  for (const scene of scenes) {
    sceneStarts.set(scene.id, cursor);
    cursor += scene.duration;
  }

  const clips: SoundEffectClip[] = [];
  for (const preset of presets) {
    const sfx = getSfxById(preset.sfxId);
    if (!sfx) continue;
    const sceneStart = sceneStarts.get(preset.sceneId) ?? 0;
    const desiredDur = preset.duration ?? sfx.durationSeconds;
    const trimEnd = Math.max(0, sfx.durationSeconds - desiredDur);

    clips.push({
      id: `${videoId}-${preset.id}`,
      sfxId: sfx.id,
      name: sfx.name,
      src: sfx.src,
      sceneId: preset.sceneId,
      sceneOffset: preset.offsetInScene,
      startTime: Number((sceneStart + preset.offsetInScene).toFixed(3)),
      trimStart: 0,
      trimEnd: Number(trimEnd.toFixed(3)),
      sourceDuration: sfx.durationSeconds,
      volume: preset.volume ?? 0.65,
      fadeIn: 0.01,
      fadeOut: 0.03,
      isPreset: true,
      whenOptionEquals: preset.whenOptionEquals,
    });
  }
  return clips;
}

/**
 * Resolves all active audio clips (voiceover, sfx, music) for the current
 * scene selection, using object URLs for IndexedDB blobs and applying track mute/volume.
 */
export function resolveAudioClipsForComposition(params: {
  project: VideoAudioProject | null;
  assetUrls: Record<string, string>;
  scenes: VideoSceneDefinition[];
  allScenes: VideoSceneDefinition[];
  videoOptions: Record<string, VideoOptionValue>;
}): ResolvedCompositionAudioClip[] {
  const { project, assetUrls, scenes, allScenes, videoOptions } = params;
  if (!project) return [];

  // Map each sceneId to its offset in the FULL video AND in the EXPORTED/ACTIVE subset
  const fullStarts = new Map<string, number>();
  let fullCursor = 0;
  for (const s of allScenes) {
    fullStarts.set(s.id, fullCursor);
    fullCursor += s.duration;
  }

  const activeRanges: { id: string; fullStart: number; activeStart: number; duration: number }[] = [];
  let activeCursor = 0;
  for (const s of scenes) {
    activeRanges.push({
      id: s.id,
      fullStart: fullStarts.get(s.id) ?? 0,
      activeStart: activeCursor,
      duration: s.duration,
    });
    activeCursor += s.duration;
  }

  const totalActiveDuration = activeCursor;
  if (totalActiveDuration <= 0) return [];

  const mapTimeToActive = (fullTime: number, sceneId?: string): number | null => {
    if (sceneId) {
      const range = activeRanges.find((r) => r.id === sceneId);
      if (!range) return null;
      const fullSceneStart = fullStarts.get(sceneId) ?? 0;
      const rel = fullTime - fullSceneStart;
      return range.activeStart + rel;
    }

    for (const range of activeRanges) {
      if (
        fullTime >= range.fullStart - 0.01 &&
        fullTime < range.fullStart + range.duration
      ) {
        return range.activeStart + (fullTime - range.fullStart);
      }
    }
    return null;
  };

  const result: ResolvedCompositionAudioClip[] = [];
  const master = project.master ?? DEFAULT_MASTER_MIXER;
  const ducking = project.ducking ?? DEFAULT_DUCKING_SETTINGS;
  const masterGain = master.muted ? 0 : Math.max(0, Math.min(1.25, master.volume));
  const hasSolo = Object.values(project.tracks).some((t) => Boolean(t.solo));

  const trackGain = (track: AudioTrackId) => {
    const t = project.tracks[track];
    if (masterGain <= 0 || t.muted) return 0;
    if (hasSolo && !t.solo) return 0;
    return Math.max(0, Math.min(1.5, t.volume * masterGain));
  };

  // 1. Voiceover clips (switches cleanly between enhanced and preserved original during A/B compare!)
  const voGain = trackGain('voiceover');
  if (voGain > 0) {
    for (const clip of project.voiceoverClips) {
      if (clip.muted) continue;
      const useOriginalPreview =
        clip.previewMode === 'original' &&
        Boolean(clip.originalStaticSrc || (clip.originalAssetId && assetUrls[clip.originalAssetId]));

      const url = useOriginalPreview
        ? (clip.originalStaticSrc ?? assetUrls[clip.originalAssetId ?? ''])
        : (clip.staticSrc ?? assetUrls[clip.assetId]);
      if (!url) continue;

      const duration = useOriginalPreview
        ? Math.max(0.05, (clip.originalDuration ?? clip.sourceDuration) - clip.trimStart - clip.trimEnd)
        : getClipPlayableDuration(clip);

      // Handle partial overlaps cleanly when exporting a single scene from a complete-video voiceover
      if (!clip.sceneId && activeRanges.length < allScenes.length) {
        for (const range of activeRanges) {
          const clipStart = clip.startTime;
          const clipEnd = clip.startTime + duration;
          const segStart = Math.max(clipStart, range.fullStart);
          const segEnd = Math.min(clipEnd, range.fullStart + range.duration);
          if (segEnd > segStart + 0.02) {
            result.push({
              id: `${clip.id}-${range.id}`,
              track: 'voiceover',
              src: url,
              startTime: range.activeStart + (segStart - range.fullStart),
              duration: segEnd - segStart,
              trimStart: clip.trimStart + (segStart - clipStart),
              volume: clip.volume * voGain,
              fadeIn: segStart === clipStart ? clip.fadeIn : 0.02,
              fadeOut: segEnd === clipEnd ? clip.fadeOut : 0.02,
            });
          }
        }
      } else {
        const mappedStart = mapTimeToActive(clip.startTime, clip.sceneId);
        if (mappedStart === null) continue;
        result.push({
          id: clip.id,
          track: 'voiceover',
          src: url,
          startTime: Math.max(0, mappedStart),
          duration: Math.min(duration, Math.max(0.05, totalActiveDuration - Math.max(0, mappedStart))),
          trimStart: clip.trimStart,
          volume: clip.volume * voGain,
          fadeIn: clip.fadeIn,
          fadeOut: clip.fadeOut,
        });
      }
    }
  }

  // 2. Sound Effects clips (Level 3 mute/volume + optional automatic ducking on loud effects)
  const sfxGain = trackGain('sfx');
  if (sfxGain > 0) {
    for (const clip of project.sfxClips) {
      if (clip.muted) continue;
      if (clip.whenOptionEquals) {
        const actual = videoOptions[clip.whenOptionEquals.optionId];
        if (actual !== clip.whenOptionEquals.value) continue;
      }

      let mappedStart: number | null;
      if (clip.sceneId && typeof clip.sceneOffset === 'number') {
        const range = activeRanges.find((r) => r.id === clip.sceneId);
        if (!range) continue;
        mappedStart = range.activeStart + clip.sceneOffset;
      } else {
        mappedStart = mapTimeToActive(clip.startTime, clip.sceneId);
      }

      if (mappedStart === null || mappedStart >= totalActiveDuration) continue;
      const playable = getClipPlayableDuration(clip);

      result.push({
        id: clip.id,
        track: 'sfx',
        src: clip.src,
        startTime: Math.max(0, mappedStart),
        duration: Math.min(playable, Math.max(0.05, totalActiveDuration - Math.max(0, mappedStart))),
        trimStart: clip.trimStart,
        volume: clip.volume * sfxGain,
        fadeIn: clip.fadeIn,
        fadeOut: clip.fadeOut,
        duckDuringVoiceover:
          ducking.enabled && ducking.sfxDuckDuringVoice && clip.volume >= 0.45,
        duckAmount: ducking.sfxDuckAmount,
      });
    }
  }

  // 3. Background Music clip (with automatic ducking intensity)
  const musicGain = trackGain('music');
  if (project.musicEnabled && project.musicClip && !project.musicClip.muted && musicGain > 0) {
    const mc = project.musicClip;
    const url = mc.staticSrc ?? assetUrls[mc.assetId];
    if (url) {
      const playable = mc.loop
        ? Math.max(0.1, totalActiveDuration - mc.startTime)
        : Math.min(
            getClipPlayableDuration(mc),
            Math.max(0.1, totalActiveDuration - mc.startTime),
          );
      result.push({
        id: mc.id,
        track: 'music',
        src: url,
        startTime: Math.max(0, mc.startTime),
        duration: playable,
        trimStart: mc.trimStart,
        volume: mc.volume * musicGain,
        fadeIn: mc.fadeIn,
        fadeOut: mc.fadeOut,
        loop: mc.loop,
        duckDuringVoiceover: ducking.enabled && mc.duckDuringVoiceover,
        duckAmount: ducking.musicDuckAmount ?? mc.duckAmount,
      });
    }
  }

  return result;
}

export interface AudioMeterSnapshot {
  voiceover: number;
  sfx: number;
  music: number;
  master: number;
  isClipping: boolean;
}

/**
 * Deterministic level meter snapshot (0..1) per track and master bus at playhead `timeSec`.
 */
export function computeMixerMetersAtTime(params: {
  timeSec: number;
  isPlaying: boolean;
  project: VideoAudioProject;
  assets: Record<string, AudioAssetRecord>;
  videoOptions: Record<string, VideoOptionValue>;
}): AudioMeterSnapshot {
  const { timeSec, isPlaying, project, assets, videoOptions } = params;
  if (!isPlaying) {
    return { voiceover: 0, sfx: 0, music: 0, master: 0, isClipping: false };
  }

  const master = project.master ?? DEFAULT_MASTER_MIXER;
  const ducking = project.ducking ?? DEFAULT_DUCKING_SETTINGS;
  const masterGain = master.muted ? 0 : master.volume;
  const hasSolo = Object.values(project.tracks).some((t) => Boolean(t.solo));
  const tGain = (track: AudioTrackId) => {
    const tr = project.tracks[track];
    if (masterGain <= 0 || tr.muted || (hasSolo && !tr.solo)) return 0;
    return tr.volume;
  };

  let voLevel = 0;
  let voActive = false;
  const vg = tGain('voiceover');
  if (vg > 0) {
    for (const c of project.voiceoverClips) {
      if (c.muted) continue;
      const dur = getClipPlayableDuration(c);
      if (timeSec >= c.startTime && timeSec <= c.startTime + dur) {
        voActive = true;
        const peaks =
          (c.previewMode === 'original' ? c.originalWaveformPeaks : undefined) ??
          assets[c.assetId]?.waveformPeaks ??
          c.waveformPeaks;
        const ratio = (timeSec - c.startTime) / Math.max(0.1, dur);
        const peakVal = peaks && peaks.length > 0
          ? peaks[Math.min(peaks.length - 1, Math.floor(ratio * peaks.length))]
          : 0.55;
        voLevel = Math.max(voLevel, peakVal * c.volume * vg);
      }
    }
  }

  let sfxLevel = 0;
  const sg = tGain('sfx');
  if (sg > 0) {
    for (const c of project.sfxClips) {
      if (c.muted) continue;
      if (
        c.whenOptionEquals &&
        videoOptions[c.whenOptionEquals.optionId] !== c.whenOptionEquals.value
      ) {
        continue;
      }
      const dur = getClipPlayableDuration(c);
      if (timeSec >= c.startTime && timeSec <= c.startTime + dur) {
        const duckScale =
          voActive && ducking.enabled && ducking.sfxDuckDuringVoice && c.volume >= 0.45
            ? 1 - ducking.sfxDuckAmount
            : 1;
        const env = 1 - Math.abs(((timeSec - c.startTime) / Math.max(0.05, dur)) * 2 - 1) * 0.45;
        sfxLevel = Math.max(sfxLevel, env * c.volume * sg * duckScale);
      }
    }
  }

  let musicLevel = 0;
  const mg = tGain('music');
  if (project.musicEnabled && project.musicClip && !project.musicClip.muted && mg > 0) {
    const mc = project.musicClip;
    if (timeSec >= mc.startTime) {
      const duckScale =
        voActive && ducking.enabled && mc.duckDuringVoiceover
          ? 1 - ducking.musicDuckAmount
          : 1;
      const pulse = 0.52 + 0.2 * Math.sin(timeSec * 3.1);
      musicLevel = pulse * mc.volume * mg * duckScale;
    }
  }

  const rawCombined = (voLevel + sfxLevel + musicLevel) * masterGain;
  const isClipping = !master.limiterEnabled && rawCombined > 0.98;
  const masterLevel = master.limiterEnabled
    ? Math.min(0.96, rawCombined * 0.92)
    : Math.min(1, rawCombined);

  return {
    voiceover: Math.min(1, voLevel * masterGain),
    sfx: Math.min(1, sfxLevel * masterGain),
    music: Math.min(1, musicLevel * masterGain),
    master: masterLevel,
    isClipping,
  };
}

export function extractVoiceoverIntervals(
  clips: VoiceoverClip[],
): { start: number; end: number }[] {
  return clips.map((c) => ({
    start: c.startTime,
    end: c.startTime + getClipPlayableDuration(c),
  }));
}
