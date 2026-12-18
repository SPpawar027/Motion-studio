import { useCurrentFrame, useVideoConfig } from 'remotion';
import type {
  AspectRatioSpec,
  CanvasTheme,
  CaptionSegment,
  CaptionSettings,
} from '../../types/video';
import { clamp, greenSafeOpacity } from '../../utils/animation';

export interface CaptionsOverlayProps {
  captions: CaptionSegment[];
  settings: CaptionSettings;
  aspectRatio: AspectRatioSpec;
  theme: CanvasTheme;
  /** Offset in seconds when exporting a single scene or subset of scenes. */
  globalTimeOffset?: number;
}

const TECH_KEYWORD_RE =
  /^(password|plaintext|database|hash|hashing|hashed|verify|verified|verification|secure|recover|login|app|server|developer)[.,!?]*$/i;

function splitWordTokens(segment: CaptionSegment): {
  word: string;
  start: number;
  end: number;
  isTech: boolean;
}[] {
  if (segment.words && segment.words.length > 0) {
    return segment.words.map((w) => ({
      word: w.word,
      start: w.start,
      end: w.end,
      isTech: Boolean(w.highlight) || TECH_KEYWORD_RE.test(w.word),
    }));
  }

  const rawWords = segment.text.split(/\s+/).filter(Boolean);
  const totalDur = Math.max(0.15, segment.end - segment.start);
  const explicitSet = new Set(
    (segment.keywords ?? []).map((k) => k.toLowerCase()),
  );

  return rawWords.map((word, idx) => {
    const clean = word.replace(/[.,!?"]/g, '').toLowerCase();
    const wStart = segment.start + (idx / rawWords.length) * totalDur;
    const wEnd = segment.start + ((idx + 1) / rawWords.length) * totalDur;
    return {
      word,
      start: wStart,
      end: wEnd,
      isTech: explicitSet.has(clean) || TECH_KEYWORD_RE.test(clean),
    };
  });
}

/**
 * Deterministic Remotion synchronized caption overlay supporting Hinglish
 * speech, technical keyword highlighting, word-level sweep, and 9:16 Reels safe bounds.
 */
export function CaptionsOverlay({
  captions,
  settings,
  aspectRatio,
  theme,
  globalTimeOffset = 0,
}: CaptionsOverlayProps) {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  if (!settings.enabled || captions.length === 0) return null;

  const t = globalTimeOffset + frame / fps;
  const activeSegment = captions.find((seg) => t >= seg.start && t <= seg.end);
  if (!activeSegment) return null;

  const isVertical = aspectRatio.id === '9:16';
  const isSquare = aspectRatio.id === '1:1';

  const enterP = clamp((t - activeSegment.start) / 0.16, 0, 1);
  const exitP = clamp((activeSegment.end - t) / 0.14, 0, 1);
  const opacity = greenSafeOpacity(Math.min(enterP, exitP), theme.isGreenScreen);
  if (opacity <= 0.01) return null;

  const tokens = splitWordTokens(activeSegment);

  const fontSize =
    settings.fontSize === 'lg'
      ? isVertical
        ? 38
        : 34
      : settings.fontSize === 'sm'
        ? isVertical
          ? 27
          : 25
        : isVertical
          ? 32
          : 29;

  // Respect Instagram 9:16 safe bounds (top 220px, bottom 380px, right 110px)
  const positionStyle = (() => {
    if (settings.position === 'top') {
      return {
        top: isVertical ? 148 : 36,
        bottom: 'auto',
      };
    }
    if (settings.position === 'center') {
      return {
        top: '50%',
        transform: `translateY(-50%) scale(${(0.96 + enterP * 0.04).toFixed(3)})`,
      };
    }
    return {
      bottom: isVertical ? 286 : isSquare ? 44 : 48,
      top: 'auto',
    };
  })();

  const palette = (() => {
    if (theme.isGreenScreen || settings.colorPreset === 'dark') {
      return {
        bg: '#0B1120',
        border: '#334155',
        fg: '#FFFFFF',
        mutedFg: '#94A3B8',
        keywordBg: '#312E81',
        keywordFg: '#C4B5FD',
      };
    }
    if (settings.colorPreset === 'light') {
      return {
        bg: '#FFFFFF',
        border: '#CBD5E1',
        fg: '#0F172A',
        mutedFg: '#64748B',
        keywordBg: '#EDE9FE',
        keywordFg: '#6D28D9',
      };
    }
    if (settings.colorPreset === 'purple') {
      return {
        bg: '#2E1065',
        border: '#8B5CF6',
        fg: '#FFFFFF',
        mutedFg: '#DDD6FE',
        keywordBg: '#7C3AED',
        keywordFg: '#FFFFFF',
      };
    }
    // 'auto' adapts cleanly to light/dark canvas theme
    return {
      bg: theme.isLightBackground ? '#0F172A' : '#090D16',
      border: theme.accentBorder,
      fg: '#FFFFFF',
      mutedFg: '#94A3B8',
      keywordBg: '#3B0764',
      keywordFg: '#DDD6FE',
    };
  })();

  return (
    <div
      style={{
        position: 'absolute',
        left: isVertical ? 56 : 72,
        right: isVertical ? 88 : 72,
        display: 'flex',
        justifyContent: 'center',
        pointerEvents: 'none',
        zIndex: 45,
        opacity,
        transform:
          settings.position === 'center'
            ? positionStyle.transform
            : `translateY(${((1 - enterP) * 10).toFixed(2)}px)`,
        ...positionStyle,
      }}
    >
      <div
        style={{
          maxWidth: isVertical ? 860 : 1240,
          padding: isVertical ? '14px 22px' : '12px 24px',
          borderRadius: 18,
          backgroundColor: palette.bg,
          border: `2px solid ${palette.border}`,
          boxShadow: theme.shadow,
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'center',
          alignItems: 'center',
          gap: '6px 9px',
          textAlign: 'center',
          lineHeight: 1.32,
        }}
      >
        {tokens.map((tok, i) => {
          const isSpoken = t >= tok.start;
          const isActiveNow = t >= tok.start && t <= tok.end;
          const highlightTech = settings.highlightKeywords && tok.isTech;

          return (
            <span
              key={`${activeSegment.id}-${i}`}
              style={{
                fontSize,
                fontWeight: highlightTech ? 800 : isActiveNow ? 750 : 600,
                padding: highlightTech ? '2px 9px' : '0 1px',
                borderRadius: highlightTech ? 8 : 0,
                backgroundColor: highlightTech
                  ? isSpoken
                    ? palette.keywordBg
                    : 'transparent'
                  : 'transparent',
                color: highlightTech
                  ? palette.keywordFg
                  : isSpoken
                    ? palette.fg
                    : palette.mutedFg,
                transform: isActiveNow ? 'scale(1.04)' : 'scale(1)',
                display: 'inline-block',
              }}
            >
              {tok.word}
            </span>
          );
        })}
      </div>
    </div>
  );
}
