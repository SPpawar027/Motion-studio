import { useCallback, useEffect, useState } from 'react';
import type {
  AspectRatioId,
  BackgroundSettings,
  CaptionSettings,
  CountdownDuration,
  PlaybackSpeed,
  ResolvedStudioTheme,
  StudioLayoutPreferences,
  StudioPreferences,
  StudioThemePreference,
  VideoOptionValue,
} from '../types/video';
import { loadPreferences, savePreferences } from '../utils/storage';

function resolveTheme(preference: StudioThemePreference): ResolvedStudioTheme {
  if (preference === 'system') {
    if (
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-color-scheme: dark)').matches
    ) {
      return 'dark';
    }
    return 'light';
  }
  return preference;
}

export function usePreferences() {
  const [preferences, setPreferences] = useState<StudioPreferences>(() =>
    loadPreferences(),
  );
  const [resolvedTheme, setResolvedTheme] = useState<ResolvedStudioTheme>(() =>
    resolveTheme(loadPreferences().studioTheme),
  );

  useEffect(() => {
    savePreferences(preferences);
  }, [preferences]);

  // Apply studio theme to document root without touching animation backgrounds
  useEffect(() => {
    const apply = () => {
      const next = resolveTheme(preferences.studioTheme);
      setResolvedTheme(next);
      document.documentElement.dataset.theme = next;
      document.documentElement.style.colorScheme = next;
    };

    apply();

    if (preferences.studioTheme !== 'system') return;
    const media = window.matchMedia('(prefers-color-scheme: dark)');
    media.addEventListener('change', apply);
    return () => media.removeEventListener('change', apply);
  }, [preferences.studioTheme]);

  const setStudioTheme = useCallback((studioTheme: StudioThemePreference) => {
    setPreferences((prev) => ({ ...prev, studioTheme }));
  }, []);

  const toggleLightDark = useCallback(() => {
    setPreferences((prev) => {
      const current = resolveTheme(prev.studioTheme);
      return {
        ...prev,
        studioTheme: current === 'dark' ? 'light' : 'dark',
      };
    });
  }, []);

  const setVideoId = useCallback((videoId: string) => {
    setPreferences((prev) => ({
      ...prev,
      videoId,
      sceneIndex: 0,
    }));
  }, []);

  const setSceneIndex = useCallback((sceneIndex: number) => {
    setPreferences((prev) =>
      prev.sceneIndex === sceneIndex ? prev : { ...prev, sceneIndex },
    );
  }, []);

  const setAspectRatio = useCallback((aspectRatio: AspectRatioId) => {
    setPreferences((prev) => ({ ...prev, aspectRatio }));
  }, []);

  const setBackground = useCallback((background: BackgroundSettings) => {
    setPreferences((prev) => ({ ...prev, background }));
  }, []);

  const setPlaybackSpeed = useCallback((playbackSpeed: PlaybackSpeed) => {
    setPreferences((prev) => ({ ...prev, playbackSpeed }));
  }, []);

  const setLoop = useCallback((loop: boolean) => {
    setPreferences((prev) => ({ ...prev, loop }));
  }, []);

  const setShowSafeArea = useCallback((showSafeArea: boolean) => {
    setPreferences((prev) => ({ ...prev, showSafeArea }));
  }, []);

  const setRecordingCountdown = useCallback(
    (recordingCountdown: CountdownDuration) => {
      setPreferences((prev) => ({ ...prev, recordingCountdown }));
    },
    [],
  );

  const setRecordingFullscreen = useCallback((recordingFullscreen: boolean) => {
    setPreferences((prev) => ({ ...prev, recordingFullscreen }));
  }, []);

  const setVideoOption = useCallback(
    (videoId: string, optionId: string, value: VideoOptionValue) => {
      setPreferences((prev) => ({
        ...prev,
        videoOptions: {
          ...prev.videoOptions,
          [videoId]: {
            ...(prev.videoOptions[videoId] ?? {}),
            [optionId]: value,
          },
        },
      }));
    },
    [],
  );

  const updateLayout = useCallback(
    (patch: Partial<StudioLayoutPreferences>) => {
      setPreferences((prev) => ({
        ...prev,
        layout: {
          ...prev.layout,
          ...patch,
        },
      }));
    },
    [],
  );

  const updateCaptions = useCallback((patch: Partial<CaptionSettings>) => {
    setPreferences((prev) => ({
      ...prev,
      captions: {
        ...prev.captions,
        ...patch,
      },
    }));
  }, []);

  return {
    preferences,
    resolvedTheme,
    setStudioTheme,
    toggleLightDark,
    setVideoId,
    setSceneIndex,
    setAspectRatio,
    setBackground,
    setPlaybackSpeed,
    setLoop,
    setShowSafeArea,
    setRecordingCountdown,
    setRecordingFullscreen,
    setVideoOption,
    updateLayout,
    updateCaptions,
  };
}
