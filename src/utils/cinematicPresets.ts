import type { CSSProperties } from 'react';
import { Easing, interpolate } from 'remotion';

export type ColorGradePresetId =
  | 'natural'
  | 'warm-cinematic'
  | 'emotional'
  | 'soft-vintage'
  | 'moody'
  | 'bw'
  | 'golden-hour';

export type CameraMotionPresetId =
  | 'static'
  | 'slow-push-in'
  | 'slow-pull-out'
  | 'smooth-pan'
  | 'emotional-closeup'
  | 'subtle-handheld'
  | 'reframe-focus';

export type CinematicTransitionId =
  | 'none'
  | 'cross-dissolve'
  | 'fade-black'
  | 'fade-from-black'
  | 'soft-blur'
  | 'gentle-film';

export type StorytellingTypographyId =
  | 'minimal-cinematic'
  | 'shayari'
  | 'word-reveal'
  | 'keyword-highlight'
  | 'typewriter'
  | 'soft-fade'
  | 'handwritten'
  | 'editorial-serif';

export interface ColorGradeValues {
  brightness: number; // 0.8..1.2 (1 neutral)
  contrast: number; // 0.8..1.35 (1 neutral)
  saturation: number; // 0..1.4 (1 neutral)
  sepia: number; // 0..0.5
  hueRotate: number; // -20..20 deg
  vignette: number; // 0..0.75
  grain: number; // 0..0.25
  fade: number; // 0..0.2
}

export const COLOR_GRADE_PRESETS: Record<
  ColorGradePresetId,
  { label: string; values: ColorGradeValues }
> = {
  natural: {
    label: 'Natural',
    values: {
      brightness: 1.0,
      contrast: 1.02,
      saturation: 1.0,
      sepia: 0,
      hueRotate: 0,
      vignette: 0.12,
      grain: 0.02,
      fade: 0,
    },
  },
  'warm-cinematic': {
    label: 'Warm Cinematic',
    values: {
      brightness: 1.02,
      contrast: 1.1,
      saturation: 0.96,
      sepia: 0.14,
      hueRotate: -4,
      vignette: 0.28,
      grain: 0.05,
      fade: 0.04,
    },
  },
  emotional: {
    label: 'Emotional Storytelling',
    values: {
      brightness: 0.98,
      contrast: 1.08,
      saturation: 0.84,
      sepia: 0.08,
      hueRotate: -3,
      vignette: 0.34,
      grain: 0.06,
      fade: 0.06,
    },
  },
  'soft-vintage': {
    label: 'Soft Vintage',
    values: {
      brightness: 1.03,
      contrast: 0.94,
      saturation: 0.78,
      sepia: 0.22,
      hueRotate: -6,
      vignette: 0.26,
      grain: 0.08,
      fade: 0.1,
    },
  },
  moody: {
    label: 'Moody Cinematic',
    values: {
      brightness: 0.94,
      contrast: 1.18,
      saturation: 0.72,
      sepia: 0.05,
      hueRotate: 6,
      vignette: 0.42,
      grain: 0.07,
      fade: 0.05,
    },
  },
  bw: {
    label: 'Black & White',
    values: {
      brightness: 1.0,
      contrast: 1.16,
      saturation: 0,
      sepia: 0.04,
      hueRotate: 0,
      vignette: 0.32,
      grain: 0.08,
      fade: 0.04,
    },
  },
  'golden-hour': {
    label: 'Golden Hour',
    values: {
      brightness: 1.04,
      contrast: 1.08,
      saturation: 1.12,
      sepia: 0.18,
      hueRotate: -7,
      vignette: 0.24,
      grain: 0.04,
      fade: 0.03,
    },
  },
};

export function buildColorGradeFilter(
  presetId: ColorGradePresetId,
  intensity = 1,
): { filter: string; values: ColorGradeValues } {
  const base = COLOR_GRADE_PRESETS.natural.values;
  const target = COLOR_GRADE_PRESETS[presetId]?.values ?? base;
  const k = Math.max(0, Math.min(1, intensity));
  const lerp = (a: number, b: number) => a + (b - a) * k;

  const v: ColorGradeValues = {
    brightness: lerp(base.brightness, target.brightness),
    contrast: lerp(base.contrast, target.contrast),
    saturation: lerp(base.saturation, target.saturation),
    sepia: lerp(base.sepia, target.sepia),
    hueRotate: lerp(base.hueRotate, target.hueRotate),
    vignette: lerp(base.vignette, target.vignette),
    grain: lerp(base.grain, target.grain),
    fade: lerp(base.fade, target.fade),
  };

  const filter = [
    `brightness(${v.brightness.toFixed(3)})`,
    `contrast(${v.contrast.toFixed(3)})`,
    `saturate(${v.saturation.toFixed(3)})`,
    v.sepia > 0.002 ? `sepia(${v.sepia.toFixed(3)})` : '',
    Math.abs(v.hueRotate) > 0.1 ? `hue-rotate(${v.hueRotate.toFixed(1)}deg)` : '',
  ]
    .filter(Boolean)
    .join(' ');

  return { filter, values: v };
}

