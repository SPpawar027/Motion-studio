import type { ReactNode } from 'react';
import { Database as DatabaseIcon } from 'lucide-react';
import type { CanvasTheme } from '../../types/video';

export type DatabaseTone = 'neutral' | 'danger' | 'secure';

export interface DatabaseProps {
  theme: CanvasTheme;
  label?: string;
  tableName?: string;
  tone?: DatabaseTone;
  width?: number;
  minHeight?: number;
  children?: ReactNode;
}

export function Database({
  theme,
  label = 'Database',
  tableName = 'users',
  tone = 'neutral',
  width = 380,
  minHeight = 190,
  children,
}: DatabaseProps) {
  const toneColor =
    tone === 'danger'
      ? theme.dangerColor
      : tone === 'secure'
        ? theme.accentSecondary
        : theme.accentPrimary;

  const borderColor =
    tone === 'danger'
      ? theme.dangerBorder
      : tone === 'secure'
        ? theme.accentBorder
        : theme.surfaceBorderColor;

  return (
    <div
      style={{
        width,
        minHeight,
        borderRadius: 24,
        backgroundColor: theme.surfaceColor,
        border: `2px solid ${borderColor}`,
        boxShadow: theme.shadow,
        padding: 22,
        boxSizing: 'border-box',
        display: 'flex',
        flexDirection: 'column',
        gap: 14,
      }}
    >
      {/* Header */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 12,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div
            style={{
              width: 46,
              height: 46,
              borderRadius: 14,
              backgroundColor: theme.surfaceElevatedColor,
              border: `1px solid ${theme.surfaceBorderColor}`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <DatabaseIcon size={24} color={toneColor} />
          </div>
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <span
              style={{
                fontSize: 22,
                fontWeight: 700,
                color: theme.textPrimary,
                letterSpacing: '-0.02em',
                lineHeight: 1.15,
              }}
            >
              {label}
            </span>
            <span
              style={{
                fontSize: 15,
                fontFamily: 'var(--font-mono)',
                color: theme.textMuted,
              }}
            >
              table: {tableName}
            </span>
          </div>
        </div>
      </div>

      {/* Table / Row Content */}
      {children}
    </div>
  );
}
