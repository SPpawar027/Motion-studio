import { useRef } from 'react';
import type { PointerEvent as ReactPointerEvent } from 'react';
import { AudioWaveform } from './AudioWaveform';

export interface AudioClipProps {
  id: string;
  label: string;
  startTime: number;
  duration: number;
  sourceDuration: number;
  trimStart: number;
  trimEnd: number;
  totalDuration: number;
  peaks?: number[];
  isSelected: boolean;
  isMuted: boolean;
  canTrim?: boolean;
  variant: 'voiceover' | 'sfx' | 'music';
  snapPoints: number[];
  snapEnabled: boolean;
  onSelect: () => void;
  onChangeTiming: (next: {
    startTime: number;
    trimStart: number;
    trimEnd: number;
  }) => void;
}

type DragMode = 'move' | 'trim-left' | 'trim-right';

export function AudioClip({
  label,
  startTime,
  duration,
  sourceDuration,
  trimStart,
  trimEnd,
  totalDuration,
  peaks,
  isSelected,
  isMuted,
  canTrim = true,
  variant,
  snapPoints,
  snapEnabled,
  onSelect,
  onChangeTiming,
}: AudioClipProps) {
  const dragRef = useRef<{
    mode: DragMode;
    startClientX: number;
    trackWidth: number;
    origStart: number;
    origTrimStart: number;
    origTrimEnd: number;
  } | null>(null);

  const safeTotal = Math.max(1, totalDuration);
  const leftPct = Math.max(0, Math.min(100, (startTime / safeTotal) * 100));
  const widthPct = Math.max(1.2, Math.min(100 - leftPct, (duration / safeTotal) * 100));

  const applySnap = (time: number): number => {
    if (!snapEnabled) return time;
    const threshold = Math.max(0.18, safeTotal * 0.012);
    for (const pt of snapPoints) {
      if (Math.abs(time - pt) <= threshold) {
        return pt;
      }
    }
    return time;
  };

  const beginDrag = (
    e: ReactPointerEvent<HTMLElement>,
    mode: DragMode,
  ) => {
    e.stopPropagation();
    onSelect();
    const trackEl = e.currentTarget.closest('.audio-track-lane') as HTMLElement | null;
    const trackWidth = trackEl?.getBoundingClientRect().width || 600;
    e.currentTarget.setPointerCapture(e.pointerId);
    dragRef.current = {
      mode,
      startClientX: e.clientX,
      trackWidth,
      origStart: startTime,
      origTrimStart: trimStart,
      origTrimEnd: trimEnd,
    };
  };

  const handleMove = (e: ReactPointerEvent<HTMLElement>) => {
    const state = dragRef.current;
    if (!state) return;
    e.stopPropagation();
    const deltaPx = e.clientX - state.startClientX;
    const deltaSec = (deltaPx / state.trackWidth) * safeTotal;

    if (state.mode === 'move') {
      const rawStart = Math.max(0, state.origStart + deltaSec);
      const snappedStart = applySnap(rawStart);
      onChangeTiming({
        startTime: Number(Math.max(0, snappedStart).toFixed(2)),
        trimStart: state.origTrimStart,
        trimEnd: state.origTrimEnd,
      });
    } else if (state.mode === 'trim-left') {
      const maxTrim = sourceDuration - state.origTrimEnd - 0.15;
      const nextTrimStart = Math.max(
        0,
        Math.min(maxTrim, state.origTrimStart + deltaSec),
      );
      const appliedDelta = nextTrimStart - state.origTrimStart;
      onChangeTiming({
        startTime: Number(Math.max(0, state.origStart + appliedDelta).toFixed(2)),
        trimStart: Number(nextTrimStart.toFixed(2)),
        trimEnd: state.origTrimEnd,
      });
    } else if (state.mode === 'trim-right') {
      const maxTrimEnd = sourceDuration - state.origTrimStart - 0.15;
      const nextTrimEnd = Math.max(
        0,
        Math.min(maxTrimEnd, state.origTrimEnd - deltaSec),
      );
      onChangeTiming({
        startTime: state.origStart,
        trimStart: state.origTrimStart,
        trimEnd: Number(nextTrimEnd.toFixed(2)),
      });
    }
  };

  const handleUp = (e: ReactPointerEvent<HTMLElement>) => {
    if (!dragRef.current) return;
    e.stopPropagation();
    dragRef.current = null;
    e.currentTarget.releasePointerCapture(e.pointerId);
  };

  return (
    <div
      role="button"
      tabIndex={0}
      aria-label={`${label} clip`}
      className={`audio-clip is-${variant} ${isSelected ? 'is-selected' : ''} ${
        isMuted ? 'is-muted' : ''
      }`}
      style={{
        left: `${leftPct}%`,
        width: `${widthPct}%`,
      }}
      onPointerDown={(e) => beginDrag(e, 'move')}
      onPointerMove={handleMove}
      onPointerUp={handleUp}
      onClick={(e) => {
        e.stopPropagation();
        onSelect();
      }}
    >
      {canTrim && (
        <div
          className="audio-clip-handle is-left"
          title="Trim start"
          onPointerDown={(e) => beginDrag(e, 'trim-left')}
          onPointerMove={handleMove}
          onPointerUp={handleUp}
        />
      )}

      <div className="audio-clip-body">
        {peaks && peaks.length > 0 && (
          <div className="audio-clip-wave">
            <AudioWaveform
              peaks={peaks}
              height={18}
              trimStartRatio={trimStart / Math.max(0.1, sourceDuration)}
              trimEndRatio={trimEnd / Math.max(0.1, sourceDuration)}
              color="#8B5CF6"
            />
          </div>
        )}
        <span className="audio-clip-label">{label}</span>
      </div>

      {canTrim && (
        <div
          className="audio-clip-handle is-right"
          title="Trim end"
          onPointerDown={(e) => beginDrag(e, 'trim-right')}
          onPointerMove={handleMove}
          onPointerUp={handleUp}
        />
      )}
    </div>
  );
}
