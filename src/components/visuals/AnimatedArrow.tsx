import type { CanvasTheme } from '../../types/video';
import { clamp } from '../../utils/animation';

export type ArrowDirection = 'right' | 'down' | 'left' | 'up';
export type PacketTone = 'neutral' | 'accent' | 'secure' | 'danger';

export interface AnimatedArrowProps {
  theme: CanvasTheme;
  direction?: ArrowDirection;
  length?: number;
  /** Deterministic packet progress (0..1). */
  progress?: number;
  showPacket?: boolean;
  packetLabel?: string;
  packetTone?: PacketTone;
  dashed?: boolean;
  strokeWidth?: number;
  /** Highlights a blocked reverse arrow (e.g., one-way hashing). */
  blocked?: boolean;
}

export function AnimatedArrow({
  theme,
  direction = 'right',
  length = 140,
  progress = 0,
  showPacket = true,
  packetLabel,
  packetTone = 'accent',
  dashed = false,
  strokeWidth = 4,
  blocked = false,
}: AnimatedArrowProps) {
  const isHorizontal = direction === 'right' || direction === 'left';
  const width = isHorizontal ? length : 80;
  const height = isHorizontal ? 80 : length;

  const p = clamp(progress);

  const lineStart = isHorizontal
    ? { x: direction === 'right' ? 12 : length - 12, y: height / 2 }
    : { x: width / 2, y: direction === 'down' ? 12 : length - 12 };

  const lineEnd = isHorizontal
    ? { x: direction === 'right' ? length - 16 : 16, y: height / 2 }
    : { x: width / 2, y: direction === 'down' ? length - 16 : 16 };

  const packetX = lineStart.x + (lineEnd.x - lineStart.x) * p;
  const packetY = lineStart.y + (lineEnd.y - lineStart.y) * p;

  const toneColors: Record<
    PacketTone,
    { fg: string; bg: string; border: string }
  > = {
    neutral: {
      fg: theme.textPrimary,
      bg: theme.surfaceElevatedColor,
      border: theme.surfaceBorderColor,
    },
    accent: {
      fg: '#FFFFFF',
      bg: theme.accentPrimary,
      border: theme.accentBorder,
    },
    secure: {
      fg: '#FFFFFF',
      bg: theme.accentSecondary,
      border: theme.accentSecondary,
    },
    danger: {
      fg: '#FFFFFF',
      bg: theme.dangerColor,
      border: theme.dangerBorder,
    },
  };

  const palette = toneColors[packetTone];
  const lineColor = blocked
    ? theme.dangerColor
    : showPacket && p > 0
      ? palette.bg
      : theme.surfaceBorderColor;

  // Arrowhead polygon points
  const headPoints = (() => {
    const tip = lineEnd;
    const size = 11;
    switch (direction) {
      case 'right':
        return `${tip.x + 8},${tip.y} ${tip.x - size},${tip.y - size * 0.7} ${tip.x - size},${tip.y + size * 0.7}`;
      case 'left':
        return `${tip.x - 8},${tip.y} ${tip.x + size},${tip.y - size * 0.7} ${tip.x + size},${tip.y + size * 0.7}`;
      case 'down':
        return `${tip.x},${tip.y + 8} ${tip.x - size * 0.7},${tip.y - size} ${tip.x + size * 0.7},${tip.y - size}`;
      case 'up':
        return `${tip.x},${tip.y - 8} ${tip.x - size * 0.7},${tip.y + size} ${tip.x + size * 0.7},${tip.y + size}`;
    }
  })();

  const isPacketVisible = showPacket && p > 0.01 && p < 0.99;

  return (
    <div
      style={{
        width,
        height,
        position: 'relative',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexShrink: 0,
      }}
    >
      <svg
        width={width}
        height={height}
        viewBox={`0 0 ${width} ${height}`}
        style={{ overflow: 'visible' }}
      >
        {/* Base Track */}
        <line
          x1={lineStart.x}
          y1={lineStart.y}
          x2={lineEnd.x}
          y2={lineEnd.y}
          stroke={lineColor}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={dashed ? '10 10' : undefined}
        />

        {/* Arrow Head */}
        <polygon points={headPoints} fill={lineColor} />

        {/* Optional Blocked Cross */}
        {blocked && (
          <g>
            <circle
              cx={width / 2}
              cy={height / 2}
              r={16}
              fill={theme.dangerBg}
              stroke={theme.dangerColor}
              strokeWidth={3}
            />
            <line
              x1={width / 2 - 7}
              y1={height / 2 - 7}
              x2={width / 2 + 7}
              y2={height / 2 + 7}
              stroke={theme.dangerColor}
              strokeWidth={3}
              strokeLinecap="round"
            />
            <line
              x1={width / 2 + 7}
              y1={height / 2 - 7}
              x2={width / 2 - 7}
              y2={height / 2 + 7}
              stroke={theme.dangerColor}
              strokeWidth={3}
              strokeLinecap="round"
            />
          </g>
        )}

        {/* Travelling Pulse Dot */}
        {isPacketVisible && (
          <circle
            cx={packetX}
            cy={packetY}
            r={9}
            fill={palette.bg}
            stroke={theme.surfaceColor}
            strokeWidth={3}
          />
        )}
      </svg>

      {/* Optional Floating Data Packet Pill */}
      {isPacketVisible && packetLabel && (
        <div
          style={{
            position: 'absolute',
            left: packetX,
            top: isHorizontal ? packetY - 38 : packetY,
            transform: isHorizontal
              ? 'translate(-50%, -50%)'
              : 'translate(22px, -50%)',
            padding: '7px 14px',
            borderRadius: 12,
            backgroundColor: palette.bg,
            border: `2px solid ${palette.border}`,
            color: palette.fg,
            fontFamily: 'var(--font-mono)',
            fontSize: 18,
            fontWeight: 700,
            whiteSpace: 'nowrap',
            boxShadow: theme.shadow,
            pointerEvents: 'none',
          }}
        >
          {packetLabel}
        </div>
      )}
    </div>
  );
}
