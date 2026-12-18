import { Easing, interpolate, spring } from 'remotion';

/**
 * Deterministic frame-based animation helpers built on top of Remotion's
 * `interpolate()` and `spring()`.
 */

export function clamp(value: number, min = 0, max = 1): number {
  return Math.min(max, Math.max(min, value));
}

/**
 * Prevents partial alpha blending of foreground cards/text against #00FF00
 * during fade-ins in green-screen mode, while preserving smooth fades in all
 * other background modes.
 */
export function greenSafeOpacity(
  opacity: number,
  isGreenScreen: boolean,
): number {
  if (!isGreenScreen) return opacity;
  return opacity > 0.05 ? 1 : 0;
}

export function frameRangeProgress(
  frame: number,
  fps: number,
  startSec: number,
  endSec: number,
  easing?: (input: number) => number,
): number {
  const startFrame = startSec * fps;
  const endFrame = Math.max(startFrame + 0.0001, endSec * fps);
  return interpolate(frame, [startFrame, endFrame], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing,
  });
}

export function easeOutProgress(
  frame: number,
  fps: number,
  startSec: number,
  endSec: number,
): number {
  return frameRangeProgress(
    frame,
    fps,
    startSec,
    endSec,
    Easing.out(Easing.cubic),
  );
}

export function springAt(
  frame: number,
  fps: number,
  delaySec: number,
  config: { damping?: number; stiffness?: number; mass?: number } = {
    damping: 14,
    stiffness: 160,
    mass: 0.85,
  },
): number {
  const delayFrames = Math.round(delaySec * fps);
  if (frame < delayFrames) return 0;
  return spring({
    frame: frame - delayFrames,
    fps,
    config,
  });
}

/**
 * Deterministic typing helper based on frame & fps.
 */
export function typedSliceAtFrame(
  text: string,
  frame: number,
  fps: number,
  startSec: number,
  endSec: number,
): string {
  const p = frameRangeProgress(frame, fps, startSec, endSec);
  const count = Math.floor(p * text.length + 0.0001);
  return text.slice(0, clamp(count, 0, text.length));
}

/**
 * Deterministic blink cursor: toggles cleanly at ~2.2Hz from frame / fps.
 */
export function cursorVisibleAtFrame(
  frame: number,
  fps: number,
  active: boolean,
): boolean {
  if (!active) return false;
  const seconds = frame / fps;
  return Math.floor(seconds * 2.2) % 2 === 0;
}

/**
 * Deterministic character scramble for illustrative hashing animations.
 */
const HASH_ALPHABET =
  'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789./$';

export function deterministicScramble(
  target: string,
  progress: number,
  seed = 7,
): string {
  const p = clamp(progress);
  const settledCount = Math.floor(p * target.length);
  const stepBucket = Math.floor(p * 36);

  return target
    .split('')
    .map((char, idx) => {
      if (idx < settledCount) return char;
      if (char === '$' || char === '.') return char;
      const hashIndex =
        (idx * 17 + stepBucket * 13 + seed * 31) % HASH_ALPHABET.length;
      return HASH_ALPHABET[hashIndex];
    })
    .join('');
}
