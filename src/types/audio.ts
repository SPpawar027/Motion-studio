export type AudioTrackId = 'voiceover' | 'sfx' | 'music';

export interface AudioTrackSettings {
  volume: number; // 0..1
  muted: boolean;
  solo?: boolean;
  visible: boolean;
}

export interface MasterMixerSettings {
  volume: number; // 0..1
  muted: boolean;
  limiterEnabled: boolean;
}

export interface AudioDuckingSettings {
  enabled: boolean;
  musicDuckAmount: number; // 0..0.9
  sfxDuckDuringVoice: boolean;
  sfxDuckAmount: number; // 0..0.75
}

export interface AudioAssetRecord {
  id: string;
  videoId: string;
  kind: 'voiceover' | 'music';
  name: string;
  mimeType: string;
  sizeBytes: number;
  durationSeconds: number;
  waveformPeaks: number[];
  blob: Blob;
  createdAt: number;
}

/**
 * Reserved interface for future timestamp-based speech recognition alignment.
 */
export interface TranscriptWordTimestamp {
  word: string;
  start: number;
  end: number;
}

export interface VoiceoverSegmentMapEntry {
  origStart: number;
  origEnd: number;
  newStart: number;
  newEnd: number;
}

export interface VoiceFillerCandidate {
  id: string;
  text: string;
  start: number;
  end: number;
  reason: string;
  remove: boolean;
}

export type SilenceRemovalPreset = 'gentle' | 'balanced' | 'custom';

export interface DetectedSilenceCut {
  id: string;
  start: number;
  end: number;
  duration: number;
  safeStart: number;
  safeEnd: number;
  keepDuration: number;
  removedSeconds: number;
  restored: boolean;
}

export interface VoiceEnhancementSettings {
  noiseReduction: boolean;
  silenceRemoval: boolean;
  silencePreset: SilenceRemovalPreset;
  /** Offset in dB above detected noise floor / relative to active speech. Default -24 dB relative. */
  silenceThresholdOffsetDb: number;
  /** Minimum silence duration (s) eligible for trimming. Default 0.65s (Gentle). */
  minSilenceDurationSeconds: number;
  /** Speech protection buffer (s) before next spoken word. Default 0.22s (220ms). */
  preSpeechBufferSeconds: number;
  /** Speech protection buffer (s) after previous spoken word. Default 0.16s (160ms). */
  postSpeechBufferSeconds: number;
  /** Retained natural pause between sentences (s). Default 0.34s (Gentle). */
  maxPauseSeconds: number;
  /** Crossfade duration (s) inside safe non-speech boundaries. Default 0.012s (12ms). */
  crossfadeSeconds: number;
  normalization: boolean;
  deEss: boolean;
  clarityEq: boolean;
  compressionIntensity: 'off' | 'low' | 'medium' | 'high';
  /** Pitch-preserving speed adjustment (0.85..1.20). */
  playbackRate: number;
  removedFillerIds: string[];
  /** Individual cut IDs restored by the user so they are preserved untouched. */
  restoredCutIds: string[];
}

export interface VoiceAnalysisSummary {
  originalDuration: number;
  enhancedDuration: number;
  silenceRemovedSeconds: number;
  peakDb: number;
  rmsDb: number;
  noiseFloorDb: number;
  clippingSamples: number;
  detectedSilences: { start: number; end: number; duration: number }[];
  detectedCuts: DetectedSilenceCut[];
  fillerCandidates: VoiceFillerCandidate[];
}

export interface VoiceoverClip {
  id: string;
  assetId: string;
  name: string;
  /** Optional static src when bundled as a preset voiceover (e.g. /audio/voiceovers/...). */
  staticSrc?: string;
  /** Optional precomputed peaks for bundled preset voiceovers. */
  waveformPeaks?: number[];
  isPreset?: boolean;
  startTime: number;
  trimStart: number;
  trimEnd: number;
  sourceDuration: number;
  volume: number; // 0..1
  muted?: boolean;
  fadeIn: number; // seconds
  fadeOut: number; // seconds
  sceneId?: string;
  transcriptTimestamps?: TranscriptWordTimestamp[];
  /** Preserved non-destructive original source fields & DSP state. */
  originalAssetId?: string;
  originalStaticSrc?: string;
  originalWaveformPeaks?: number[];
  originalDuration?: number;
  enhancementEnabled?: boolean;
  previewMode?: 'enhanced' | 'original';
  enhancementSettings?: VoiceEnhancementSettings;
  analysisSummary?: VoiceAnalysisSummary;
  segmentMap?: VoiceoverSegmentMapEntry[];
}

export interface SoundEffectDefinition {
  id: string;
  name: string;
  category: 'UI' | 'Motion' | 'Status' | 'Security';
  src: string;
  durationSeconds: number;
  description: string;
}

export interface SoundEffectClip {
  id: string;
  sfxId: string;
  name: string;
  src: string;
  sceneId?: string;
  /** Offset in seconds from scene start when linked to sceneId, or absolute timeline time. */
  sceneOffset?: number;
  startTime: number;
  trimStart: number;
  trimEnd: number;
  sourceDuration: number;
  volume: number; // 0..1
  muted?: boolean;
  fadeIn: number;
  fadeOut: number;
  isPreset?: boolean;
  /** Optional condition evaluated against active videoOptions (e.g. loginOutcome === 'success'). */
  whenOptionEquals?: { optionId: string; value: string | boolean };
}

export interface BackgroundMusicClip {
  id: string;
  assetId: string;
  name: string;
  /** Optional static src if using a built-in music sample instead of IndexedDB blob. */
  staticSrc?: string;
  startTime: number;
  trimStart: number;
  trimEnd: number;
  sourceDuration: number;
  volume: number; // 0..1
  muted?: boolean;
  loop: boolean;
  fadeIn: number;
  fadeOut: number;
  duckDuringVoiceover: boolean;
  duckAmount: number; // 0..0.9 (0.55 = reduce to 45% during voiceover)
}

export interface VideoAudioProject {
  videoId: string;
  master?: MasterMixerSettings;
  ducking?: AudioDuckingSettings;
  tracks: Record<AudioTrackId, AudioTrackSettings>;
  voiceoverClips: VoiceoverClip[];
  sfxClips: SoundEffectClip[];
  musicClip: BackgroundMusicClip | null;
  musicEnabled: boolean;
  sceneDurationOverrides: Record<string, number>;
  presetSeeded: boolean;
  presetRevision?: number;
}

/**
 * Resolved clip passed into VideoComposition (uses active object URLs or public URLs).
 */
export interface ResolvedCompositionAudioClip {
  id: string;
  track: AudioTrackId;
  src: string;
  startTime: number;
  duration: number;
  trimStart: number;
  volume: number;
  fadeIn: number;
  fadeOut: number;
  loop?: boolean;
  duckDuringVoiceover?: boolean;
  duckAmount?: number;
}
