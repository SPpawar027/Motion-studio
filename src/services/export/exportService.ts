import JSZip from 'jszip';
import {
  canRenderMediaOnWeb,
  renderFramesOnWeb,
  renderMediaOnWeb,
} from '@remotion/web-renderer';
import { VideoComposition } from '../../remotion/VideoComposition';
import type { VideoAudioProject } from '../../types/audio';
import type {
  ExportConfig,
  ExportProgressState,
} from '../../types/export';
import type {
  BackgroundSettings,
  CaptionSettings,
  VideoDefinition,
  VideoOptionValue,
  VideoSceneDefinition,
} from '../../types/video';
import { resolveAudioClipsForComposition } from '../audio/audioProcessing';
import { computeExportMetrics } from './filename';

export interface RunExportParams {
  video: VideoDefinition;
  scenes: VideoSceneDefinition[];
  allScenes: VideoSceneDefinition[];
  config: ExportConfig;
  videoOptions: Record<string, VideoOptionValue>;
  audioProject: VideoAudioProject | null;
  assetUrls: Record<string, string>;
  captionSettings?: CaptionSettings;
  signal: AbortSignal;
  onProgress: (state: ExportProgressState) => void;
}

export function resolveExportBackground(
  config: ExportConfig,
): BackgroundSettings {
  switch (config.backgroundMode) {
    case 'transparent':
      return {
        mode: 'transparent',
        customColor: config.customBackgroundColor,
      };
    case 'dark':
      return {
        mode: 'dark',
        customColor: '#090D16',
      };
    case 'white':
      return {
        mode: 'white',
        customColor: '#FFFFFF',
      };
    case 'green':
      return {
        mode: 'green',
        customColor: '#00FF00',
      };
    case 'custom':
      return {
        mode: 'custom',
        customColor: config.customBackgroundColor,
      };
  }
}

function triggerBlobDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  anchor.style.display = 'none';
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  window.setTimeout(() => {
    URL.revokeObjectURL(url);
  }, 15_000);
}

async function waitForAssetsReady(signal: AbortSignal): Promise<void> {
  if (signal.aborted) {
    throw new DOMException('Export cancelled', 'AbortError');
  }
  if (typeof document !== 'undefined' && document.fonts?.ready) {
    await document.fonts.ready;
  }
  await new Promise<void>((resolve) => {
    requestAnimationFrame(() => resolve());
  });
  if (signal.aborted) {
    throw new DOMException('Export cancelled', 'AbortError');
  }
}

