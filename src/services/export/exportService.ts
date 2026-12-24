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

  const hasEmbeddedVideoAudio =
    Boolean(video.hasEmbeddedAudio) || video.projectType === 'storytelling';
  const shouldRenderAudio =
    config.includeAudio &&
    config.format !== 'png-sequence' &&
    (resolvedAudioClips.length > 0 || hasEmbeddedVideoAudio);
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

  if (config.format !== 'png-sequence' && config.format !== 'scene-clips-zip') {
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

  if (config.format === 'scene-clips-zip') {
    const zip = new JSZip();
    const container = isTransparent ? 'webm' : 'mp4';
    const codec = isTransparent ? config.videoCodec : 'h264';
    const requestedAudioCodec = muted
      ? null
      : container === 'mp4'
        ? 'aac'
        : 'opus';
    const clipSupport = await canRenderMediaOnWeb({
      container,
      videoCodec: codec,
      audioCodec: requestedAudioCodec,
      width: metrics.width,
      height: metrics.height,
      scale: 1,
      transparent: isTransparent,
      muted,
      videoBitrate: config.quality,
    });
    if (!clipSupport.canRender) {
      throw new Error(
        clipSupport.issues.map((i) => i.message).join(' ') ||
          `Unable to render ${container.toUpperCase()} scene clips.`,
      );
    }

    const totalFramesAll = scenes.reduce(
      (sum, s) => sum + Math.max(1, Math.round(s.duration * config.fps)),
      0,
    );
    let completedFrames = 0;
    const manifestClips: {
      index: number;
      id: string;
      title: string;
      filename: string;
      durationSeconds: number;
      frames: number;
    }[] = [];

    for (let idx = 0; idx < scenes.length; idx++) {
      if (signal.aborted) {
        throw new DOMException('Export cancelled', 'AbortError');
      }
      const sc = scenes[idx];
      const scFrames = Math.max(1, Math.round(sc.duration * config.fps));
      const clipName = `${String(idx + 1).padStart(2, '0')}_${sc.id}.${container}`;
      const scAudioClips =
        config.includeAudio
          ? resolveAudioClipsForComposition({
              project: audioProject,
              assetUrls,
              scenes: [sc],
              allScenes,
              videoOptions,
            })
          : [];
      const scInputProps = {
        ...inputProps,
        sceneIds: [sc.id],
        audioClips: scAudioClips,
      };
      const scComp = {
        ...composition,
        id: `${video.id}-${sc.id}-clip`,
        durationInFrames: scFrames,
        defaultProps: scInputProps,
      };

      const scResult = await renderMediaOnWeb({
        composition: scComp,
        inputProps: scInputProps,
        container,
        videoCodec: codec,
        audioCodec: muted ? null : clipSupport.resolvedAudioCodec,
        transparent: isTransparent,
        muted,
        videoBitrate: config.quality,
        keyframeIntervalInSeconds:
          resolvedBackground.mode === 'green' ? 1 : 2,
        hardwareAcceleration: 'no-preference',
        scale: 1,
        signal,
        allowHtmlInCanvas: false,
        outputTarget: clipSupport.resolvedOutputTarget,
        onProgress: (p) => {
          const done = completedFrames + p.renderedFrames;
          onProgress({
            status: 'rendering',
            renderedFrames: done,
            encodedFrames: completedFrames + p.encodedFrames,
            totalFrames: totalFramesAll,
            progress: Math.min(0.92, done / Math.max(1, totalFramesAll)),
            estimatedRemainingMs: p.renderEstimatedTime,
            statusMessage: `Rendering clip ${idx + 1}/${scenes.length}: ${sc.title} (${p.renderedFrames}/${scFrames})...`,
            errorMessage: null,
            downloadFilename: metrics.filename,
          });
        },
      });

      const blob = await scResult.getBlob();
      zip.file(clipName, blob);
      manifestClips.push({
        index: idx + 1,
        id: sc.id,
        title: sc.title,
        filename: clipName,
        durationSeconds: sc.duration,
        frames: scFrames,
      });
      completedFrames += scFrames;
    }

    zip.file(
      'manifest.json',
      JSON.stringify(
        {
          videoId: video.id,
          videoTitle: video.title,
          resolution: `${metrics.width}x${metrics.height}`,
          fps: config.fps,
          background: resolvedBackground.mode,
          container,
          clips: manifestClips,
        },
        null,
        2,
      ),
    );

    onProgress({
      status: 'encoding',
      renderedFrames: totalFramesAll,
      encodedFrames: totalFramesAll,
      totalFrames: totalFramesAll,
      progress: 0.95,
      estimatedRemainingMs: null,
      statusMessage: 'Packaging scene clips ZIP...',
      errorMessage: null,
      downloadFilename: metrics.filename,
    });

    const zipBlob = await zip.generateAsync({
      type: 'blob',
      compression: 'STORE',
    });
    triggerBlobDownload(zipBlob, metrics.filename);

    onProgress({
      status: 'completed',
      renderedFrames: totalFramesAll,
      encodedFrames: totalFramesAll,
      totalFrames: totalFramesAll,
      progress: 1,
      estimatedRemainingMs: 0,
      statusMessage: `Export complete: ${metrics.filename} (${scenes.length} clips)`,
      errorMessage: null,
      downloadFilename: metrics.filename,
    });
    return metrics.filename;
  }

  if (config.format === 'png-sequence') {
    const zip = new JSZip();
    const batchSize = 10;
    const rawTotal = metrics.frameCount;
    const sampleMode = config.pngSampleCount ?? 20;
    const targetFrameList: number[] =
      sampleMode === 'all' || sampleMode >= rawTotal
        ? Array.from({ length: rawTotal }, (_, idx) => idx)
        : Array.from({ length: sampleMode }, (_, idx) =>
            Math.round((idx / Math.max(1, sampleMode - 1)) * (rawTotal - 1)),
          );
    const totalFrames = targetFrameList.length;
    const padWidth = Math.max(3, String(totalFrames).length);
    const renderStart = performance.now();
    let doneCount = 0;

    for (let start = 0; start < totalFrames; start += batchSize) {
      if (signal.aborted) {
        throw new DOMException('Export cancelled', 'AbortError');
      }

      const end = Math.min(totalFrames, start + batchSize);
      const batchFrames = targetFrameList.slice(start, end);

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

        doneCount++;
        const fileLabel = `frame_${String(doneCount).padStart(
          padWidth,
          '0',
        )}_t${(frameNumber / config.fps).toFixed(2)}s.png`;
        zip.file(fileLabel, pngBlob);

        const elapsedMs = performance.now() - renderStart;
        const msPerFrame = elapsedMs / Math.max(1, doneCount);
        const remainingMs = Math.round(
          (totalFrames - doneCount) * msPerFrame,
        );

        onProgress({
          status: 'rendering',
          renderedFrames: doneCount,
          encodedFrames: doneCount,
          totalFrames,
          progress: (doneCount / totalFrames) * 0.9,
          estimatedRemainingMs: remainingMs,
          statusMessage: `Rendering PNG frame ${doneCount} of ${totalFrames}...`,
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
