export type AudioTrackId = 'voiceover' | 'sfx' | 'music';

export interface AudioTrackSettings {
  volume: number; // 0..1
  muted: boolean;
  visible: boolean;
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

export interface VoiceoverClip {
  id: string;
  assetId: string;
  name: string;
  startTime: number;
  trimStart: number;
  trimEnd: number;
  sourceDuration: number;
  volume: number; // 0..1
  fadeIn: number; // seconds
  fadeOut: number; // seconds
  sceneId?: string;
  transcriptTimestamps?: TranscriptWordTimestamp[];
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
  loop: boolean;
  fadeIn: number;
  fadeOut: number;
  duckDuringVoiceover: boolean;
  duckAmount: number; // 0..0.9 (0.55 = reduce to 45% during voiceover)
}

export interface VideoAudioProject {
  videoId: string;
  tracks: Record<AudioTrackId, AudioTrackSettings>;
  voiceoverClips: VoiceoverClip[];
  sfxClips: SoundEffectClip[];
  musicClip: BackgroundMusicClip | null;
  musicEnabled: boolean;
  sceneDurationOverrides: Record<string, number>;
  presetSeeded: boolean;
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
