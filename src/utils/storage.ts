import type { StudioPreferences } from '../types/video';

const STORAGE_KEY = 'motion-studio:preferences:v1';

export const DEFAULT_LAYOUT_PREFERENCES = {
  sidebarWidth: 276,
  settingsWidth: 304,
  timelineHeight: 228,
  sidebarCollapsed: false,
  settingsCollapsed: false,
  audioTracksCollapsed: false,
};

export const DEFAULT_CAPTION_SETTINGS = {
  enabled: true,
  position: 'bottom' as const,
  fontSize: 'md' as const,
  colorPreset: 'auto' as const,
  highlightKeywords: true,
};

export const DEFAULT_PREFERENCES: StudioPreferences = {
  studioTheme: 'dark',
  videoId: '001-password-security',
  sceneIndex: 0,
  aspectRatio: '9:16',
  background: {
    mode: 'dark',
    customColor: '#1E1B4B',
  },
  playbackSpeed: 1,
  loop: true,
  showSafeArea: false,
  recordingCountdown: 3,
  recordingFullscreen: true,
  videoOptions: {},
  layout: DEFAULT_LAYOUT_PREFERENCES,
  captions: DEFAULT_CAPTION_SETTINGS,
};

export function loadPreferences(): StudioPreferences {
  if (typeof window === 'undefined') return DEFAULT_PREFERENCES;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PREFERENCES;
    const parsed = JSON.parse(raw) as Partial<StudioPreferences>;
    return {
      ...DEFAULT_PREFERENCES,
      ...parsed,
      background: {
        ...DEFAULT_PREFERENCES.background,
        ...(parsed.background ?? {}),
      },
      videoOptions: parsed.videoOptions ?? {},
      layout: {
        ...DEFAULT_LAYOUT_PREFERENCES,
        ...(parsed.layout ?? {}),
      },
      captions: {
        ...DEFAULT_CAPTION_SETTINGS,
        ...(parsed.captions ?? {}),
      },
    };
  } catch {
    return DEFAULT_PREFERENCES;
  }
}

export function savePreferences(prefs: StudioPreferences): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(prefs));
  } catch {
    // Ignore storage quota or private-mode errors
  }
}
