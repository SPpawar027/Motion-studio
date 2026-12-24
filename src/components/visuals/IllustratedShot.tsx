import {
  AbsoluteFill,
  Easing,
  interpolate,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';

export type IllustratedCameraMove =
  | 'push-in'
  | 'pull-out'
  | 'pan-left'
  | 'pan-right'
  | 'drift-up'
  | 'emotional-hold';

export type AtmosphereEffect = 'none' | 'dust-motes' | 'steam' | 'warm-glow';

export interface IllustratedShotProps {
  src: string;
  cameraMove?: IllustratedCameraMove;
  zoomStart?: number;
  zoomEnd?: number;
  origin?: string;
  atmosphere?: AtmosphereEffect;
  vignette?: number;
  fadeInSec?: number;
  fadeOutSec?: number;
  colorFilter?: string;
}

const DUST_PARTICLES = Array.from({ length: 18 }, (_, i) => ({
  id: i,
  x: ((i * 37 + 13) % 92) + 4,
  y: ((i * 53 + 21) % 88) + 6,
  size: 2.5 + (i % 4) * 1.4,
  speedX: (i % 2 === 0 ? 1 : -1) * (0.25 + (i % 5) * 0.12),
  speedY: -0.35 - (i % 4) * 0.18,
  baseOpacity: 0.14 + (i % 3) * 0.1,
}));

const STEAM_WISPS = [
  { id: 0, x: 46, y: 66, w: 68, phase: 0 },
  { id: 1, x: 52, y: 64, w: 54, phase: 1.8 },
  { id: 2, x: 49, y: 68, w: 76, phase: 3.4 },
];

export function IllustratedShot({
  src,
  cameraMove = 'push-in',
  zoomStart = 1.0,
  zoomEnd = 1.12,
  origin = '50% 48%',
  atmosphere = 'dust-motes',
  vignette = 0.34,
  fadeInSec = 0.6,
  fadeOutSec = 0.6,
  colorFilter = 'contrast(1.04) saturate(0.98)',
}: IllustratedShotProps) {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const safeDur = Math.max(1, durationInFrames - 1);
  const progress = Math.max(0, Math.min(1, frame / safeDur));
  const t = frame / Math.max(1, fps);

  let scale: number;
  let tx = 0;
  let ty = 0;

  if (cameraMove === 'push-in') {
    scale = interpolate(progress, [0, 1], [zoomStart, zoomEnd], {
      easing: Easing.inOut(Easing.sin),
    });
    ty = interpolate(progress, [0, 1], [0, -1.6]);
  } else if (cameraMove === 'pull-out') {
    scale = interpolate(progress, [0, 1], [zoomEnd, zoomStart], {
      easing: Easing.inOut(Easing.sin),
    });
    ty = interpolate(progress, [0, 1], [-1.2, 0.4]);
  } else if (cameraMove === 'pan-left') {
    scale = Math.max(1.08, zoomEnd);
    tx = interpolate(progress, [0, 1], [2.6, -2.6], {
      easing: Easing.inOut(Easing.sin),
    });
  } else if (cameraMove === 'pan-right') {
    scale = Math.max(1.08, zoomEnd);
    tx = interpolate(progress, [0, 1], [-2.6, 2.6], {
      easing: Easing.inOut(Easing.sin),
    });
  } else if (cameraMove === 'drift-up') {
    scale = interpolate(progress, [0, 1], [1.06, 1.12], {
      easing: Easing.inOut(Easing.sin),
    });
    ty = interpolate(progress, [0, 1], [2.4, -2.4], {
      easing: Easing.inOut(Easing.sin),
    });
  } else {
    // emotional-hold: subtle breathing swell
    const breath = Math.sin(progress * Math.PI);
    scale = zoomStart + breath * (zoomEnd - zoomStart) * 0.65;
    ty = -breath * 0.9;
  }

  const fadeInAlpha =
    fadeInSec > 0
      ? interpolate(frame, [0, Math.round(fadeInSec * fps)], [1, 0], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        })
      : 0;
  const fadeOutAlpha =
    fadeOutSec > 0
      ? interpolate(
          frame,
          [durationInFrames - Math.round(fadeOutSec * fps), durationInFrames - 1],
          [0, 1],
          { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' },
        )
      : 0;
  const blackAlpha = Math.max(fadeInAlpha, fadeOutAlpha);

  // Subtle living warm lamp breath
  const glowPulse = 0.06 + 0.03 * Math.sin(t * 1.4);

  return (
    <AbsoluteFill style={{ backgroundColor: '#0A090D', overflow: 'hidden' }}>
      {/* Main Illustrated Artwork Layer with Short-Film Camera Motion */}
      <AbsoluteFill
        style={{
          transform: `scale(${scale.toFixed(4)}) translate3d(${tx.toFixed(2)}%, ${ty.toFixed(2)}%, 0)`,
          transformOrigin: origin,
          filter: colorFilter,
        }}
      >
        <img
          src={src}
          alt=""
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
          }}
        />
      </AbsoluteFill>

      {/* Subtle Warm Tungsten Breathing Light */}
      {atmosphere === 'warm-glow' && (
        <AbsoluteFill
          style={{
            background: `radial-gradient(circle at 50% 42%, rgba(255, 198, 128, ${glowPulse.toFixed(3)}) 0%, rgba(255, 198, 128, 0) 62%)`,
            pointerEvents: 'none',
            mixBlendMode: 'screen',
          }}
        />
      )}

      {/* Gentle Rising Steam Wisps (for hot meal / chai scenes) */}
      {atmosphere === 'steam' && (
        <AbsoluteFill style={{ pointerEvents: 'none', overflow: 'hidden' }}>
          {STEAM_WISPS.map((wisp) => {
            const cycle = (t * 0.24 + wisp.phase) % 1;
            const yShift = -cycle * 22;
            const xSway = Math.sin(cycle * Math.PI * 2 + wisp.phase) * 2.2;
            const op = Math.sin(cycle * Math.PI) * 0.22;
            return (
              <div
                key={wisp.id}
                style={{
                  position: 'absolute',
                  left: `${wisp.x + xSway}%`,
                  top: `${wisp.y + yShift}%`,
                  width: wisp.w,
                  height: wisp.w * 2.1,
                  borderRadius: '50%',
                  background:
                    'radial-gradient(ellipse at center, rgba(255,248,236,0.55) 0%, rgba(255,248,236,0) 70%)',
                  filter: 'blur(12px)',
                  opacity: op,
                  transform: 'translate(-50%, -50%)',
                }}
              />
            );
          })}
        </AbsoluteFill>
      )}

      {/* Floating Warm Dust Motes (subtle ambient depth) */}
      {(atmosphere === 'dust-motes' || atmosphere === 'steam') && (
        <AbsoluteFill style={{ pointerEvents: 'none', overflow: 'hidden' }}>
          {DUST_PARTICLES.map((p) => {
            const dx = Math.sin(t * p.speedX + p.id) * 1.8;
            const dy = ((t * p.speedY * 4) % 14) - 2;
            const shimmer =
              p.baseOpacity * (0.65 + 0.35 * Math.sin(t * 1.8 + p.id * 1.3));
            return (
              <div
                key={p.id}
                style={{
                  position: 'absolute',
                  left: `${p.x + dx}%`,
                  top: `${p.y + dy}%`,
                  width: p.size,
                  height: p.size,
                  borderRadius: '50%',
                  backgroundColor: '#FFE8C2',
                  opacity: shimmer,
                  filter: 'blur(0.6px)',
                }}
              />
            );
          })}
        </AbsoluteFill>
      )}

      {/* Subtle Short-Film Vignette */}
      {vignette > 0.01 && (
        <AbsoluteFill
          style={{
            background: `radial-gradient(ellipse at center, rgba(0,0,0,0) 44%, rgba(0,0,0,${vignette.toFixed(3)}) 100%)`,
            pointerEvents: 'none',
          }}
        />
      )}

      {/* Smooth Cinematic Fade In / Fade Out */}
      {blackAlpha > 0.004 && (
        <AbsoluteFill
          style={{
            backgroundColor: '#000000',
            opacity: blackAlpha,
            pointerEvents: 'none',
          }}
        />
      )}
    </AbsoluteFill>
  );
}
