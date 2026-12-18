import { AlertTriangle, CheckCircle2, Loader2, XCircle } from 'lucide-react';
import type { ExportProgressState } from '../../types/export';
import { Button } from '../ui/Button';

export interface ExportProgressProps {
  progress: ExportProgressState;
  onCancel: () => void;
  onRetry: () => void;
  onFallbackPng: () => void;
  onFallback1080p: () => void;
}

function formatEta(ms: number | null): string {
  if (ms === null || ms <= 0) return '';
  const secs = Math.ceil(ms / 1000);
  if (secs < 60) return `${secs}s remaining`;
  const mins = Math.floor(secs / 60);
  const rem = secs % 60;
  return `${mins}m ${rem}s remaining`;
}

export function ExportProgress({
  progress,
  onCancel,
  onRetry,
  onFallbackPng,
  onFallback1080p,
}: ExportProgressProps) {
  if (progress.status === 'idle') return null;

  const pct = Math.min(100, Math.max(0, Math.round(progress.progress * 100)));
  const isActive =
    progress.status === 'validating' ||
    progress.status === 'preparing' ||
    progress.status === 'rendering' ||
    progress.status === 'encoding';

  return (
    <div
      className={`export-progress-card is-${progress.status}`}
      role="status"
      aria-live="polite"
    >
      <div className="export-progress-top">
        <div className="export-progress-title">
          {isActive && <Loader2 size={15} className="export-spin" />}
          {progress.status === 'completed' && (
            <CheckCircle2 size={15} color="var(--success)" />
          )}
          {progress.status === 'error' && (
            <AlertTriangle size={15} color="var(--danger)" />
          )}
          {progress.status === 'cancelled' && (
            <XCircle size={15} color="var(--text-secondary)" />
          )}
          <span>{progress.statusMessage}</span>
        </div>

        <span className="export-progress-pct">{pct}%</span>
      </div>

      <div className="export-progress-track">
        <div className="export-progress-fill" style={{ width: `${pct}%` }} />
      </div>

      <div className="export-progress-meta">
        <span>
          Frames: {progress.renderedFrames} / {progress.totalFrames}
          {progress.encodedFrames > 0 &&
          progress.encodedFrames !== progress.renderedFrames
            ? ` (encoded ${progress.encodedFrames})`
            : ''}
        </span>
        <span>{formatEta(progress.estimatedRemainingMs)}</span>
      </div>

      {isActive && (
        <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
          <Button variant="secondary" size="sm" onClick={onCancel}>
            Cancel Render
          </Button>
        </div>
      )}

      {progress.status === 'error' && (
        <div className="export-error-actions">
          {progress.errorMessage && (
            <p className="studio-note" style={{ color: 'var(--danger)', width: '100%' }}>
              {progress.errorMessage}
            </p>
          )}
          <Button variant="secondary" size="sm" onClick={onRetry}>
            Retry
          </Button>
          <Button variant="secondary" size="sm" onClick={onFallbackPng}>
            Switch to PNG Sequence
          </Button>
          <Button variant="secondary" size="sm" onClick={onFallback1080p}>
            Use 1080p
          </Button>
        </div>
      )}
    </div>
  );
}
