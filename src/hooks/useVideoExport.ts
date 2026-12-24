import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { detectValidExportFormats } from '../services/export/capabilities';
import { runVideoExport } from '../services/export/exportService';
import {
  computeExportMetrics,
  resolveScenesForConfig,
} from '../services/export/filename';
import type { VideoAudioProject } from '../types/audio';
import type {
  ExportBackgroundMode,
  ExportConfig,
  ExportFormatOption,
  ExportMetrics,
  ExportProgressState,
} from '../types/export';
import type {
  AspectRatioId,
  BackgroundSettings,
  CaptionSettings,
  VideoDefinition,
  VideoOptionValue,
  VideoSceneDefinition,
} from '../types/video';

export interface UseVideoExportParams {
  video: VideoDefinition;
  effectiveScenes: VideoSceneDefinition[];
  currentSceneIndex: number;
  studioAspectRatio: AspectRatioId;
  studioBackground: BackgroundSettings;
  videoOptions: Record<string, VideoOptionValue>;
  audioProject: VideoAudioProject | null;
  assetUrls: Record<string, string>;
  captionSettings: CaptionSettings;
}

const INITIAL_PROGRESS: ExportProgressState = {
  status: 'idle',
  renderedFrames: 0,
  encodedFrames: 0,
  totalFrames: 0,
  progress: 0,
  estimatedRemainingMs: null,
  statusMessage: '',
  errorMessage: null,
  downloadFilename: null,
};

function getSolidFallbackBackground(
  studioBackground: BackgroundSettings,
): ExportBackgroundMode {
  if (studioBackground.mode === 'transparent') return 'dark';
  return studioBackground.mode;
}