export async function runVideoExport({
  video,
  scenes,
  allScenes,
  config,
  videoOptions,
  audioProject,
  assetUrls,
  captionSettings,
  signal,
  onProgress,
}: RunExportParams): Promise<string> {
  if (scenes.length === 0) {
    throw new Error('Select at least one scene to export.');
  }

  const metrics = computeExportMetrics(video, scenes, config);
  const resolvedBackground = resolveExportBackground(config);
  const isTransparent = resolvedBackground.mode === 'transparent';
  const sceneIds = scenes.map((s) => s.id);

  // Never allow a non-alpha codec to be exported as transparent
  if (isTransparent && config.format === 'mp4') {
    throw new Error(
      'MP4 (H.264) does not support alpha transparency. Select a solid background or switch to WebM / PNG Sequence.',
    );
  }

  const resolvedAudioClips =
    config.includeAudio && config.format !== 'png-sequence'
      ? resolveAudioClipsForComposition({
          project: audioProject,
          assetUrls,
          scenes,
          allScenes,
          videoOptions,
        })
      : [];

  const shouldRenderAudio = resolvedAudioClips.length > 0;
  const muted = !shouldRenderAudio;

  onProgress({
    status: 'validating',
    renderedFrames: 0,
    encodedFrames: 0,
    totalFrames: metrics.frameCount,
    progress: 0,
    estimatedRemainingMs: null,
    statusMessage: 'Validating codec and browser capabilities...',
    errorMessage: null,
    downloadFilename: metrics.filename,
  });

  if (config.format !== 'png-sequence') {
    const container = config.format === 'mp4' ? 'mp4' : 'webm';
    const support = await canRenderMediaOnWeb({
      container,
      videoCodec: config.videoCodec,
      audioCodec: muted ? null : container === 'mp4' ? 'aac' : 'opus',
      width: metrics.width,
      height: metrics.height,
      scale: 1,
      transparent: isTransparent,
      muted,
      videoBitrate: config.quality,
    });

    if (!support.canRender) {
      const reason =
        support.issues.map((i) => i.message).join(' ') ||
        'Selected codec/resolution is not supported by this browser.';
      throw new Error(reason);
    }
  }

  onProgress({
    status: 'preparing',
    renderedFrames: 0,
    encodedFrames: 0,
    totalFrames: metrics.frameCount,
    progress: 0,
    estimatedRemainingMs: null,
    statusMessage: 'Waiting for fonts and audio assets...',
    errorMessage: null,
    downloadFilename: metrics.filename,
  });

  await waitForAssetsReady(signal);

  const primaryVoice = audioProject?.voiceoverClips[0];
  const activeVoiceSegmentMap =
    primaryVoice && primaryVoice.previewMode !== 'original'
      ? primaryVoice.segmentMap
      : undefined;

  const inputProps = {
    videoId: video.id,
    sceneIds,
    sceneDurations: audioProject?.sceneDurationOverrides ?? {},
    aspectRatioId: config.aspectRatio,
    background: resolvedBackground,
    options: videoOptions,
    audioClips: resolvedAudioClips,
    muteAudio: muted,
    limiterEnabled: audioProject?.master?.limiterEnabled ?? true,
    captionSettings:
      config.includeCaptions && captionSettings
        ? { ...captionSettings, enabled: true }
        : captionSettings
          ? { ...captionSettings, enabled: false }
          : undefined,
    voiceSegmentMap: activeVoiceSegmentMap,
  };

  const composition = {
    id: `${video.id}-export`,
    component: VideoComposition,
    durationInFrames: metrics.frameCount,
    fps: config.fps,
    width: metrics.width,
    height: metrics.height,
    defaultProps: inputProps,
  };

  if (config.format === 'png-sequence') {
    const zip = new JSZip();
    const batchSize = 10;
    const totalFrames = metrics.frameCount;
    const padWidth = Math.max(4, String(totalFrames).length);
    const renderStart = performance.now();

    for (let start = 0; start < totalFrames; start += batchSize) {
      if (signal.aborted) {
        throw new DOMException('Export cancelled', 'AbortError');
      }

      const end = Math.min(totalFrames, start + batchSize);
      const batchFrames = Array.from(
        { length: end - start },
        (_, idx) => start + idx,
      );

      const frameResults = await renderFramesOnWeb({
        composition,
        inputProps,
        frames: batchFrames,
        scale: 1,
        transparent: isTransparent,
        signal,
        allowHtmlInCanvas: false,
      });

      for (let i = 0; i < frameResults.length; i++) {
        if (signal.aborted) {
          throw new DOMException('Export cancelled', 'AbortError');
        }
        const frameNumber = batchFrames[i];
        const frameResult = frameResults[i];
        const pngBlob = await frameResult.blob({ format: 'png' });
        const canvas = await frameResult.canvas();
        canvas.width = 0;
        canvas.height = 0;

        const fileLabel = `frame_${String(frameNumber + 1).padStart(
          padWidth,
          '0',
        )}.png`;
        zip.file(fileLabel, pngBlob);

        const doneFrames = frameNumber + 1;
        const elapsedMs = performance.now() - renderStart;
        const msPerFrame = elapsedMs / Math.max(1, doneFrames);
        const remainingMs = Math.round(
          (totalFrames - doneFrames) * msPerFrame,
        );

        onProgress({
          status: 'rendering',
          renderedFrames: doneFrames,
          encodedFrames: doneFrames,
          totalFrames,
          progress: (doneFrames / totalFrames) * 0.9,
          estimatedRemainingMs: remainingMs,
          statusMessage: `Rendering PNG frame ${doneFrames} of ${totalFrames}...`,
          errorMessage: null,
          downloadFilename: metrics.filename,
        });
      }
    }

    onProgress({
      status: 'encoding',
      renderedFrames: totalFrames,
      encodedFrames: totalFrames,
      totalFrames,
      progress: 0.92,
      estimatedRemainingMs: null,
      statusMessage: 'Packaging lossless PNG sequence archive...',
      errorMessage: null,
      downloadFilename: metrics.filename,
    });

    const zipBlob = await zip.generateAsync(
      {
        type: 'blob',
        compression: 'DEFLATE',
        compressionOptions: { level: 4 },
      },
      (metadata) => {
        onProgress({
          status: 'encoding',
          renderedFrames: totalFrames,
          encodedFrames: totalFrames,
          totalFrames,
          progress: 0.92 + (metadata.percent / 100) * 0.08,
          estimatedRemainingMs: null,
          statusMessage: `Compressing ZIP archive (${Math.round(
            metadata.percent,
          )}%)...`,
          errorMessage: null,
          downloadFilename: metrics.filename,
        });
      },
    );

    if (signal.aborted) {
      throw new DOMException('Export cancelled', 'AbortError');
    }

    triggerBlobDownload(zipBlob, metrics.filename);

    onProgress({
      status: 'completed',
      renderedFrames: totalFrames,
      encodedFrames: totalFrames,
      totalFrames,
      progress: 1,
      estimatedRemainingMs: 0,
      statusMessage: `Export complete: ${metrics.filename}`,
      errorMessage: null,
      downloadFilename: metrics.filename,
    });

    return metrics.filename;
  }

  // Video container rendering via @remotion/web-renderer (WebM VP9/VP8 or MP4 H.264)
  const container = config.format === 'mp4' ? 'mp4' : 'webm';
  const requestedAudioCodec = muted
    ? null
    : container === 'mp4'
      ? 'aac'
      : 'opus';

  const support = await canRenderMediaOnWeb({
    container,
    videoCodec: config.videoCodec,
    audioCodec: requestedAudioCodec,
    width: metrics.width,
    height: metrics.height,
    scale: 1,
    transparent: isTransparent,
    muted,
    videoBitrate: config.quality,
  });

  const isGreenScreen = resolvedBackground.mode === 'green';

  const renderResult = await renderMediaOnWeb({
    composition,
    inputProps,
    container,
    videoCodec: config.videoCodec,
    audioCodec: muted ? null : support.resolvedAudioCodec,
    transparent: isTransparent,
    muted,
    videoBitrate: config.quality,
    keyframeIntervalInSeconds: isGreenScreen ? 1 : 2,
    hardwareAcceleration: 'no-preference',
    scale: 1,
    signal,
    allowHtmlInCanvas: false,
    outputTarget: support.resolvedOutputTarget,
    onProgress: (p) => {
      const isEncodingFinal =
        p.renderedFrames >= metrics.frameCount &&
        p.encodedFrames < metrics.frameCount;

      onProgress({
        status: isEncodingFinal ? 'encoding' : 'rendering',
        renderedFrames: p.renderedFrames,
        encodedFrames: p.encodedFrames,
        totalFrames: metrics.frameCount,
        progress: p.progress,
        estimatedRemainingMs: p.renderEstimatedTime,
        statusMessage: isEncodingFinal
          ? `Finalizing ${container.toUpperCase()} (${config.videoCodec.toUpperCase()})...`
          : `Rendering frame ${p.renderedFrames} of ${metrics.frameCount}...`,
        errorMessage: null,
        downloadFilename: metrics.filename,
      });
    },
  });

  if (signal.aborted) {
    throw new DOMException('Export cancelled', 'AbortError');
  }

  onProgress({
    status: 'encoding',
    renderedFrames: metrics.frameCount,
    encodedFrames: metrics.frameCount,
    totalFrames: metrics.frameCount,
    progress: 0.99,
    estimatedRemainingMs: 0,
    statusMessage: 'Preparing video file for download...',
    errorMessage: null,
    downloadFilename: metrics.filename,
  });

  const blob = await renderResult.getBlob();
  triggerBlobDownload(blob, metrics.filename);

  onProgress({
    status: 'completed',
    renderedFrames: metrics.frameCount,
    encodedFrames: metrics.frameCount,
    totalFrames: metrics.frameCount,
    progress: 1,
    estimatedRemainingMs: 0,
    statusMessage: `Export complete: ${metrics.filename}`,
    errorMessage: null,
    downloadFilename: metrics.filename,
  });

  return metrics.filename;
}
