export type ExportScope = 'current' | 'selected' | 'complete';

export type ExportResolutionId = '720p' | '1080p' | '4k';

export type ExportFrameRate = 30 | 60;

export type ExportBackgroundMode =
  | 'transparent'
  | 'dark'
  | 'white'
  | 'green'
  | 'custom';

export type ExportFormatId =
  | 'webm-alpha'
  | 'mp4'
  | 'png-sequence'
  | 'scene-clips-zip';

export type ExportVideoCodec = 'vp9' | 'vp8' | 'h264';

export type ExportQualityPreset = 'low' | 'medium' | 'high' | 'very-high';

export type PngSampleCount = 10 | 20 | 30 | 'all';

export interface ExportConfig {
  scope: ExportScope;
  selectedSceneIds: string[];
  aspectRatio: '9:16' | '16:9' | '1:1';
  resolution: ExportResolutionId;
  fps: ExportFrameRate;
  backgroundMode: ExportBackgroundMode;
  customBackgroundColor: string;
  format: ExportFormatId;
  videoCodec: ExportVideoCodec;
  quality: ExportQualityPreset;
  includeAudio: boolean;
  includeCaptions: boolean;
  pngSampleCount?: PngSampleCount;
}

export interface ExportFormatOption {
  format: ExportFormatId;
  label: string;
  description: string;
  containerLabel: string;
  codecs: ExportVideoCodec[];
  supportsTransparency: boolean;
  supported: boolean;
  reason?: string;
}

export interface ExportMetrics {
  width: number;
  height: number;
  durationSeconds: number;
  frameCount: number;
  filename: string;
  transparent: boolean;
}

export type ExportStatus =
  | 'idle'
  | 'validating'
  | 'preparing'
  | 'rendering'
  | 'encoding'
  | 'completed'
  | 'cancelled'
  | 'error';

export interface ExportProgressState {
  status: ExportStatus;
  renderedFrames: number;
  encodedFrames: number;
  totalFrames: number;
  progress: number; // 0..1
  estimatedRemainingMs: number | null;
  statusMessage: string;
  errorMessage: string | null;
  downloadFilename: string | null;
}
