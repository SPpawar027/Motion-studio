import { canRenderMediaOnWeb } from '@remotion/web-renderer';
import type {
  ExportBackgroundMode,
  ExportFormatOption,
  ExportQualityPreset,
  ExportResolutionId,
  ExportVideoCodec,
} from '../../types/export';
import type { AspectRatioId } from '../../types/video';
import { getResolutionDimensions } from './filename';

export interface CapabilityCheckParams {
  aspectRatio: AspectRatioId;
  resolution: ExportResolutionId;
  backgroundMode: ExportBackgroundMode;
  quality: ExportQualityPreset;
  includeAudio: boolean;
}

export async function detectValidExportFormats({
  aspectRatio,
  resolution,
  backgroundMode,
  quality,
  includeAudio,
}: CapabilityCheckParams): Promise<ExportFormatOption[]> {
  const { width, height } = getResolutionDimensions(aspectRatio, resolution);
  const isTransparent = backgroundMode === 'transparent';
  const muted = !includeAudio;

  // Probe MP4 (H.264 + AAC when audio enabled) and WebM (VP9/VP8 + Opus when audio enabled).
  const [mp4H264, webmVp9, webmVp8] = await Promise.all([
    canRenderMediaOnWeb({
      container: 'mp4',
      videoCodec: 'h264',
      audioCodec: muted ? null : 'aac',
      width,
      height,
      scale: 1,
      transparent: false,
      muted,
      videoBitrate: quality,
    }),
    canRenderMediaOnWeb({
      container: 'webm',
      videoCodec: 'vp9',
      audioCodec: muted ? null : 'opus',
      width,
      height,
      scale: 1,
      transparent: isTransparent,
      muted,
      videoBitrate: quality,
    }),
    canRenderMediaOnWeb({
      container: 'webm',
      videoCodec: 'vp8',
      audioCodec: muted ? null : 'opus',
      width,
      height,
      scale: 1,
      transparent: isTransparent,
      muted,
      videoBitrate: quality,
    }),
  ]);

  const webmCodecs: ExportVideoCodec[] = [];
  if (webmVp9.canRender) webmCodecs.push('vp9');
  if (webmVp8.canRender) webmCodecs.push('vp8');

  const webmUnsupportedReason =
    webmCodecs.length === 0
      ? webmVp9.issues[0]?.message ??
        webmVp8.issues[0]?.message ??
        (isTransparent
          ? 'Browser WebCodecs does not support transparent WebM encoding at this resolution.'
          : 'WebM encoding is unavailable at this resolution in this browser.')
      : undefined;

  return [
    {
      format: 'webm-alpha',
      label: isTransparent ? 'WebM (Alpha Transparent)' : 'WebM (VP9 / VP8)',
      description:
        webmCodecs.length > 0
          ? isTransparent
            ? `True alpha channel (${webmCodecs
                .map((c) => c.toUpperCase())
                .join(' / ')}${includeAudio ? ' + Opus' : ''}) for video overlays.`
            : `High-efficiency WebM (${webmCodecs
                .map((c) => c.toUpperCase())
                .join(' / ')}${includeAudio ? ' + Opus' : ''}) with solid background.`
          : isTransparent
            ? 'Transparent WebM unavailable in this browser.'
            : 'WebM encoding unavailable in this browser.',
      containerLabel: 'WEBM',
      codecs: webmCodecs.length > 0 ? webmCodecs : ['vp9'],
      supportsTransparency: true,
      supported: webmCodecs.length > 0,
      reason: webmUnsupportedReason,
    },
    {
      format: 'mp4',
      label: includeAudio ? 'MP4 (H.264 + AAC)' : 'MP4 (H.264)',
      description: mp4H264.canRender
        ? 'Universal playback for QuickTime, VLC, Reels, YouTube, and video editors (solid backgrounds only).'
        : 'H.264 encoding unavailable at this resolution in the current browser.',
      containerLabel: 'MP4',
      codecs: ['h264'],
      supportsTransparency: false,
      supported: mp4H264.canRender,
      reason: mp4H264.canRender
        ? undefined
        : mp4H264.issues[0]?.message ?? 'H.264 encoding is unsupported.',
    },
    {
      format: 'png-sequence',
      label: 'PNG Image Sequence (.zip)',
      description:
        'Lossless RGBA PNG frames packaged in a ZIP archive (video only, supports transparency).',
      containerLabel: 'ZIP / PNG',
      codecs: ['vp9'],
      supportsTransparency: true,
      supported: true,
    },
    {
      format: 'scene-clips-zip',
      label: 'Scene Clips Pack (.zip)',
      description: isTransparent
        ? 'Renders each scene as a separate transparent WebM clip + manifest.json in one ZIP for CapCut.'
        : 'Renders each scene as a separate MP4 clip + manifest.json in one ZIP for CapCut.',
      containerLabel: 'ZIP / CLIPS',
      codecs: isTransparent
        ? webmCodecs.length > 0
          ? webmCodecs
          : ['vp9']
        : ['h264'],
      supportsTransparency: webmCodecs.length > 0,
      supported: isTransparent ? webmCodecs.length > 0 : mp4H264.canRender,
      reason: isTransparent
        ? webmUnsupportedReason
        : mp4H264.canRender
          ? undefined
          : mp4H264.issues[0]?.message ?? 'H.264 encoding is unsupported.',
    },
  ];
}