/**
 * Deterministic frame-based camera motion transform.
 * Intentionally gentle (max ~1.12x) so 720p source footage remains crisp.
 */
export function computeCameraMotionTransform(
  preset: CameraMotionPresetId,
  frame: number,
  durationInFrames: number,
  fps: number,
): CSSProperties {
  const safeDur = Math.max(1, durationInFrames - 1);
  const progress = Math.max(0, Math.min(1, frame / safeDur));
  const t = frame / Math.max(1, fps);

  if (preset === 'static') {
    return { transform: 'scale(1)' };
  }

  if (preset === 'slow-push-in') {
    const scale = interpolate(progress, [0, 1], [1.0, 1.1], {
      easing: Easing.inOut(Easing.sin),
    });
    const ty = interpolate(progress, [0, 1], [0, -1.8]);
    return {
      transform: `scale(${scale.toFixed(4)}) translate3d(0, ${ty.toFixed(2)}%, 0)`,
      transformOrigin: '50% 56%',
    };
  }

  if (preset === 'slow-pull-out') {
    const scale = interpolate(progress, [0, 1], [1.1, 1.0], {
      easing: Easing.inOut(Easing.sin),
    });
    return {
      transform: `scale(${scale.toFixed(4)})`,
      transformOrigin: '50% 52%',
    };
  }

  if (preset === 'smooth-pan') {
    const tx = interpolate(progress, [0, 1], [-1.8, 1.8], {
      easing: Easing.inOut(Easing.sin),
    });
    return {
      transform: `scale(1.06) translate3d(${tx.toFixed(2)}%, 0, 0)`,
      transformOrigin: '50% 50%',
    };
  }

  if (preset === 'emotional-closeup') {
    // Gentle swell across the emotional arc, peaking mid-to-late storytelling
    const swell = Math.sin(progress * Math.PI);
    const scale = 1.01 + swell * 0.1;
    const ty = -swell * 2.2;
    return {
      transform: `scale(${scale.toFixed(4)}) translate3d(0, ${ty.toFixed(2)}%, 0)`,
      transformOrigin: '50% 58%',
    };
  }

  if (preset === 'subtle-handheld') {
    const dx = Math.sin(t * 0.9) * 0.45 + Math.cos(t * 1.7) * 0.25;
    const dy = Math.cos(t * 0.7) * 0.35 + Math.sin(t * 1.3) * 0.2;
    const rot = Math.sin(t * 0.5) * 0.22;
    return {
      transform: `scale(1.04) translate3d(${dx.toFixed(3)}%, ${dy.toFixed(3)}%, 0) rotate(${rot.toFixed(3)}deg)`,
      transformOrigin: '50% 50%',
    };
  }

  // reframe-focus: gently lifts framing slightly to balance sky negative space
  const scale = interpolate(progress, [0, 1], [1.06, 1.12], {
    easing: Easing.inOut(Easing.cubic),
  });
  return {
    transform: `scale(${scale.toFixed(4)}) translate3d(0, -3.5%, 0)`,
    transformOrigin: '50% 62%',
  };
}

export function getTypographyStyle(
  preset: StorytellingTypographyId,
): CSSProperties {
  switch (preset) {
    case 'shayari':
      return {
        fontFamily: 'Georgia, "Times New Roman", serif',
        fontStyle: 'italic',
        letterSpacing: '0.01em',
        lineHeight: 1.45,
      };
    case 'editorial-serif':
      return {
        fontFamily: 'Georgia, "Playfair Display", serif',
        fontWeight: 600,
        letterSpacing: '0.02em',
        lineHeight: 1.3,
      };
    case 'handwritten':
      return {
        fontFamily: '"Bradley Hand", "Segoe Script", cursive',
        letterSpacing: '0.02em',
        lineHeight: 1.35,
      };
    case 'typewriter':
      return {
        fontFamily: 'var(--font-mono)',
        letterSpacing: '0.03em',
        lineHeight: 1.4,
      };
    default:
      return {
        fontFamily: 'var(--font-sans)',
        fontWeight: 600,
        letterSpacing: '-0.01em',
        lineHeight: 1.32,
      };
  }
}