export function useVideoExport({
  video,
  effectiveScenes,
  currentSceneIndex,
  studioAspectRatio,
  studioBackground,
  videoOptions,
  audioProject,
  assetUrls,
  captionSettings,
}: UseVideoExportParams) {
  const [config, setConfig] = useState<ExportConfig>(() => ({
    scope: 'complete',
    selectedSceneIds: effectiveScenes.map((s) => s.id),
    aspectRatio: '9:16',
    resolution: '1080p',
    fps: 60,
    backgroundMode: 'transparent',
    customBackgroundColor: studioBackground.customColor || '#1E1B4B',
    format: 'webm-alpha',
    videoCodec: 'vp9',
    quality: 'high',
    includeAudio: true,
    includeCaptions: captionSettings.enabled,
    pngSampleCount: 20,
  }));

  const capabilityKey = `${config.aspectRatio}|${config.resolution}|${config.backgroundMode}|${config.quality}|${config.includeAudio}`;
  const [formatProbe, setFormatProbe] = useState<{
    key: string;
    options: ExportFormatOption[];
  }>({ key: '', options: [] });
  const [progress, setProgress] =
    useState<ExportProgressState>(INITIAL_PROGRESS);

  const formatOptions = formatProbe.options;
  const checkingFormats = formatProbe.key !== capabilityKey;

  const abortControllerRef = useRef<AbortController | null>(null);
  const prevVideoIdRef = useRef<string>(video.id);

  // Sync selectedSceneIds when switching active video
  useEffect(() => {
    if (prevVideoIdRef.current !== video.id) {
      prevVideoIdRef.current = video.id;
      setConfig((prev) => ({
        ...prev,
        selectedSceneIds: effectiveScenes.map((s) => s.id),
      }));
      setProgress(INITIAL_PROGRESS);
    }
  }, [video.id, effectiveScenes]);

  const syncWithStudio = useCallback(() => {
    setConfig((prev) => ({
      ...prev,
      aspectRatio: studioAspectRatio ?? '9:16',
      customBackgroundColor:
        studioBackground.customColor || prev.customBackgroundColor,
      includeCaptions: captionSettings.enabled,
      selectedSceneIds:
        prev.selectedSceneIds.length > 0
          ? prev.selectedSceneIds
          : effectiveScenes.map((s) => s.id),
    }));
  }, [
    studioAspectRatio,
    studioBackground.customColor,
    captionSettings.enabled,
    effectiveScenes,
  ]);

  useEffect(() => {
    let active = true;
    const keyForRun = capabilityKey;

    detectValidExportFormats({
      aspectRatio: config.aspectRatio,
      resolution: config.resolution,
      backgroundMode: config.backgroundMode,
      quality: config.quality,
      includeAudio: config.includeAudio,
    })
      .then((options) => {
        if (!active) return;
        setFormatProbe({ key: keyForRun, options });

        setConfig((prev) => {
          const currentMatch = options.find((o) => o.format === prev.format);
          if (currentMatch && currentMatch.supported) {
            const validCodec = currentMatch.codecs.includes(prev.videoCodec)
              ? prev.videoCodec
              : currentMatch.codecs[0];
            if (validCodec === prev.videoCodec) return prev;
            return { ...prev, videoCodec: validCodec };
          }
          const fallback = options.find((o) => o.supported) ?? options[0];
          if (!fallback) return prev;

          const nextBackground =
            fallback.format === 'mp4' && prev.backgroundMode === 'transparent'
              ? getSolidFallbackBackground(studioBackground)
              : prev.backgroundMode;

          return {
            ...prev,
            format: fallback.format,
            videoCodec: fallback.codecs[0],
            backgroundMode: nextBackground,
          };
        });
      })
      .catch(() => {
        if (!active) return;
        setFormatProbe((prev) => ({ ...prev, key: keyForRun }));
      });

    return () => {
      active = false;
    };
  }, [
    capabilityKey,
    config.aspectRatio,
    config.resolution,
    config.backgroundMode,
    config.quality,
    config.includeAudio,
    studioBackground,
  ]);

  const resolvedScenes = useMemo(
    () =>
      resolveScenesForConfig(
        video,
        config,
        currentSceneIndex,
        effectiveScenes,
      ),
    [video, config, currentSceneIndex, effectiveScenes],
  );

  const metrics: ExportMetrics = useMemo(
    () => computeExportMetrics(video, resolvedScenes, config),
    [video, resolvedScenes, config],
  );

  const activeFormatOption = useMemo(
    () => formatOptions.find((f) => f.format === config.format),
    [formatOptions, config.format],
  );

  const isExporting =
    progress.status === 'validating' ||
    progress.status === 'preparing' ||
    progress.status === 'rendering' ||
    progress.status === 'encoding';

  const canStartExport =
    !checkingFormats &&
    !isExporting &&
    resolvedScenes.length > 0 &&
    Boolean(activeFormatOption?.supported) &&
    !(config.format === 'mp4' && config.backgroundMode === 'transparent');

  const updateConfig = useCallback(
    (patch: Partial<ExportConfig>) => {
      setConfig((prev) => {
        const next: ExportConfig = { ...prev, ...patch };

        if (next.format === 'mp4') {
          next.videoCodec = 'h264';
          if (next.backgroundMode === 'transparent') {
            next.backgroundMode = getSolidFallbackBackground(studioBackground);
          }
        }

        if (
          patch.backgroundMode === 'green' &&
          !patch.quality &&
          (prev.quality === 'low' ||
            prev.quality === 'medium' ||
            prev.quality === 'high')
        ) {
          next.quality = 'very-high';
        }

        return next;
      });
    },
    [studioBackground],
  );

  const toggleSceneSelection = useCallback((sceneId: string) => {
    setConfig((prev) => {
      const exists = prev.selectedSceneIds.includes(sceneId);
      const next = exists
        ? prev.selectedSceneIds.filter((id) => id !== sceneId)
        : [...prev.selectedSceneIds, sceneId];
      return { ...prev, selectedSceneIds: next };
    });
  }, []);

  const resetProgress = useCallback(() => {
    setProgress(INITIAL_PROGRESS);
  }, []);

  const cancelExport = useCallback(() => {
    abortControllerRef.current?.abort();
  }, []);

  const startExport = useCallback(async () => {
    if (!canStartExport) return;

    const controller = new AbortController();
    abortControllerRef.current = controller;

    try {
      await runVideoExport({
        video,
        scenes: resolvedScenes,
        allScenes: effectiveScenes,
        config,
        videoOptions,
        audioProject,
        assetUrls,
        captionSettings,
        signal: controller.signal,
        onProgress: setProgress,
      });
    } catch (err) {
      const isCancelled =
        controller.signal.aborted ||
        (err instanceof DOMException && err.name === 'AbortError') ||
        (err instanceof Error &&
          err.message.toLowerCase().includes('cancelled'));

      if (isCancelled) {
        setProgress((prev) => ({
          ...prev,
          status: 'cancelled',
          statusMessage: 'Export cancelled.',
          errorMessage: null,
        }));
      } else {
        const message =
          err instanceof Error
            ? err.message
            : 'An unexpected error occurred during rendering.';
        setProgress((prev) => ({
          ...prev,
          status: 'error',
          statusMessage: 'Export failed',
          errorMessage: message,
        }));
      }
    } finally {
      if (abortControllerRef.current === controller) {
        abortControllerRef.current = null;
      }
    }
  }, [
    assetUrls,
    audioProject,
    canStartExport,
    captionSettings,
    config,
    effectiveScenes,
    resolvedScenes,
    video,
    videoOptions,
  ]);

  const recoverWithPngFallback = useCallback(() => {
    setConfig((prev) => ({
      ...prev,
      format: 'png-sequence',
    }));
    setProgress(INITIAL_PROGRESS);
  }, []);

  const recoverWith1080p = useCallback(() => {
    setConfig((prev) => ({
      ...prev,
      resolution: '1080p',
    }));
    setProgress(INITIAL_PROGRESS);
  }, []);

  return {
    config,
    formatOptions,
    checkingFormats,
    resolvedScenes,
    metrics,
    activeFormatOption,
    progress,
    isExporting,
    canStartExport,
    updateConfig,
    toggleSceneSelection,
    syncWithStudio,
    startExport,
    cancelExport,
    resetProgress,
    recoverWithPngFallback,
    recoverWith1080p,
  };
}
