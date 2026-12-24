import type {
  ExportConfig,
  ExportMetrics,
  ExportResolutionId,
} from '../../types/export';
import type {
  AspectRatioId,
  VideoDefinition,
  VideoSceneDefinition,
} from '../../types/video';

const RESOLUTION_SHORT_EDGE: Record<ExportResolutionId, number> = {
  '720p': 720,
  '1080p': 1080,
  '4k': 2160,
};

export function getResolutionDimensions(
  aspectRatio: AspectRatioId,
  resolution: ExportResolutionId,
): { width: number; height: number } {
  const shortEdge = RESOLUTION_SHORT_EDGE[resolution];
  switch (aspectRatio) {
    case '9:16':
      return {
        width: shortEdge,
        height: Math.round((shortEdge * 16) / 9),
      };
    case '16:9':
      return {
        width: Math.round((shortEdge * 16) / 9),
        height: shortEdge,
      };
    case '1:1':
      return {
        width: shortEdge,
        height: shortEdge,
      };
  }
}

export function resolveScenesForConfig(
  video: VideoDefinition,
  config: ExportConfig,
  currentSceneIndex: number,
  effectiveScenes?: VideoSceneDefinition[],
): VideoSceneDefinition[] {
  const source = effectiveScenes ?? video.scenes;
  if (config.scope === 'current') {
    const scene = source[currentSceneIndex] ?? source[0];
    return scene ? [scene] : [];
  }
  if (config.scope === 'selected') {
    return source.filter((scene) =>
      config.selectedSceneIds.includes(scene.id),
    );
  }
  return source;
}

export function computeExportMetrics(
  video: VideoDefinition,
  scenes: VideoSceneDefinition[],
  config: ExportConfig,
): ExportMetrics {
  const { width, height } = getResolutionDimensions(
    config.aspectRatio,
    config.resolution,
  );
  const durationSeconds = scenes.reduce((sum, s) => sum + s.duration, 0);
  const frameCount = Math.max(1, Math.round(durationSeconds * config.fps));

  const scopeSlug =
    config.scope === 'complete'
      ? 'complete'
      : scenes.length === 1
        ? scenes[0].id
        : `${scenes.length}-scenes`;

  const bgSlug = config.backgroundMode;
  const ext =
    config.format === 'mp4'
      ? 'mp4'
      : config.format === 'png-sequence'
        ? 'png-sequence.zip'
        : config.format === 'scene-clips-zip'
          ? 'clips.zip'
          : 'webm';

  const filename = `${video.id}_${scopeSlug}_${width}x${height}_${config.fps}fps_${bgSlug}.${ext}`;

  return {
    width,
    height,
    durationSeconds,
    frameCount,
    filename,
    transparent: config.backgroundMode === 'transparent',
  };
}
