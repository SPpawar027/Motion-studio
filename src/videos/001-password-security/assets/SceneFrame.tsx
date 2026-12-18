import type { ReactNode } from 'react';
import type { AspectRatioSpec, CanvasTheme } from '../../../types/video';
import { greenSafeOpacity } from '../../../utils/animation';

export interface SceneFrameProps {
  aspectRatio: AspectRatioSpec;
  theme: CanvasTheme;
  badgeText: string;
  badgeTone?: 'accent' | 'danger' | 'secure';
  title: string;
  subtitle?: string;
  headerOpacity?: number;
  children: ReactNode;
}

/**
 * Keeps typography, spacing, and Instagram 9:16 safe-viewing bounds
 * consistent across all scenes in 001-password-security.
 */
export function SceneFrame({
  aspectRatio,
  theme,
  badgeText,
  badgeTone = 'accent',
  title,
  subtitle,
  headerOpacity = 1,
  children,
}: SceneFrameProps) {
  const isVertical = aspectRatio.id === '9:16';
  const isSquare = aspectRatio.id === '1:1';

  const badgeColors =
    badgeTone === 'danger'
      ? {
          bg: theme.dangerBg,
          border: theme.dangerBorder,
          fg: theme.dangerColor,
        }
      : badgeTone === 'secure'
        ? {
            bg: theme.accentBg,
            border: theme.accentSecondary,
            fg: theme.accentSecondary,
          }
        : {
            bg: theme.accentBg,
            border: theme.accentBorder,
            fg: theme.accentPrimary,
          };

  const containerPadding = isVertical
    ? '230px 96px 380px 72px'
    : isSquare
      ? '54px 56px'
      : '56px 96px';

  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        padding: containerPadding,
        boxSizing: 'border-box',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        gap: isVertical ? 28 : 20,
      }}
    >
      {/* Top Scene Title Block */}
      <header
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: isVertical ? 'center' : 'flex-start',
          textAlign: isVertical ? 'center' : 'left',
          gap: 12,
          opacity: greenSafeOpacity(headerOpacity, theme.isGreenScreen),
          flexShrink: 0,
        }}
      >
        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 8,
            padding: '8px 18px',
            borderRadius: 999,
            backgroundColor: badgeColors.bg,
            border: `2px solid ${badgeColors.border}`,
            color: badgeColors.fg,
            fontSize: isSquare ? 18 : 20,
            fontWeight: 700,
            letterSpacing: '0.06em',
            textTransform: 'uppercase',
            boxShadow: theme.shadow,
          }}
        >
          {badgeText}
        </div>

        <h1
          style={{
            margin: 0,
            fontSize: isVertical ? 54 : isSquare ? 46 : 52,
            fontWeight: 800,
            lineHeight: 1.12,
            letterSpacing: '-0.03em',
            color: theme.textPrimary,
            textShadow: theme.textShadow,
          }}
        >
          {title}
        </h1>

        {subtitle && (
          <p
            style={{
              margin: 0,
              fontSize: isVertical ? 26 : 24,
              fontWeight: 500,
              lineHeight: 1.35,
              color: theme.textSecondary,
              textShadow: theme.textShadow,
              maxWidth: isVertical ? 820 : 1100,
            }}
          >
            {subtitle}
          </p>
        )}
      </header>

      {/* Main Stage Content */}
      <div
        style={{
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          alignItems: 'center',
          minHeight: 0,
        }}
      >
        {children}
      </div>
    </div>
  );
}
