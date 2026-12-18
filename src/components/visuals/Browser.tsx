import type { ReactNode } from 'react';
import { Lock, AlertTriangle } from 'lucide-react';
import type { CanvasTheme } from '../../types/video';

export interface BrowserProps {
  theme: CanvasTheme;
  url?: string;
  secure?: boolean;
  width?: number;
  height?: number;
  children: ReactNode;
}

export function Browser({
  theme,
  url = 'https://app.example.com',
  secure = true,
  width = 520,
  height = 360,
  children,
}: BrowserProps) {
  return (
    <div
      style={{
        width,
        height,
        borderRadius: 24,
        backgroundColor: theme.surfaceColor,
        border: `2px solid ${theme.surfaceBorderColor}`,
        boxShadow: theme.shadow,
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
        boxSizing: 'border-box',
      }}
    >
      {/* Top Chrome */}
      <div
        style={{
          height: 54,
          padding: '0 20px',
          backgroundColor: theme.surfaceElevatedColor,
          borderBottom: `1px solid ${theme.surfaceBorderColor}`,
          display: 'flex',
          alignItems: 'center',
          gap: 16,
          flexShrink: 0,
        }}
      >
        {/* Window dots — strictly non-green for Chroma Key safety */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span
            style={{
              width: 12,
              height: 12,
              borderRadius: '50%',
              backgroundColor: theme.dangerColor,
            }}
          />
          <span
            style={{
              width: 12,
              height: 12,
              borderRadius: '50%',
              backgroundColor: theme.warningColor,
            }}
          />
          <span
            style={{
              width: 12,
              height: 12,
              borderRadius: '50%',
              backgroundColor: theme.accentPrimary,
            }}
          />
        </div>

        {/* URL Bar */}
        <div
          style={{
            flex: 1,
            height: 34,
            borderRadius: 10,
            backgroundColor: theme.surfaceColor,
            border: `1px solid ${theme.surfaceBorderColor}`,
            padding: '0 14px',
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            overflow: 'hidden',
          }}
        >
          {secure ? (
            <Lock size={15} color={theme.accentPrimary} />
          ) : (
            <AlertTriangle size={15} color={theme.dangerColor} />
          )}
          <span
            style={{
              fontSize: 15,
              fontFamily: 'var(--font-mono)',
              color: theme.textSecondary,
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
            }}
          >
            {url}
          </span>
        </div>
      </div>

      {/* Viewport */}
      <div
        style={{
          flex: 1,
          padding: 24,
          display: 'flex',
          flexDirection: 'column',
          boxSizing: 'border-box',
        }}
      >
        {children}
      </div>
    </div>
  );
}
