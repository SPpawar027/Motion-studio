import {
  CheckCircle2,
  Database as DatabaseIcon,
  Lock,
  ShieldAlert,
  Smartphone,
} from 'lucide-react';
import { useCurrentFrame, useVideoConfig } from 'remotion';
import type { SceneRenderProps } from '../../../types/video';
import { AnimatedArrow } from '../../../components/visuals/AnimatedArrow';
import { Server } from '../../../components/visuals/Server';
import {
  cursorVisibleAtFrame,
  deterministicScramble,
  easeOutProgress,
  frameRangeProgress,
  greenSafeOpacity,
  springAt,
  typedSliceAtFrame,
} from '../../../utils/animation';
import {
  DEMO_PASSWORD,
  ILLUSTRATIVE_HASH,
  ILLUSTRATIVE_WRONG_HASH,
  WRONG_PASSWORD,
} from '../assets/constants';
import { SceneFrame } from '../assets/SceneFrame';

export function LoginScene({
  aspectRatio,
  theme,
  options,
}: SceneRenderProps) {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sceneTime = frame / fps;

  const isFailureDemo = options.loginOutcome === 'failure';
  const enteredPassword = isFailureDemo ? WRONG_PASSWORD : DEMO_PASSWORD;
  const computedTargetHash = isFailureDemo
    ? ILLUSTRATIVE_WRONG_HASH
    : ILLUSTRATIVE_HASH;

  const isVertical = aspectRatio.id === '9:16';
  const isSquare = aspectRatio.id === '1:1';

  const headerIn = easeOutProgress(frame, fps, 0, 0.35);
  const layoutIn = easeOutProgress(frame, fps, 0.1, 0.5);

  // 1. Typing password in login box (0.3s .. 1.3s)
  const typed = typedSliceAtFrame(enteredPassword, frame, fps, 0.3, 1.3);
  const typingActive = sceneTime >= 0.25 && sceneTime < 1.4;

  // 2. Travel from App -> Server (1.4s .. 2.4s)
  const arrow1Progress = frameRangeProgress(frame, fps, 1.4, 2.4);

  // 3. Server hashes entered password (2.4s .. 3.6s)
  const hashProgress = frameRangeProgress(frame, fps, 2.4, 3.6);
  const isHashing = sceneTime >= 2.4 && sceneTime < 3.6;
  const computedHashText =
    sceneTime < 2.4
      ? 'waiting...'
      : deterministicScramble(
          computedTargetHash,
          hashProgress,
          isFailureDemo ? 29 : 11,
        );

  // 4. Compare hashes against stored DB hash (3.6s .. 4.5s)
  const comparePhase = frameRangeProgress(frame, fps, 3.6, 4.5);
  const resultReady = sceneTime >= 4.55;
  const resultSpring = springAt(frame, fps, 4.55, {
    damping: 13,
    stiffness: 175,
    mass: 0.85,
  });
  const bannerOpacity = frameRangeProgress(frame, fps, 3.65, 4.1);

  const cardWidth = isVertical ? 600 : isSquare ? 370 : 450;

  return (
    <SceneFrame
      aspectRatio={aspectRatio}
      theme={theme}
      badgeText={
        isFailureDemo
          ? 'Login Demo · Wrong Password'
          : 'Scene 4 · Login Verification'
      }
      badgeTone={
        resultReady ? (isFailureDemo ? 'danger' : 'accent') : 'secure'
      }
      title="Verifying Without Decrypting"
      subtitle="The server hashes your login input and compares the two hashes."
      headerOpacity={headerIn}
    >
      <div
        style={{
          width: '100%',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: isVertical ? 26 : 30,
          opacity: greenSafeOpacity(layoutIn, theme.isGreenScreen),
        }}
      >
        {/* Top Row: User Login -> Server */}
        <div
          style={{
            display: 'flex',
            flexDirection: isVertical ? 'column' : 'row',
            alignItems: 'center',
            justifyContent: 'center',
            gap: isVertical ? 8 : 16,
          }}
        >
          {/* User Login Card */}
          <div
            style={{
              width: isVertical ? cardWidth : isSquare ? 340 : 410,
              borderRadius: 24,
              backgroundColor: theme.surfaceColor,
              border: `2px solid ${theme.surfaceBorderColor}`,
              boxShadow: theme.shadow,
              padding: 22,
              boxSizing: 'border-box',
              display: 'flex',
              flexDirection: 'column',
              gap: 14,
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
                  Login Attempt
                </div>
                <div style={{ fontSize: 14, color: theme.textMuted }}>
                  User enters password
                </div>
              </div>
            </div>

            <div
              style={{
                height: 56,
                borderRadius: 12,
                backgroundColor: theme.surfaceElevatedColor,
                border: `2px solid ${
                  typingActive
                    ? theme.accentPrimary
                    : theme.surfaceBorderColor
                }`,
                padding: '0 16px',
                display: 'flex',
                alignItems: 'center',
                fontFamily: 'var(--font-mono)',
                fontSize: 22,
                fontWeight: 700,
                color:
                  isFailureDemo && typed.length > 0
                    ? theme.dangerColor
                    : theme.textPrimary,
              }}
            >
              {typed}
              {cursorVisibleAtFrame(frame, fps, typingActive) && (
                <span style={{ color: theme.accentPrimary }}>|</span>
              )}
            </div>
          </div>

          <AnimatedArrow
            theme={theme}
            direction={isVertical ? 'down' : 'right'}
            length={isVertical ? 74 : isSquare ? 88 : 130}
            progress={arrow1Progress}
            showPacket={arrow1Progress > 0 && arrow1Progress < 1}
            packetLabel={enteredPassword}
            packetTone={isFailureDemo ? 'danger' : 'accent'}
          />

          {/* Server Hash & Compare */}
          <Server
            theme={theme}
            label="Auth Server"
            sublabel={
              isHashing
                ? 'Hashing login input...'
                : resultReady
                  ? isFailureDemo
                    ? 'Mismatch detected'
                    : 'Verified match'
                  : 'Never decrypts stored hash'
            }
            status={
              resultReady
                ? isFailureDemo
                  ? 'error'
                  : 'secure'
                : isHashing
                  ? 'processing'
                  : 'idle'
            }
            width={isVertical ? cardWidth : isSquare ? 450 : 540}
            minHeight={170}
            pulseProgress={hashProgress * 2}
          >
            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                gap: 8,
                padding: 12,
                borderRadius: 14,
                backgroundColor: theme.surfaceElevatedColor,
                border: `1px solid ${theme.surfaceBorderColor}`,
              }}
            >
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  fontSize: 14,
                }}
              >
                <span style={{ color: theme.textMuted, fontWeight: 600 }}>
                  Input Hash:
                </span>
                <span
                  style={{
                    fontFamily: 'var(--font-mono)',
                    fontWeight: 700,
                    color:
                      sceneTime >= 3.6 && isFailureDemo
                        ? theme.dangerColor
                        : theme.accentPrimary,
                  }}
                >
                  {computedHashText}
                </span>
              </div>

              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  fontSize: 14,
                  opacity: 0.35 + 0.65 * comparePhase,
                }}
              >
                <span
                  style={{
                    color: theme.textMuted,
                    fontWeight: 600,
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 6,
                  }}
                >
                  <DatabaseIcon size={14} /> Stored Hash:
                </span>
                <span
                  style={{
                    fontFamily: 'var(--font-mono)',
                    fontWeight: 700,
                    color: theme.accentSecondary,
                  }}
                >
                  {ILLUSTRATIVE_HASH}
                </span>
              </div>
            </div>
          </Server>
        </div>

        {/* Comparison & Outcome Banner */}
        <div
          style={{
            opacity: greenSafeOpacity(bannerOpacity, theme.isGreenScreen),
            transform: `scale(${resultReady ? 0.92 + 0.08 * resultSpring : 0.96})`,
            width: '100%',
            maxWidth: isVertical ? 820 : 1020,
            padding: isVertical ? '22px 28px' : '22px 38px',
            borderRadius: 24,
            backgroundColor: resultReady
              ? isFailureDemo
                ? theme.dangerBg
                : theme.successBg
              : theme.surfaceColor,
            border: `3px solid ${
              resultReady
                ? isFailureDemo
                  ? theme.dangerBorder
                  : theme.successBorder
                : theme.surfaceBorderColor
            }`,
            boxShadow: theme.shadow,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 20,
            flexWrap: 'wrap',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            {resultReady ? (
              isFailureDemo ? (
                <ShieldAlert size={38} color={theme.dangerColor} />
              ) : (
                <CheckCircle2 size={38} color={theme.successColor} />
              )
            ) : (
              <Lock size={34} color={theme.accentSecondary} />
            )}

            <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
              <span
                style={{
                  fontSize: isVertical ? 30 : 28,
                  fontWeight: 800,
                  color: resultReady
                    ? isFailureDemo
                      ? theme.dangerColor
                      : theme.successColor
                    : theme.textPrimary,
                  letterSpacing: '-0.02em',
                }}
              >
                {!resultReady
                  ? 'Comparing hashes...'
                  : isFailureDemo
                    ? 'Hashes Do Not Match · Login Failed'
                    : 'Hashes Match · Login Successful'}
              </span>
              <span
                style={{
                  fontSize: isVertical ? 20 : 19,
                  color: theme.textSecondary,
                  fontWeight: 500,
                }}
              >
                {!resultReady
                  ? 'Checking hash(input) against stored digest'
                  : isFailureDemo
                    ? `"${WRONG_PASSWORD}" produces a different hash — access denied.`
                    : 'Verified without ever storing or decrypting the password.'}
              </span>
            </div>
          </div>

          <div
            style={{
              padding: '10px 18px',
              borderRadius: 12,
              backgroundColor: theme.surfaceColor,
              border: `2px solid ${
                resultReady
                  ? isFailureDemo
                    ? theme.dangerBorder
                    : theme.successBorder
                  : theme.surfaceBorderColor
              }`,
              fontFamily: 'var(--font-mono)',
              fontSize: 22,
              fontWeight: 800,
              color: resultReady
                ? isFailureDemo
                  ? theme.dangerColor
                  : theme.successColor
                : theme.textSecondary,
            }}
          >
            {!resultReady
              ? 'hash === stored ?'
              : isFailureDemo
                ? 'hash ≠ stored'
                : 'hash === stored'}
          </div>
        </div>
      </div>
    </SceneFrame>
  );
}
