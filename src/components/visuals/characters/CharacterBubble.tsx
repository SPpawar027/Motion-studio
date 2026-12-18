import type { ReactNode } from 'react';
import type { CanvasTheme } from '../../../types/video';
import { greenSafeOpacity } from '../../../utils/animation';

export interface CharacterBubbleProps {
  theme: CanvasTheme;
  tone?: 'accent' | 'danger' | 'neutral';
  opacity?: number;
  scale?: number;
  tail?: 'left' | 'right' | 'bottom';
  children: ReactNode;
}

/**
 * Clean minimal callout / reaction bubble for 2D storytelling scenes.
 */
export function CharacterBubble({
  theme,
  tone = 'neutral',
  opacity = 1,
  scale = 1,
  tail = 'bottom',
  children,
}: CharacterBubbleProps) {
  const safeOp = greenSafeOpacity(opacity, theme.isGreenScreen);
  if (safeOp <= 0.01) return null;

  const colors =
    tone === 'danger'
      ? {
          bg: theme.dangerBg,
          border: theme.dangerBorder,
          fg: theme.dangerColor,
        }
      : tone === 'accent'
        ? {
            bg: theme.accentBg,
            border: theme.accentBorder,
            fg: theme.accentPrimary,
          }
        : {
            bg: theme.surfaceElevatedColor,
            border: theme.surfaceBorderColor,
            fg: theme.textPrimary,
          };

  return (
    <div
      style={{
        position: 'relative',
        display: 'inline-flex',
        alignItems: 'center',
        gap: 8,
        padding: '10px 18px',
        borderRadius: 18,
        backgroundColor: colors.bg,
        border: `2px solid ${colors.border}`,
        color: colors.fg,
        fontSize: 20,
        fontWeight: 700,
        boxShadow: theme.shadow,
        opacity: safeOp,
        transform: `scale(${scale})`,
        transformOrigin:
          tail === 'left'
            ? 'left center'
            : tail === 'right'
              ? 'right center'
              : 'bottom center',
        whiteSpace: 'nowrap',
      }}
    >
      {children}
    </div>
  );
}
