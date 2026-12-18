import type { ReactNode } from 'react';
import { Cpu } from 'lucide-react';
import type { CanvasTheme } from '../../types/video';

export type ServerStatus = 'idle' | 'processing' | 'secure' | 'warning' | 'error';

export interface ServerProps {
  theme: CanvasTheme;
  label?: string;
  sublabel?: string;
  status?: ServerStatus;
  width?: number;
  minHeight?: number;
  pulseProgress?: number;
  children?: ReactNode;
}

export function Server({
  theme,
  label = 'API Server',
  sublabel = 'Backend Compute',
  status = 'idle',
  width = 360,
  minHeight = 200,
  pulseProgress = 0,
  children,
}: ServerProps) {
  const statusColor =
    status === 'error' || status === 'warning'
      ? theme.dangerColor
      : status === 'secure'
        ? theme.accentSecondary
        : status === 'processing'
          ? theme.accentPrimary
          : theme.textMuted;

  const borderColor =
    status === 'error' || status === 'warning'
      ? theme.dangerBorder
      : status === 'secure' || status === 'processing'
        ? theme.accentBorder
        : theme.surfaceBorderColor;

  const activeLedScale = 0.85 + 0.3 * Math.sin(pulseProgress * Math.PI * 2);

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
        gap: 16,
      }}
    >
      {/* Server Header */}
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
            <Cpu size={24} color={statusColor} />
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
                color: theme.textMuted,
                fontWeight: 500,
              }}
            >
              {sublabel}
            </span>
          </div>
        </div>

        {/* Status LEDs (no green hues) */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
          <span
            style={{
              width: 10,
              height: 10,
              borderRadius: '50%',
              backgroundColor: statusColor,
              transform: `scale(${status === 'processing' ? activeLedScale : 1})`,
            }}
          />
          <span
            style={{
              width: 10,
              height: 10,
              borderRadius: '50%',
              backgroundColor:
                status === 'processing'
                  ? theme.accentSecondary
                  : theme.surfaceBorderColor,
            }}
          />
        </div>
      </div>

      {/* Rack Slots / Inner Content */}
      {children ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {children}
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {[0, 1].map((slot) => (
            <div
              key={slot}
              style={{
                height: 28,
                borderRadius: 8,
                backgroundColor: theme.surfaceElevatedColor,
                border: `1px solid ${theme.surfaceBorderColor}`,
                padding: '0 12px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
              }}
            >
              <div style={{ display: 'flex', gap: 6 }}>
                <span
                  style={{
                    width: 24,
                    height: 4,
                    borderRadius: 2,
                    backgroundColor: theme.surfaceBorderColor,
                  }}
                />
                <span
                  style={{
                    width: 12,
                    height: 4,
                    borderRadius: 2,
                    backgroundColor: theme.surfaceBorderColor,
                  }}
                />
              </div>
              <span
                style={{
                  width: 8,
                  height: 8,
                  borderRadius: '50%',
                  backgroundColor:
                    slot === 0 ? statusColor : theme.surfaceBorderColor,
                }}
              />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
