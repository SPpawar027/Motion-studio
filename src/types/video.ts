import type { ComponentType } from 'react';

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

export interface VideoDefinition {
  id: string;
  number: string;
  title: string;
  description: string;
  tags: string[];
  scenes: VideoSceneDefinition[];
  options?: VideoOptionDefinition[];
  presetSfx?: VideoPresetSfxEvent[];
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
}
