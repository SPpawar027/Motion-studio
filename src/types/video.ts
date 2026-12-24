import type { ComponentType } from 'react';

import type {
  VoiceFillerCandidate,
  VoiceoverSegmentMapEntry,
} from './audio';

export type AspectRatioId = '9:16' | '16:9' | '1:1';

export interface AspectRatioSpec {
  id: AspectRatioId;
  label: string;
  platform: string;
  width: number;
  height: number;
}

export type BackgroundMode = 'dark' | 'white' | 'green' | 'custom' | 'transparent';

export interface BackgroundSettings {
  mode: BackgroundMode;
  customColor: string;
}

export type PlaybackSpeed = 0.5 | 1 | 1.5 | 2;

export type CountdownDuration = 0 | 3 | 5;

export type StudioThemePreference = 'light' | 'dark' | 'system';

export type ResolvedStudioTheme = 'light' | 'dark';

export interface CanvasTheme {
  mode: BackgroundMode;
  isGreenScreen: boolean;
  isTransparent: boolean;
  isLightBackground: boolean;
  backgroundColor: string;
  surfaceColor: string;
  surfaceElevatedColor: string;
  surfaceBorderColor: string;
  textPrimary: string;
  textSecondary: string;
  textMuted: string;
  textShadow: string;
  accentPrimary: string;
  accentSecondary: string;
  accentBg: string;
  accentBorder: string;
  dangerColor: string;
  dangerBg: string;
  dangerBorder: string;
  successColor: string;
  successBg: string;
  successBorder: string;
  warningColor: string;
  warningBg: string;
  gridColor: string;
  shadow: string;
}

export type VideoOptionValue = string | boolean;

export interface VideoSelectChoice {
  value: string;
  label: string;
}

export interface VideoOptionDefinition {
  id: string;
  label: string;
  description?: string;
  type: 'select' | 'toggle';
  defaultValue: VideoOptionValue;
  choices?: VideoSelectChoice[];
  sceneIds?: string[];
}

export interface SceneRenderProps {
  /** Active canvas aspect ratio metadata (canonical base dimensions). */
  aspectRatio: AspectRatioSpec;
  /** Resolved theme palette (supports dark, white, green screen, custom, transparent). */
  theme: CanvasTheme;
  /** Video-specific option values configured in SettingsPanel. */
  options: Record<string, VideoOptionValue>;
  /** True when audio is intentionally muted during export or preview. */
  muteAudio?: boolean;
}

export interface VideoSceneDefinition {
  id: string;
  title: string;
  subtitle: string;
  duration: number;
  component: ComponentType<SceneRenderProps>;
}

export interface VideoPresetSfxEvent {
  id: string;
  sfxId: string;
  sceneId: string;
  offsetInScene: number;
  duration?: number;
  volume?: number;
  whenOptionEquals?: { optionId: string; value: string | boolean };
}

export type CaptionPosition = 'bottom' | 'center' | 'top';
export type CaptionFontSize = 'sm' | 'md' | 'lg';
export type CaptionColorPreset = 'auto' | 'dark' | 'light' | 'purple';

export interface CaptionSettings {
  enabled: boolean;
  position: CaptionPosition;
  fontSize: CaptionFontSize;
  colorPreset: CaptionColorPreset;
  highlightKeywords: boolean;
}

export interface CaptionWord {
  word: string;
  start: number;
  end: number;
  highlight?: boolean;
}

export interface CaptionSegment {
  id: string;
  sceneId: string;
  text: string;
  start: number;
  end: number;
  keywords?: string[];
  words?: CaptionWord[];
}

export interface VideoPresetVoiceover {
  id: string;
  name: string;
  src: string;
  durationSeconds: number;
  waveformPeaks?: number[];
  volume?: number;
  fillerCandidates?: VoiceFillerCandidate[];
  enhancedSrc?: string;
  enhancedDurationSeconds?: number;
  enhancedWaveformPeaks?: number[];
  silenceRemovedSeconds?: number;
  segmentMap?: VoiceoverSegmentMapEntry[];
}

export type ProjectType = 'explainer' | 'storytelling';

export interface VideoDefinition {
  id: string;
  number: string;
  title: string;
  description: string;
  tags: string[];
  projectType?: ProjectType;
  /** Set true when the scene itself contains embedded audio inside a <Video> element. */
  hasEmbeddedAudio?: boolean;
  scenes: VideoSceneDefinition[];
  options?: VideoOptionDefinition[];
  presetSfx?: VideoPresetSfxEvent[];
  presetVoiceover?: VideoPresetVoiceover;
  captions?: CaptionSegment[];
  /** Increment when updating bundled preset audio/durations so stale IndexedDB projects refresh cleanly. */
  presetRevision?: number;
}

export interface StudioLayoutPreferences {
  sidebarWidth: number;
  settingsWidth: number;
  timelineHeight: number;
  sidebarCollapsed: boolean;
  settingsCollapsed: boolean;
  audioTracksCollapsed: boolean;
}

export interface StudioPreferences {
  studioTheme: StudioThemePreference;
  videoId: string;
  sceneIndex: number;
  aspectRatio: AspectRatioId;
  background: BackgroundSettings;
  playbackSpeed: PlaybackSpeed;
  loop: boolean;
  showSafeArea: boolean;
  recordingCountdown: CountdownDuration;
  recordingFullscreen: boolean;
  videoOptions: Record<string, Record<string, VideoOptionValue>>;
  layout: StudioLayoutPreferences;
  captions: CaptionSettings;
}
