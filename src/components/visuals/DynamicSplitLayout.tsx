import type { ReactNode } from 'react';
import { Easing, interpolate, useCurrentFrame, useVideoConfig } from 'remotion';
import { AbsoluteFill } from 'remotion';

export interface LayoutKeyframe {
  /** Scene-relative time in seconds when the transition begins. */
  atSec: number;
  /** Fraction of canvas height given to animation (0 = full speaker, 1 = full animation). */
  animationRatio: number;
  /** Smooth transition duration in seconds (default 0.68s / 680ms). */
  transitionSec?: number;
}

export interface DynamicSplitLayoutProps {
  keyframes: LayoutKeyframe[];
  animationSlot: ReactNode;
  speakerSlot: ReactNode;
  captionText?: string;
  seamColor?: string;
}

/**
 * Evaluates the current animationHeight ratio (0..1) deterministically from frame time.
 */
function evaluateSplitRatio(
  keyframes: LayoutKeyframe[],
  timeSec: number,
): number {
  if (keyframes.length === 0) return 0.6;
  const sorted = [...keyframes].sort((a, b) => a.atSec - b.atSec);
  let current = Math.max(0, Math.min(1, sorted[0].animationRatio));

  for (let i = 1; i < sorted.length; i++) {
    const kf = sorted[i];
    const target = Math.max(0, Math.min(1, kf.animationRatio));
    const dur = Math.max(0.1, kf.transitionSec ?? 0.68);
    if (timeSec < kf.atSec) {
      break;
    }
    if (timeSec < kf.atSec + dur) {
      const p = interpolate(timeSec, [kf.atSec, kf.atSec + dur], [0, 1], {
        easing: Easing.inOut(Easing.cubic),
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      });
      current = current + (target - current) * p;
      break;
    }
    current = target;
  }

  return current;
}

/**
 * Reusable frame-based Remotion split-screen engine.
 * Smoothly rebalances screen space between character animation and original speaker
 * while keeping proportions natural and captions anchored cleanly.
 */
export function DynamicSplitLayout({
  keyframes,
  animationSlot,
  speakerSlot,
  captionText,
  seamColor = 'rgba(255,214,158,0.28)',
}: DynamicSplitLayoutProps) {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  const animRatio = evaluateSplitRatio(keyframes, t);
  const animPct = animRatio * 100;
  const speakerPct = 100 - animPct;

  // Seam dissolves cleanly when either side approaches full-screen
  const seamVisibility = Math.min(
    1,
    Math.max(0, (animRatio - 0.04) / 0.08),
    Math.max(0, (0.96 - animRatio) / 0.08),
  );

  // Caption tracks the seam during split modes, or safe lower-third in full-screen modes
  const captionTopPct =
    animRatio >= 0.88
      ? 80
      : animRatio <= 0.12
        ? 82
        : Math.max(24, Math.min(76, animPct - 3.6));

  return (
    <AbsoluteFill style={{ backgroundColor: '#121016', overflow: 'hidden' }}>
      {/* Upper Animated Story Layer */}
      <div
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          height: `${animPct.toFixed(3)}%`,
          overflow: 'hidden',
          opacity: animRatio <= 0.002 ? 0 : 1,
        }}
      >
        {animationSlot}
      </div>

      {/* Lower Original Storyteller Layer */}
      <div
        style={{
          position: 'absolute',
          bottom: 0,
          left: 0,
          right: 0,
          height: `${speakerPct.toFixed(3)}%`,
          overflow: 'hidden',
          backgroundColor: '#0A090D',
          opacity: animRatio >= 0.998 ? 0 : 1,
        }}
      >
        {speakerSlot}
      </div>

      {/* Soft Feathered Seam & Accent Hairline (fades away on full-screen shots) */}
      {seamVisibility > 0.01 && (
        <>
          <div
            style={{
              position: 'absolute',
              top: `${Math.max(0, animPct - 2.6).toFixed(3)}%`,
              left: 0,
              right: 0,
              height: '5.2%',
              background:
                'linear-gradient(180deg, rgba(16,13,20,0) 0%, rgba(16,13,20,0.86) 50%, rgba(16,13,20,0) 100%)',
              opacity: seamVisibility,
              pointerEvents: 'none',
            }}
          />
          <div
            style={{
              position: 'absolute',
              top: `${animPct.toFixed(3)}%`,
              left: 48,
              right: 48,
              height: 1.5,
              background: seamColor,
              opacity: seamVisibility,
              pointerEvents: 'none',
            }}
          />
        </>
      )}

      {/* Narration-Synchronized Caption anchored dynamically */}
      {captionText && (
        <div
          style={{
            position: 'absolute',
            top: `${captionTopPct.toFixed(3)}%`,
            left: 56,
            right: 56,
            transform: 'translateY(-50%)',
            textAlign: 'center',
            pointerEvents: 'none',
          }}
        >
          <span
            style={{
              display: 'inline-block',
              padding: '10px 22px',
              borderRadius: 14,
              backgroundColor: 'rgba(14,12,18,0.84)',
              color: '#FFF8EC',
              fontSize: 32,
              fontWeight: 600,
              lineHeight: 1.38,
              border: '1px solid rgba(255,214,158,0.22)',
            }}
          >
            {captionText}
          </span>
        </div>
      )}
    </AbsoluteFill>
  );
}
