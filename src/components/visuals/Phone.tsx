import type { ReactNode } from 'react';
import type { CanvasTheme } from '../../types/video';

export interface PhoneProps {
  theme: CanvasTheme;
  width?: number;
  height?: number;
  appTitle?: string;
  children: ReactNode;
  accentBar?: boolean;
}

export function Phone({
  theme,
  width = 440,
  height = 780,
  appTitle = 'App',
  children,
  accentBar = true,
}: PhoneProps) {
  const frameBg = theme.isLightBackground ? '#0F172A' : '#020617';
  const bezelBorder = theme.isGreenScreen
    ? '#334155'
    : theme.isLightBackground
      ? '#1E293B'
      : '#334155';

  return (
    <div
      style={{
        width,
        height,
        borderRadius: 54,
        backgroundColor: frameBg,
        border: `4px solid ${bezelBorder}`,
        padding: 16,
        boxSizing: 'border-box',
        boxShadow: theme.shadow,
        display: 'flex',
        flexDirection: 'column',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      {/* Inner Screen */}
      <div
        style={{
          flex: 1,
          borderRadius: 40,
          backgroundColor: theme.surfaceColor,
          border: `1px solid ${theme.surfaceBorderColor}`,
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
          position: 'relative',
        }}
      >
        {/* Dynamic Island / Status Bar */}
        <div
          style={{
            height: 52,
            padding: '12px 26px 0',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexShrink: 0,
          }}
        >
          <span
            style={{
              fontSize: 16,
              fontWeight: 600,
              color: theme.textSecondary,
              fontVariantNumeric: 'tabular-nums',
            }}
          >
            9:41
          </span>
          <div
            style={{
              width: 112,
              height: 28,
              borderRadius: 999,
              backgroundColor: frameBg,
              border: `1px solid ${theme.surfaceBorderColor}`,
            }}
          />
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <div
              style={{
                width: 18,
                height: 11,
                borderRadius: 3,
                border: `1.5px solid ${theme.textSecondary}`,
                padding: 1.5,
                display: 'flex',
                alignItems: 'center',
              }}
            >
              <div
                style={{
                  width: '78%',
                  height: '100%',
                  borderRadius: 1,
                  backgroundColor: theme.accentPrimary,
                }}
              />
            </div>
          </div>
        </div>

        {/* Optional App Header */}
        {appTitle ? (
          <div
            style={{
              padding: '10px 28px 14px',
              borderBottom: `1px solid ${theme.surfaceBorderColor}`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              {accentBar && (
                <div
                  style={{
                    width: 10,
                    height: 24,
                    borderRadius: 4,
                    backgroundColor: theme.accentPrimary,
                  }}
                />
              )}
              <span
                style={{
                  fontSize: 20,
                  fontWeight: 700,
                  color: theme.textPrimary,
                  letterSpacing: '-0.02em',
                }}
              >
                {appTitle}
              </span>
            </div>
            <div
              style={{
                width: 10,
                height: 10,
                borderRadius: 999,
                backgroundColor: theme.accentSecondary,
              }}
            />
          </div>
        ) : null}

        {/* Screen Body */}
        <div
          style={{
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            padding: 28,
            boxSizing: 'border-box',
          }}
        >
          {children}
        </div>

        {/* Home Indicator */}
        <div
          style={{
            height: 24,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
          }}
        >
          <div
            style={{
              width: 120,
              height: 5,
              borderRadius: 999,
              backgroundColor: theme.surfaceBorderColor,
            }}
          />
        </div>
      </div>
    </div>
  );
}
