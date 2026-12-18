import type { CSSProperties } from 'react';
import { Easing, interpolate } from 'remotion';
import {
  clamp,
  frameRangeProgress,
  greenSafeOpacity,
  springAt,
  typedSliceAtFrame,
} from './animation';

export interface MotionStyleResult {
  opacity: number;
  transform: string;
  clipPath?: string;
  filter?: string;
}

export function motionFadeIn(
  frame: number,
  fps: number,
  startSec: number,
  durationSec = 0.35,
  isGreenScreen = false,
): CSSProperties {
  const p = frameRangeProgress(
    frame,
    fps,
    startSec,
    startSec + durationSec,
    Easing.out(Easing.cubic),
  );
  return {
    opacity: greenSafeOpacity(p, isGreenScreen),
  };
}

export function motionSlideUp(
  frame: number,
  fps: number,
  startSec: number,
  durationSec = 0.45,
  distancePx = 28,
  isGreenScreen = false,
): CSSProperties {
  const p = frameRangeProgress(
    frame,
    fps,
    startSec,
    startSec + durationSec,
    Easing.out(Easing.cubic),
  );
  const y = interpolate(p, [0, 1], [distancePx, 0]);
  return {
    opacity: greenSafeOpacity(p, isGreenScreen),
    transform: `translate3d(0, ${y.toFixed(2)}px, 0)`,
  };
}

export function motionSlideX(
  frame: number,
  fps: number,
  startSec: number,
  durationSec = 0.45,
  fromX = -36,
  isGreenScreen = false,
): CSSProperties {
  const p = frameRangeProgress(
    frame,
    fps,
    startSec,
    startSec + durationSec,
    Easing.out(Easing.cubic),
  );
  const x = interpolate(p, [0, 1], [fromX, 0]);
  return {
    opacity: greenSafeOpacity(p, isGreenScreen),
    transform: `translate3d(${x.toFixed(2)}px, 0, 0)`,
  };
}

export function motionScaleReveal(
  frame: number,
  fps: number,
  startSec: number,
  durationSec = 0.4,
  fromScale = 0.86,
  isGreenScreen = false,
): CSSProperties {
  const p = frameRangeProgress(
    frame,
    fps,
    startSec,
    startSec + durationSec,
    Easing.out(Easing.back(1.25)),
  );
  const scale = interpolate(p, [0, 1], [fromScale, 1]);
  return {
    opacity: greenSafeOpacity(clamp(p, 0, 1), isGreenScreen),
    transform: `scale(${scale.toFixed(4)})`,
  };
}

export function motionSpringEntrance(
  frame: number,
  fps: number,
  delaySec: number,
  fromY = 24,
  isGreenScreen = false,
): CSSProperties {
  const s = springAt(frame, fps, delaySec, {
    damping: 14,
    stiffness: 165,
    mass: 0.85,
  });
  const y = (1 - s) * fromY;
  const scale = 0.92 + s * 0.08;
  return {
    opacity: greenSafeOpacity(clamp(s, 0, 1), isGreenScreen),
    transform: `translate3d(0, ${y.toFixed(2)}px, 0) scale(${scale.toFixed(4)})`,
  };
}

export function motionMaskedReveal(
  frame: number,
  fps: number,
  startSec: number,
  durationSec = 0.45,
  direction: 'up' | 'down' | 'left' | 'right' = 'up',
): CSSProperties {
  const p = frameRangeProgress(
    frame,
    fps,
    startSec,
    startSec + durationSec,
    Easing.out(Easing.cubic),
  );
  const rem = Math.max(0, (1 - p) * 100);
  const clipPath =
    direction === 'up'
      ? `inset(${rem.toFixed(1)}% 0 0 0)`
      : direction === 'down'
        ? `inset(0 0 ${rem.toFixed(1)}% 0)`
        : direction === 'left'
          ? `inset(0 0 0 ${rem.toFixed(1)}%)`
          : `inset(0 ${rem.toFixed(1)}% 0 0)`;
  return { clipPath };
}

export function motionStaggerDelay(
  index: number,
  stepSec = 0.12,
  baseDelaySec = 0,
): number {
  return Number((baseDelaySec + index * stepSec).toFixed(3));
}

export function motionTextReveal(
  text: string,
  frame: number,
  fps: number,
  startSec: number,
  durationSec: number,
): string {
  return typedSliceAtFrame(text, frame, fps, startSec, startSec + durationSec);
}

/**
 * Exit transitions (Fade / Slide / Scale-Down / Blur Dissolve).
 */
export function motionExitTransition(
  frame: number,
  fps: number,
  startSec: number,
  durationSec = 0.4,
  options: {
    variant?: 'fade' | 'slide-up' | 'slide-left' | 'scale-down' | 'dissolve';
    isGreenScreen?: boolean;
  } = {},
): CSSProperties {
  const { variant = 'fade', isGreenScreen = false } = options;
  const p = frameRangeProgress(
    frame,
    fps,
    startSec,
    startSec + durationSec,
    Easing.in(Easing.cubic),
  );
  if (p <= 0) return {};

  const opacity = greenSafeOpacity(1 - p, isGreenScreen);
  if (variant === 'slide-up') {
    return {
      opacity,
      transform: `translate3d(0, ${(-28 * p).toFixed(2)}px, 0)`,
    };
  }
  if (variant === 'slide-left') {
    return {
      opacity,
      transform: `translate3d(${(-42 * p).toFixed(2)}px, 0, 0)`,
    };
  }
  if (variant === 'scale-down') {
    return {
      opacity,
      transform: `scale(${(1 - 0.12 * p).toFixed(4)})`,
    };
  }
  if (variant === 'dissolve') {
    return {
      opacity,
      transform: `scale(${(1 - 0.04 * p).toFixed(4)})`,
      filter: isGreenScreen ? undefined : `blur(${(6 * p).toFixed(2)}px)`,
    };
  }
  return { opacity };
}

/**
 * Smooth entrance/exit envelope at scene boundaries.
 */
export function motionSceneTransition(
  frame: number,
  fps: number,
  durationInFrames: number,
  isGreenScreen = false,
): CSSProperties {
  const enterFrames = Math.max(1, Math.round(0.28 * fps));
  const exitFrames = Math.max(1, Math.round(0.32 * fps));
  const enter = interpolate(frame, [0, enterFrames], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.cubic),
  });
  const exit = interpolate(
    frame,
    [durationInFrames - exitFrames, durationInFrames - 1],
    [1, 0],
    {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
      easing: Easing.in(Easing.cubic),
    },
  );
  const env = Math.min(enter, exit);
  return {
    opacity: greenSafeOpacity(env, isGreenScreen),
    transform: `scale(${(0.985 + env * 0.015).toFixed(4)})`,
  };
}
