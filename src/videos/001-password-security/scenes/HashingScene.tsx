import { Lock, ShieldCheck, Smartphone } from 'lucide-react';
import { useCurrentFrame, useVideoConfig } from 'remotion';
import type { SceneRenderProps } from '../../../types/video';
import { AnimatedArrow } from '../../../components/visuals/AnimatedArrow';
import { Database } from '../../../components/visuals/Database';
import { Server } from '../../../components/visuals/Server';
import {
  deterministicScramble,
  easeOutProgress,
  frameRangeProgress,
  greenSafeOpacity,
  springAt,
} from '../../../utils/animation';
import {
  DEMO_PASSWORD,
  ILLUSTRATIVE_HASH,
  ILLUSTRATIVE_HASH_SHORT,
} from '../assets/constants';
import { SceneFrame } from '../assets/SceneFrame';

export function HashingScene({ aspectRatio, theme }: SceneRenderProps) {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sceneTime = frame / fps;

  const isVertical = aspectRatio.id === '9:16';
  const isSquare = aspectRatio.id === '1:1';

  const headerIn = easeOutProgress(frame, fps, 0, 0.35);
  const nodesIn = easeOutProgress(frame, fps, 0.1, 0.55);

  // 1. Password travels from App -> Server (0.4s .. 1.7s)
  const arrow1Progress = frameRangeProgress(frame, fps, 0.4, 1.7);

  // 2. Server transforms password -> hash (1.7s .. 4.1s)
  const hashProgress = frameRangeProgress(frame, fps, 1.7, 4.1);
  const isHashing = sceneTime >= 1.7 && sceneTime < 4.2;
  const hashComplete = sceneTime >= 4.1;
  const scrambledHash =
    sceneTime < 1.7
      ? 'waiting...'
      : deterministicScramble(ILLUSTRATIVE_HASH, hashProgress, 11);

  // 3. Hash travels from Server -> Database (4.2s .. 5.5s)
  const arrow2Progress = frameRangeProgress(frame, fps, 4.2, 5.5);

  // 4. Database stores the hash (5.5s .. 8.0s)
  const dbStored = sceneTime >= 5.5;
  const bannerSpring = springAt(frame, fps, 5.3, {
    damping: 14,
    stiffness: 165,
    mass: 0.85,
  });
  const bannerOpacity = frameRangeProgress(frame, fps, 5.2, 5.65);

  const cardWidth = isVertical ? 580 : isSquare ? 270 : 380;
  const arrowLen = isVertical ? 82 : isSquare ? 72 : 128;

  return (
    <SceneFrame
      aspectRatio={aspectRatio}
      theme={theme}
      badgeText="Best Practice · Secure Storage"
      badgeTone="secure"
      title="One-Way Password Hashing"
      subtitle="Transform the password into an irreversible digest before saving."
      headerOpacity={headerIn}
    >
      <div
        style={{
          width: '100%',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: isVertical ? 26 : 34,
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
            gap: isVertical ? 6 : 10,
          }}
        >
          {/* App Node */}
          <div
            style={{
              width: cardWidth,
              minHeight: isVertical ? 128 : 210,
              borderRadius: 24,
              backgroundColor: theme.surfaceColor,
              border: `2px solid ${theme.surfaceBorderColor}`,
              boxShadow: theme.shadow,
              padding: 20,
              boxSizing: 'border-box',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              gap: 12,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <div
                style={{
                  width: 42,
                  height: 42,
                  borderRadius: 12,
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
                    fontSize: 21,
                    fontWeight: 700,
                    color: theme.textPrimary,
                  }}
                >
                  App
                </div>
                <div style={{ fontSize: 14, color: theme.textMuted }}>
                  Over HTTPS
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
                fontSize: 19,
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
            packetTone="accent"
          />

          {/* Server Hashing Engine */}
          <Server
            theme={theme}
            label="Hash Server"
            sublabel={
              isHashing
                ? 'Running hash function...'
                : hashComplete
                  ? 'Hash generated'
                  : 'Illustrative hash engine'
            }
            status={
              hashComplete ? 'secure' : isHashing ? 'processing' : 'idle'
            }
            width={cardWidth}
            minHeight={isVertical ? 156 : 210}
            pulseProgress={hashProgress * 2}
          >
            <div
              style={{
                padding: '10px 12px',
                borderRadius: 12,
                backgroundColor:
                  sceneTime >= 1.7
                    ? theme.accentBg
                    : theme.surfaceElevatedColor,
                border: `1.5px solid ${
                  sceneTime >= 1.7
                    ? theme.accentSecondary
                    : theme.surfaceBorderColor
                }`,
                display: 'flex',
                flexDirection: 'column',
                gap: 6,
              }}
            >
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  fontSize: 12,
                  fontWeight: 600,
                  color: theme.textMuted,
                  textTransform: 'uppercase',
                  letterSpacing: '0.04em',
                }}
              >
                <span>Illustrative Hash</span>
                <span>{Math.round(hashProgress * 100)}%</span>
              </div>
              <div
                style={{
                  fontFamily: 'var(--font-mono)',
                  fontSize: isSquare ? 13 : 15,
                  fontWeight: 700,
                  color: hashComplete
                    ? theme.accentSecondary
                    : theme.accentPrimary,
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                }}
              >
                {scrambledHash}
              </div>
              <div
                style={{
                  height: 5,
                  borderRadius: 99,
                  backgroundColor: theme.surfaceColor,
                  overflow: 'hidden',
                }}
              >
                <div
                  style={{
                    width: `${Math.round(hashProgress * 100)}%`,
                    height: '100%',
                    backgroundColor: hashComplete
                      ? theme.accentSecondary
                      : theme.accentPrimary,
                  }}
                />
              </div>
            </div>
          </Server>

          <AnimatedArrow
            theme={theme}
            direction={isVertical ? 'down' : 'right'}
            length={arrowLen}
            progress={arrow2Progress}
            showPacket={arrow2Progress > 0 && arrow2Progress < 1}
            packetLabel={ILLUSTRATIVE_HASH_SHORT}
            packetTone="secure"
          />

          {/* Database Node */}
          <Database
            theme={theme}
            label="Database"
            tableName="users"
            tone={dbStored ? 'secure' : 'neutral'}
            width={cardWidth}
            minHeight={isVertical ? 156 : 210}
          >
            <div
              style={{
                borderRadius: 12,
                backgroundColor: dbStored
                  ? theme.accentBg
                  : theme.surfaceElevatedColor,
                border: `2px solid ${
                  dbStored ? theme.accentSecondary : theme.surfaceBorderColor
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
                  fontSize: 13,
                  color: theme.textMuted,
                  fontFamily: 'var(--font-mono)',
                }}
              >
                <span>password_hash</span>
                {dbStored && (
                  <Lock size={15} color={theme.accentSecondary} />
                )}
              </div>
              <div
                style={{
                  fontFamily: 'var(--font-mono)',
                  fontSize: isSquare ? 14 : 16,
                  fontWeight: 700,
                  color: dbStored ? theme.accentSecondary : theme.textMuted,
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                }}
              >
                {dbStored ? ILLUSTRATIVE_HASH : 'empty'}
              </div>
              <div style={{ fontSize: 12, color: theme.textMuted }}>
                {dbStored
                  ? 'Sample illustrative hash · Original never stored'
                  : 'Waiting for digest'}
              </div>
            </div>
          </Database>
        </div>

        {/* One-Way Process & Key Takeaway Card */}
        <div
          style={{
            opacity: greenSafeOpacity(bannerOpacity, theme.isGreenScreen),
            transform: `scale(${0.92 + 0.08 * bannerSpring})`,
            width: '100%',
            maxWidth: isVertical ? 840 : 1060,
            padding: isVertical ? '22px 26px' : '22px 34px',
            borderRadius: 24,
            backgroundColor: theme.surfaceColor,
            border: `3px solid ${theme.accentSecondary}`,
            boxShadow: theme.shadow,
            display: 'flex',
            flexDirection: 'column',
            gap: 16,
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 14,
              flexWrap: 'wrap',
            }}
          >
            <div
              style={{
                width: 44,
                height: 44,
                borderRadius: 12,
                backgroundColor: theme.accentBg,
                border: `2px solid ${theme.accentSecondary}`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <ShieldCheck size={26} color={theme.accentSecondary} />
            </div>
            <span
              style={{
                fontSize: isVertical ? 32 : isSquare ? 28 : 32,
                fontWeight: 800,
                color: theme.textPrimary,
                letterSpacing: '-0.02em',
              }}
            >
              Store the hash, not the password.
            </span>
          </div>

          {/* One-Way vs Encryption Visual Explanation */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: isSquare ? 10 : 16,
              flexWrap: 'wrap',
              padding: '12px 16px',
              borderRadius: 16,
              backgroundColor: theme.surfaceElevatedColor,
              border: `1px solid ${theme.surfaceBorderColor}`,
            }}
          >
            <span
              style={{
                fontFamily: 'var(--font-mono)',
                fontSize: 18,
                fontWeight: 700,
                color: theme.textPrimary,
              }}
            >
              {DEMO_PASSWORD}
            </span>
            <AnimatedArrow
              theme={theme}
              direction="right"
              length={84}
              progress={1}
              showPacket={false}
              packetTone="secure"
            />
            <span
              style={{
                padding: '6px 12px',
                borderRadius: 10,
                backgroundColor: theme.accentBg,
                border: `1px solid ${theme.accentSecondary}`,
                fontFamily: 'var(--font-mono)',
                fontSize: 16,
                fontWeight: 700,
                color: theme.accentSecondary,
              }}
            >
              {ILLUSTRATIVE_HASH_SHORT}
            </span>
            <AnimatedArrow
              theme={theme}
              direction="right"
              length={84}
              progress={0}
              showPacket={false}
              blocked
            />
            <span
              style={{
                fontSize: 17,
                fontWeight: 700,
                color: theme.dangerColor,
              }}
            >
              Not encryption · Cannot reverse
            </span>
          </div>
        </div>
      </div>
    </SceneFrame>
  );
}
