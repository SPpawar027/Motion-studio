import type { CSSProperties } from 'react';
import { Video } from '@remotion/media';
import {
  AbsoluteFill,
  interpolate,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import {
  buildColorGradeFilter,
  computeCameraMotionTransform,
  getTypographyStyle,
  type CameraMotionPresetId,
  type ColorGradePresetId,
  type StorytellingTypographyId,
} from '../../utils/cinematicPresets';

export interface StorytellingOverlayCue {
  id: string;
  startSec: number;
  endSec: number;
  text: string;
  subtext?: string;
  position?: 'top-space' | 'lower-third' | 'center';
}

export interface BRollOverlayCue {
  id: string;
  src: string;
  kind: 'image' | 'video';
  startSec: number;
  durationSec: number;
  opacity?: number;
}

export interface CinematicStageProps {
  src: string;
  colorPreset?: ColorGradePresetId;
  colorIntensity?: number;
  compareOriginal?: boolean;
  cameraMotion?: CameraMotionPresetId;
  typographyStyle?: StorytellingTypographyId;
  fadeInSec?: number;
  fadeOutSec?: number;
  overlayCues?: StorytellingOverlayCue[];
  bRollCues?: BRollOverlayCue[];
  creatorHandle?: string;
  muteOriginalAudio?: boolean;
  originalVolume?: number;
  trimStartSec?: number;
  playbackRate?: number;
}

export function CinematicStage({
  src,
  colorPreset = 'emotional',
  colorIntensity = 0.85,
  compareOriginal = false,
  cameraMotion = 'emotional-closeup',
  typographyStyle = 'minimal-cinematic',
  fadeInSec = 0.6,
  fadeOutSec = 0.9,
  overlayCues = [],
  bRollCues = [],
  creatorHandle,
  muteOriginalAudio = false,
  originalVolume = 0.92,
  trimStartSec = 0,
  playbackRate = 1,
}: CinematicStageProps) {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const t = frame / fps;

  const grade = compareOriginal
    ? {
        filter: 'none',
        values: {
          brightness: 1,
          contrast: 1,
          saturation: 1,
          sepia: 0,
          hueRotate: 0,
          vignette: 0,
          grain: 0,
          fade: 0,
        },
      }
    : buildColorGradeFilter(colorPreset, colorIntensity);

  const cameraStyle = compareOriginal
    ? { transform: 'scale(1)' }
    : computeCameraMotionTransform(cameraMotion, frame, durationInFrames, fps);

  // Subtle fade from black at start and fade to black at end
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
  const blackFadeAlpha = Math.max(fadeInAlpha, fadeOutAlpha);

  const activeCue = overlayCues.find((c) => t >= c.startSec && t <= c.endSec);
  const typoStyle = getTypographyStyle(typographyStyle);

  // Deterministic subtle film grain shift
  const grainOffsetX = (frame * 37) % 100;
  const grainOffsetY = (frame * 53) % 100;

  return (
    <AbsoluteFill style={{ backgroundColor: '#050507', overflow: 'hidden' }}>
      {/* Main Speaker Footage with Camera Motion + Color Grading */}
      <AbsoluteFill
        style={{
          ...cameraStyle,
          filter: grade.filter,
          willChange: 'transform',
        }}
      >
        <Video
          src={src}
          trimBefore={Math.max(0, Math.round(trimStartSec * fps))}
          playbackRate={playbackRate}
          muted={muteOriginalAudio}
          volume={originalVolume}
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
          }}
        />
      </AbsoluteFill>

      {/* Optional B-Roll Overlay Layer (smooth dissolve + gentle Ken Burns zoom) */}
      {bRollCues.map((b) => {
        if (t < b.startSec || t > b.startSec + b.durationSec) return null;
        const localT = t - b.startSec;
        const fadeDur = Math.min(0.45, b.durationSec / 4);
        const opacity =
          Math.min(
            1,
            localT / Math.max(0.05, fadeDur),
            (b.durationSec - localT) / Math.max(0.05, fadeDur),
          ) * (b.opacity ?? 0.92);
        const scale = 1.0 + (localT / Math.max(0.1, b.durationSec)) * 0.06;

        return (
          <AbsoluteFill
            key={b.id}
            style={{
              opacity,
              transform: `scale(${scale.toFixed(4)})`,
              filter: grade.filter,
            }}
          >
            {b.kind === 'image' ? (
              <img
                src={b.src}
                alt=""
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              />
            ) : (
              <Video
                src={b.src}
                muted
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              />
            )}
          </AbsoluteFill>
        );
      })}

      {/* Soft Lifted Blacks (Fade) */}
      {!compareOriginal && grade.values.fade > 0.005 && (
        <AbsoluteFill
          style={{
            backgroundColor: '#16141a',
            opacity: grade.values.fade,
            pointerEvents: 'none',
          }}
        />
      )}

      {/* Subtle Vignette */}
      {!compareOriginal && grade.values.vignette > 0.01 && (
        <AbsoluteFill
          style={{
            background: `radial-gradient(ellipse at center, rgba(0,0,0,0) 46%, rgba(0,0,0,${grade.values.vignette.toFixed(3)}) 100%)`,
            pointerEvents: 'none',
          }}
        />
      )}

      {/* Subtle Deterministic Film Grain */}
      {!compareOriginal && grade.values.grain > 0.005 && (
        <AbsoluteFill
          style={{
            opacity: grade.values.grain,
            backgroundImage:
              'radial-gradient(rgba(255,255,255,0.65) 0.6px, transparent 0.6px)',
            backgroundSize: '4px 4px',
            backgroundPosition: `${grainOffsetX}px ${grainOffsetY}px`,
            pointerEvents: 'none',
          }}
        />
      )}

      {/* Top gradient scrim only for negative-space legibility over sky */}
      {activeCue && (activeCue.position ?? 'top-space') === 'top-space' && (
        <div
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            height: '32%',
            background:
              'linear-gradient(180deg, rgba(8,8,12,0.52) 0%, rgba(8,8,12,0.22) 55%, rgba(8,8,12,0) 100%)',
            pointerEvents: 'none',
          }}
        />
      )}

      {/* Storytelling Typography Overlay (Negative Space Safe — Never Covers Face) */}
      {activeCue && (() => {
        const local = t - activeCue.startSec;
        const dur = Math.max(0.2, activeCue.endSec - activeCue.startSec);
        const fadeEdge = Math.min(0.45, dur / 4);
        const alpha = Math.min(
          1,
          local / Math.max(0.05, fadeEdge),
          (dur - local) / Math.max(0.05, fadeEdge),
        );
        const yLift = interpolate(alpha, [0, 1], [12, 0]);
        const pos = activeCue.position ?? 'top-space';
        const posStyle: CSSProperties =
          pos === 'top-space'
            ? { top: '12%', left: 64, right: 64 }
            : pos === 'center'
              ? { top: '44%', left: 64, right: 64 }
              : { bottom: '18%', left: 64, right: 64 };

        return (
          <div
            style={{
              position: 'absolute',
              ...posStyle,
              textAlign: 'center',
              opacity: alpha,
              transform: `translate3d(0, ${yLift.toFixed(1)}px, 0)`,
              pointerEvents: 'none',
            }}
          >
            <div
              style={{
                ...typoStyle,
                fontSize: pos === 'top-space' ? 54 : 44,
                color: '#FFFFFF',
                textShadow: '0 4px 20px rgba(0,0,0,0.48)',
              }}
            >
              {activeCue.text}
            </div>
            {activeCue.subtext && (
              <div
                style={{
                  marginTop: 14,
                  fontSize: 28,
                  fontWeight: 500,
                  letterSpacing: '0.08em',
                  textTransform: 'uppercase',
                  color: 'rgba(255,255,255,0.82)',
                  textShadow: '0 2px 12px rgba(0,0,0,0.48)',
                }}
              >
                {activeCue.subtext}
              </div>
            )}
          </div>
        );
      })()}

      {/* Minimal Creator Handle Watermark (when provided) */}
      {creatorHandle && (
        <div
          style={{
            position: 'absolute',
            bottom: 84,
            left: 56,
            fontSize: 26,
            fontWeight: 500,
            letterSpacing: '0.04em',
            color: 'rgba(255,255,255,0.68)',
            textShadow: '0 2px 10px rgba(0,0,0,0.55)',
            pointerEvents: 'none',
          }}
        >
          {creatorHandle}
        </div>
      )}

      {/* Before / After Compare Indicator */}
      {compareOriginal && (
        <div
          style={{
            position: 'absolute',
            top: 64,
            right: 48,
            padding: '10px 18px',
            borderRadius: 999,
            background: 'rgba(0,0,0,0.65)',
            color: '#FFFFFF',
            fontSize: 22,
            fontWeight: 600,
            letterSpacing: '0.06em',
          }}
        >
          ORIGINAL
        </div>
      )}

      {/* Fade In / Fade Out Overlay */}
      {blackFadeAlpha > 0.004 && (
        <AbsoluteFill
          style={{
            backgroundColor: '#000000',
            opacity: blackFadeAlpha,
            pointerEvents: 'none',
          }}
        />
      )}
    </AbsoluteFill>
  );
}
