import {
  AbsoluteFill,
  Easing,
  interpolate,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import type { SceneRenderProps } from '../../../types/video';
import { greenSafeOpacity } from '../../../utils/animation';
import {
  getTypographyStyle,
  type StorytellingTypographyId,
} from '../../../utils/cinematicPresets';

function resolveAccent(key: string): string {
  switch (key) {
    case 'purple':
      return '#A78BFA';
    case 'white':
      return '#FFFFFF';
    case 'rose':
      return '#FDA4AF';
    default:
      return '#E5C07B';
  }
}

function useFadeInOut(fadeInSec = 0.55, fadeOutSec = 0.55) {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const fi = Math.max(1, Math.round(fadeInSec * fps));
  const fo = Math.max(1, Math.round(fadeOutSec * fps));
  const inP = interpolate(frame, [0, fi], [0, 1], {
    easing: Easing.out(Easing.cubic),
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const outP = interpolate(
    frame,
    [durationInFrames - fo, durationInFrames - 1],
    [1, 0],
    {
      easing: Easing.in(Easing.cubic),
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    },
  );
  return Math.min(inP, outP);
}

export function OpeningTitleOverlay({ theme, options }: SceneRenderProps) {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const alpha = useFadeInOut(0.6, 0.6);
  const safeAlpha = greenSafeOpacity(alpha, theme.isGreenScreen);
  const typo = getTypographyStyle(
    (options.typographyStyle as StorytellingTypographyId) ?? 'editorial-serif',
  );
  const accent = resolveAccent(String(options.accentColor ?? 'gold'));
  const lineW = interpolate(frame, [0, Math.round(0.9 * fps)], [0, 220], {
    easing: Easing.out(Easing.cubic),
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const yShift = interpolate(alpha, [0, 1], [18, 0]);
  const textColor = theme.isLightBackground ? '#111111' : '#FFFFFF';
  const subColor = theme.isLightBackground
    ? 'rgba(17,17,17,0.72)'
    : 'rgba(255,255,255,0.84)';

  return (
    <AbsoluteFill
      style={{
        alignItems: 'center',
        justifyContent: 'flex-start',
        paddingTop: '20%',
        paddingLeft: 72,
        paddingRight: 72,
        textAlign: 'center',
      }}
    >
      <div
        style={{
          opacity: safeAlpha,
          transform: `translate3d(0, ${yShift.toFixed(1)}px, 0)`,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 18,
        }}
      >
        <div
          style={{
            width: lineW,
            height: 2,
            backgroundColor: accent,
            borderRadius: 2,
          }}
        />
        <div
          style={{
            ...typo,
            fontSize: 78,
            color: textColor,
            textShadow: theme.isGreenScreen
              ? 'none'
              : '0 6px 24px rgba(0,0,0,0.45)',
          }}
        >
          Akele Khana
        </div>
        <div
          style={{
            fontSize: 30,
            fontWeight: 500,
            letterSpacing: '0.12em',
            textTransform: 'uppercase',
            color: subColor,
          }}
        >
          International Men&apos;s Day Special
        </div>
      </div>
    </AbsoluteFill>
  );
}

export function EmotionalQuoteOverlay({ theme, options }: SceneRenderProps) {
  const alpha = useFadeInOut(0.6, 0.6);
  const safeAlpha = greenSafeOpacity(alpha, theme.isGreenScreen);
  const typo = getTypographyStyle(
    (options.typographyStyle as StorytellingTypographyId) ?? 'shayari',
  );
  const accent = resolveAccent(String(options.accentColor ?? 'gold'));
  const yShift = interpolate(alpha, [0, 1], [14, 0]);
  const textColor = theme.isLightBackground ? '#111111' : '#FFFFFF';

  return (
    <AbsoluteFill
      style={{
        alignItems: 'center',
        justifyContent: 'center',
        paddingLeft: 84,
        paddingRight: 84,
        textAlign: 'center',
      }}
    >
      <div
        style={{
          opacity: safeAlpha,
          transform: `translate3d(0, ${yShift.toFixed(1)}px, 0)`,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 20,
        }}
      >
        <div
          style={{
            width: 48,
            height: 3,
            backgroundColor: accent,
            borderRadius: 2,
          }}
        />
        <div
          style={{
            ...typo,
            fontSize: 54,
            color: textColor,
            maxWidth: 860,
            textShadow: theme.isGreenScreen
              ? 'none'
              : '0 6px 20px rgba(0,0,0,0.45)',
          }}
        >
          &ldquo;Insert your verified narration or shayari line here.&rdquo;
        </div>
      </div>
    </AbsoluteFill>
  );
}

export function CreatorLowerThirdOverlay({ theme, options }: SceneRenderProps) {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const alpha = useFadeInOut(0.4, 0.4);
  const safeAlpha = greenSafeOpacity(alpha, theme.isGreenScreen);
  const accent = resolveAccent(String(options.accentColor ?? 'gold'));
  const xShift = interpolate(frame, [0, Math.round(0.55 * fps)], [-28, 0], {
    easing: Easing.out(Easing.cubic),
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const bg = theme.isGreenScreen
    ? '#111114'
    : theme.isLightBackground
      ? 'rgba(255,255,255,0.92)'
      : 'rgba(14,14,18,0.88)';
  const textColor = theme.isGreenScreen
    ? '#FFFFFF'
    : theme.isLightBackground
      ? '#111111'
      : '#FFFFFF';

  return (
    <AbsoluteFill
      style={{
        alignItems: 'flex-start',
        justifyContent: 'flex-end',
        paddingBottom: 240,
        paddingLeft: 64,
      }}
    >
      <div
        style={{
          opacity: safeAlpha,
          transform: `translate3d(${xShift.toFixed(1)}px, 0, 0)`,
          display: 'inline-flex',
          alignItems: 'center',
          gap: 16,
          padding: '16px 28px',
          borderRadius: 16,
          backgroundColor: bg,
          borderLeft: `5px solid ${accent}`,
        }}
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          <span
            style={{
              fontSize: 34,
              fontWeight: 700,
              color: textColor,
              letterSpacing: '0.01em',
            }}
          >
            @_aksnama_
          </span>
          <span
            style={{
              fontSize: 22,
              fontWeight: 500,
              color: theme.isGreenScreen
                ? '#D4D4D8'
                : theme.isLightBackground
                  ? '#52525B'
                  : '#A1A1AA',
            }}
          >
            Original Storytelling
          </span>
        </div>
      </div>
    </AbsoluteFill>
  );
}

export function EndCardOverlay({ theme, options }: SceneRenderProps) {
  const alpha = useFadeInOut(0.55, 0.7);
  const safeAlpha = greenSafeOpacity(alpha, theme.isGreenScreen);
  const typo = getTypographyStyle(
    (options.typographyStyle as StorytellingTypographyId) ?? 'editorial-serif',
  );
  const accent = resolveAccent(String(options.accentColor ?? 'gold'));
  const textColor = theme.isLightBackground ? '#111111' : '#FFFFFF';

  return (
    <AbsoluteFill
      style={{
        alignItems: 'center',
        justifyContent: 'center',
        gap: 20,
        textAlign: 'center',
        opacity: safeAlpha,
      }}
    >
      <div style={{ ...typo, fontSize: 64, color: textColor }}>Akele Khana</div>
      <div
        style={{
          width: 140,
          height: 2,
          backgroundColor: accent,
          borderRadius: 2,
        }}
      />
      <div
        style={{
          fontSize: 28,
          fontWeight: 500,
          letterSpacing: '0.1em',
          color: theme.isLightBackground
            ? 'rgba(17,17,17,0.72)'
            : 'rgba(255,255,255,0.8)',
        }}
      >
        @_aksnama_
      </div>
    </AbsoluteFill>
  );
}
