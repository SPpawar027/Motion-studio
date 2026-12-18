import { useEffect } from 'react';
import { Download, X } from 'lucide-react';
import { useVideoExport } from '../../hooks/useVideoExport';
import type { VideoAudioProject } from '../../types/audio';
import type {
  AspectRatioId,
  BackgroundSettings,
  CaptionSettings,
  VideoDefinition,
  VideoOptionValue,
  VideoSceneDefinition,
} from '../../types/video';
import { Button } from '../ui/Button';
import { Dialog } from '../ui/Dialog';
import { ExportProgress } from './ExportProgress';
import { ExportSettings } from './ExportSettings';

export interface ExportDialogProps {
  open: boolean;
  video: VideoDefinition;
  effectiveScenes: VideoSceneDefinition[];
  currentSceneIndex: number;
  studioAspectRatio: AspectRatioId;
  studioBackground: BackgroundSettings;
  videoOptions: Record<string, VideoOptionValue>;
  audioProject: VideoAudioProject | null;
  assetUrls: Record<string, string>;
  captionSettings: CaptionSettings;
  onClose: () => void;
}

export function ExportDialog({
  open,
  video,
  effectiveScenes,
  currentSceneIndex,
  studioAspectRatio,
  studioBackground,
  videoOptions,
  audioProject,
  assetUrls,
  captionSettings,
  onClose,
}: ExportDialogProps) {
  const {
    config,
    formatOptions,
    checkingFormats,
    metrics,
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
  } = useVideoExport({
    video,
    effectiveScenes,
    currentSceneIndex,
    studioAspectRatio,
    studioBackground,
    videoOptions,
    audioProject,
    assetUrls,
    captionSettings,
  });

  useEffect(() => {
    if (open) {
      syncWithStudio();
      resetProgress();
    }
  }, [open, syncWithStudio, resetProgress]);

  return (
    <Dialog
      open={open}
      onClose={onClose}
      disableEscape={isExporting}
      ariaLabelledBy="export-dialog-title"
    >
      {/* Header */}
      <header className="export-header">
        <div>
          <h2 id="export-dialog-title" className="export-title">
            Export · {video.title}
          </h2>
          <p className="export-subtitle">
            Frame-accurate Remotion render at target pixel dimensions
          </p>
        </div>

        <Button
          variant="ghost"
          size="icon"
          disabled={isExporting}
          onClick={onClose}
          aria-label="Close export dialog"
        >
          <X size={16} />
        </Button>
      </header>

      {/* Body */}
      <div className="export-body">
        <ExportSettings
          video={video}
          effectiveScenes={effectiveScenes}
          currentSceneIndex={currentSceneIndex}
          config={config}
          formatOptions={formatOptions}
          checkingFormats={checkingFormats}
          disabled={isExporting}
          onUpdateConfig={updateConfig}
          onToggleScene={toggleSceneSelection}
        />

        {/* Output Summary */}
        <div className="export-summary">
          <div className="export-summary-cell">
            <span className="export-summary-key">Dimensions</span>
            <span className="export-summary-val">
              {metrics.width}×{metrics.height}
            </span>
          </div>
          <div className="export-summary-cell">
            <span className="export-summary-key">Duration</span>
            <span className="export-summary-val">
              {metrics.durationSeconds.toFixed(1)}s
            </span>
          </div>
          <div className="export-summary-cell">
            <span className="export-summary-key">Frames</span>
            <span className="export-summary-val">
              {metrics.frameCount.toLocaleString()}
            </span>
          </div>
          <div className="export-summary-cell">
            <span className="export-summary-key">Filename</span>
            <span className="export-summary-val" title={metrics.filename}>
              {metrics.filename}
            </span>
          </div>
        </div>

        <ExportProgress
          progress={progress}
          onCancel={cancelExport}
          onRetry={startExport}
          onFallbackPng={recoverWithPngFallback}
          onFallback1080p={recoverWith1080p}
        />
      </div>

      {/* Footer */}
      <footer className="export-footer">
        <Button
          variant="secondary"
          size="md"
          disabled={isExporting}
          onClick={onClose}
        >
          {progress.status === 'completed' ? 'Done' : 'Cancel'}
        </Button>

        <Button
          variant="primary"
          size="md"
          disabled={!canStartExport}
          onClick={startExport}
        >
          <Download size={14} />
          <span>{isExporting ? 'Rendering...' : 'Export'}</span>
        </Button>
      </footer>
    </Dialog>
  );
}
