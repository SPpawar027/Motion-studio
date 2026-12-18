import { useEffect, useRef } from 'react';

export interface AudioWaveformProps {
  peaks: number[];
  height?: number;
  progressRatio?: number;
  trimStartRatio?: number;
  trimEndRatio?: number;
  color?: string;
  mutedColor?: string;
}

export function AudioWaveform({
  peaks,
  height = 36,
  progressRatio = 0,
  trimStartRatio = 0,
  trimEndRatio = 0,
  color = '#8B5CF6',
  mutedColor = 'rgba(161, 161, 170, 0.35)',
}: AudioWaveformProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const width = canvas.clientWidth || 240;
    const dpr = window.devicePixelRatio || 1;
    canvas.width = width * dpr;
    canvas.height = height * dpr;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.scale(dpr, dpr);
    ctx.clearRect(0, 0, width, height);

    const safePeaks = peaks.length > 0 ? peaks : [0.2, 0.4, 0.3, 0.5, 0.25];
    const barCount = Math.max(12, Math.floor(width / 4));
    const barWidth = 2;
    const gap = (width - barCount * barWidth) / Math.max(1, barCount - 1);
    const midY = height / 2;

    for (let i = 0; i < barCount; i++) {
      const ratio = i / Math.max(1, barCount - 1);
      const peakIdx = Math.min(
        safePeaks.length - 1,
        Math.floor(ratio * safePeaks.length),
      );
      const amp = Math.max(0.08, Math.min(1, safePeaks[peakIdx]));
      const barH = Math.max(3, amp * (height - 6));
      const x = i * (barWidth + gap);

      const isTrimmedOut =
        ratio < trimStartRatio || ratio > 1 - trimEndRatio;
      const isPlayed = !isTrimmedOut && ratio <= progressRatio;

      ctx.fillStyle = isTrimmedOut
        ? mutedColor
        : isPlayed
          ? color
          : `${color}99`;

      const y = midY - barH / 2;
      ctx.beginPath();
      ctx.roundRect(x, y, barWidth, barH, 1);
      ctx.fill();
    }
  }, [peaks, height, progressRatio, trimStartRatio, trimEndRatio, color, mutedColor]);

  return (
    <canvas
      ref={canvasRef}
      style={{
        width: '100%',
        height,
        display: 'block',
      }}
    />
  );
}
