import { AlertTriangle, Smartphone } from 'lucide-react';
import { useCurrentFrame, useVideoConfig } from 'remotion';
import type { SceneRenderProps } from '../../../types/video';
import { AnimatedArrow } from '../../../components/visuals/AnimatedArrow';
import { Database } from '../../../components/visuals/Database';
import { Server } from '../../../components/visuals/Server';
import {
  easeOutProgress,
  frameRangeProgress,
  greenSafeOpacity,
  springAt,
} from '../../../utils/animation';
import { DEMO_EMAIL, DEMO_PASSWORD } from '../assets/constants';
import { SceneFrame } from '../assets/SceneFrame';

export function PlainTextScene({ aspectRatio, theme }: SceneRenderProps) {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sceneTime = frame / fps;

  const isVertical = aspectRatio.id === '9:16';
  const isSquare = aspectRatio.id === '1:1';

  const headerIn = easeOutProgress(frame, fps, 0, 0.35);
  const nodesIn = easeOutProgress(frame, fps, 0.1, 0.55);

  // Packet 1: App -> Server (0.5s .. 1.9s)
  const arrow1Progress = frameRangeProgress(frame, fps, 0.5, 1.9);
  // Server holds & forwards (1.9s .. 2.5s)
  const serverActive = sceneTime >= 1.85 && sceneTime < 2.65;
  // Packet 2: Server -> Database (2.5s .. 3.9s)
  const arrow2Progress = frameRangeProgress(frame, fps, 2.5, 3.9);

  // Database stored plaintext reveal (3.9s .. 6.0s)
  const dbStored = sceneTime >= 3.9;
  const warningSpring = springAt(frame, fps, 4.0, {
    damping: 12,
    stiffness: 170,
    mass: 0.85,
  });
  const warningOpacity = frameRangeProgress(frame, fps, 4.0, 4.35);

  const cardWidth = isVertical ? 560 : isSquare ? 265 : 370;
  const arrowLen = isVertical ? 96 : isSquare ? 78 : 140;

  return (
    <SceneFrame
      aspectRatio={aspectRatio}
      theme={theme}
      badgeText="Bad Practice · Insecure Storage"
      badgeTone="danger"
      title="Plaintext Password Storage"
      subtitle="Saving the exact password directly in the database."
      headerOpacity={headerIn}
    >
      <div
        style={{
          width: '100%',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: isVertical ? 34 : 44,
          opacity: greenSafeOpacity(nodesIn, theme.isGreenScreen),
        }}
      >
        {/* Architecture Flow */}
        <div
          style={{
            display: 'flex',
            flexDirection: isVertical ? 'column' : 'row',
            alignItems: 'center',
            justifyContent: 'center',
            gap: isVertical ? 8 : 12,
          }}
        >
          {/* App Node */}
          <div
            style={{
              width: cardWidth,
              minHeight: isVertical ? 140 : 210,
              borderRadius: 24,
              backgroundColor: theme.surfaceColor,
              border: `2px solid ${theme.surfaceBorderColor}`,
              boxShadow: theme.shadow,
              padding: 22,
              boxSizing: 'border-box',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              gap: 14,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <div
                style={{
                  width: 44,
                  height: 44,
                  borderRadius: 14,
                  backgroundColor: theme.surfaceElevatedColor,
                  border: `1px solid ${theme.surfaceBorderColor}`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Smartphone size={22} color={theme.accentPrimary} />
              </div>
              <div>
                <div
                  style={{
                    fontSize: 22,
                    fontWeight: 700,
                    color: theme.textPrimary,
                  }}
                >
                  App
                </div>
                <div style={{ fontSize: 15, color: theme.textMuted }}>
                  Signup Request
                </div>
              </div>
            </div>

            <div
              style={{
                padding: '10px 14px',
                borderRadius: 12,
                backgroundColor: theme.surfaceElevatedColor,
                border: `1px solid ${theme.surfaceBorderColor}`,
                fontFamily: 'var(--font-mono)',
                fontSize: 20,
                fontWeight: 700,
                color: theme.textPrimary,
              }}
            >
              {DEMO_PASSWORD}
            </div>
          </div>

          <AnimatedArrow
            theme={theme}
            direction={isVertical ? 'down' : 'right'}
            length={arrowLen}
            progress={arrow1Progress}
            showPacket={arrow1Progress > 0 && arrow1Progress < 1}
            packetLabel={DEMO_PASSWORD}
            packetTone="danger"
          />

          {/* Server Node */}
          <Server
            theme={theme}
            label="Server"
            sublabel={
              serverActive ? 'Forwarding raw text...' : 'No hashing applied'
            }
            status={serverActive ? 'warning' : 'idle'}
            width={cardWidth}
            minHeight={isVertical ? 150 : 210}
            pulseProgress={frameRangeProgress(frame, fps, 1.85, 2.65)}
          >
            <div
              style={{
                padding: '10px 14px',
                borderRadius: 12,
                backgroundColor:
                  sceneTime >= 1.9 ? theme.dangerBg : theme.surfaceElevatedColor,
                border: `1px solid ${
                  sceneTime >= 1.9
                    ? theme.dangerBorder
                    : theme.surfaceBorderColor
                }`,
                fontFamily: 'var(--font-mono)',
                fontSize: 18,
                fontWeight: 700,
                color: sceneTime >= 1.9 ? theme.dangerColor : theme.textMuted,
              }}
            >
              {sceneTime >= 1.9 ? `raw: "${DEMO_PASSWORD}"` : 'waiting...'}
            </div>
          </Server>

          <AnimatedArrow
            theme={theme}
            direction={isVertical ? 'down' : 'right'}
            length={arrowLen}
            progress={arrow2Progress}
            showPacket={arrow2Progress > 0 && arrow2Progress < 1}
            packetLabel={DEMO_PASSWORD}
            packetTone="danger"
          />

          {/* Database Node */}
          <Database
            theme={theme}
            label="Database"
            tableName="users"
            tone={dbStored ? 'danger' : 'neutral'}
            width={cardWidth}
            minHeight={isVertical ? 170 : 210}
          >
            <div
              style={{
                borderRadius: 12,
                backgroundColor: dbStored
                  ? theme.dangerBg
                  : theme.surfaceElevatedColor,
                border: `2px solid ${
                  dbStored ? theme.dangerBorder : theme.surfaceBorderColor
                }`,
                padding: '12px 14px',
                display: 'flex',
                flexDirection: 'column',
                gap: 6,
              }}
            >
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  fontSize: 14,
                  color: theme.textMuted,
                  fontFamily: 'var(--font-mono)',
                }}
              >
                <span>email</span>
                <span>password</span>
              </div>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  fontSize: isSquare ? 15 : 18,
                  fontFamily: 'var(--font-mono)',
                  fontWeight: 700,
                }}
              >
                <span style={{ color: theme.textSecondary }}>
                  {dbStored ? 'alex@...' : '—'}
                </span>
                <span
                  style={{
                    color: dbStored ? theme.dangerColor : theme.textMuted,
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 6,
                  }}
                >
                  {dbStored ? (
                    <>
                      <AlertTriangle size={17} />
                      {DEMO_PASSWORD}
                    </>
                  ) : (
                    'empty'
                  )}
                </span>
              </div>
              {dbStored && (
                <div
                  style={{
                    fontSize: 13,
                    color: theme.textMuted,
                    fontFamily: 'var(--font-mono)',
                  }}
                >
                  {DEMO_EMAIL}
                </div>
              )}
            </div>
          </Database>
        </div>

        {/* Red Warning Banner */}
        <div
          style={{
            opacity: greenSafeOpacity(warningOpacity, theme.isGreenScreen),
            transform: `scale(${0.9 + 0.1 * warningSpring})`,
            padding: isVertical ? '22px 32px' : '22px 40px',
            borderRadius: 22,
            backgroundColor: theme.dangerBg,
            border: `3px solid ${theme.dangerBorder}`,
            boxShadow: theme.shadow,
            display: 'flex',
            alignItems: 'center',
            gap: 18,
            maxWidth: isVertical ? 820 : 960,
          }}
        >
          <AlertTriangle size={36} color={theme.dangerColor} />
          <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
            <span
              style={{
                fontSize: isVertical ? 32 : 30,
                fontWeight: 800,
                color: theme.dangerColor,
                letterSpacing: '-0.02em',
              }}
            >
              Your password is visible.
            </span>
            <span
              style={{
                fontSize: isVertical ? 22 : 20,
                color: theme.textPrimary,
                fontWeight: 500,
              }}
            >
              Developers or attackers reading the DB see &ldquo;{DEMO_PASSWORD}
              &rdquo;.
            </span>
          </div>
        </div>
      </div>
    </SceneFrame>
  );
}
