import {
  CheckCircle2,
  Eye,
  KeyRound,
  Mail,
  MousePointerClick,
} from 'lucide-react';
import { interpolate, useCurrentFrame, useVideoConfig } from 'remotion';
import type { SceneRenderProps } from '../../../types/video';
import { Phone } from '../../../components/visuals/Phone';
import {
  cursorVisibleAtFrame,
  easeOutProgress,
  frameRangeProgress,
  greenSafeOpacity,
  springAt,
  typedSliceAtFrame,
} from '../../../utils/animation';
import { DEMO_EMAIL, DEMO_PASSWORD } from '../assets/constants';
import { SceneFrame } from '../assets/SceneFrame';

export function SignupScene({ aspectRatio, theme }: SceneRenderProps) {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sceneTime = frame / fps;

  const isVertical = aspectRatio.id === '9:16';
  const isSquare = aspectRatio.id === '1:1';

  const headerIn = easeOutProgress(frame, fps, 0, 0.35);
  const phoneIn = easeOutProgress(frame, fps, 0.1, 0.55);

  // Typing phases
  const typedEmail = typedSliceAtFrame(DEMO_EMAIL, frame, fps, 0.55, 1.75);
  const emailActive = sceneTime >= 0.5 && sceneTime < 1.85;

  const typedPassword = typedSliceAtFrame(
    DEMO_PASSWORD,
    frame,
    fps,
    1.9,
    3.2,
  );
  const passwordActive = sceneTime >= 1.85 && sceneTime < 3.45;

  // Prominent password spotlight card via Remotion spring()
  const spotlightSpring = springAt(frame, fps, 2.0, {
    damping: 13,
    stiffness: 170,
    mass: 0.8,
  });
  const spotlightOpacity = frameRangeProgress(frame, fps, 2.0, 2.35);

  // Click animation on Sign Up button
  const pointerTravel = easeOutProgress(frame, fps, 3.35, 3.75);
  const clickDip = interpolate(
    frame,
    [3.85 * fps, 4.0 * fps, 4.15 * fps],
    [0, 1, 0],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' },
  );
  const submitted = sceneTime >= 4.15;

  const phoneWidth = isVertical ? 470 : isSquare ? 410 : 450;
  const phoneHeight = isVertical ? 760 : isSquare ? 670 : 720;

  return (
    <SceneFrame
      aspectRatio={aspectRatio}
      theme={theme}
      badgeText="Scene 1 · Account Creation"
      badgeTone="accent"
      title="Can developers see your password?"
      subtitle="It starts the moment you type it into a signup form."
      headerOpacity={headerIn}
    >
      <div
        style={{
          width: '100%',
          display: 'flex',
          flexDirection: isVertical ? 'column' : 'row',
          alignItems: 'center',
          justifyContent: 'center',
          gap: isVertical ? 36 : isSquare ? 40 : 76,
          opacity: greenSafeOpacity(phoneIn, theme.isGreenScreen),
          transform: `translateY(${(1 - phoneIn) * 32}px)`,
        }}
      >
        {/* Mobile Signup Mockup */}
        <div style={{ position: 'relative', flexShrink: 0 }}>
          <Phone
            theme={theme}
            width={phoneWidth}
            height={phoneHeight}
            appTitle="Acme App"
          >
            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                height: '100%',
                gap: 20,
              }}
            >
              <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
                <div>
                  <h2
                    style={{
                      margin: 0,
                      fontSize: 30,
                      fontWeight: 800,
                      color: theme.textPrimary,
                      letterSpacing: '-0.02em',
                    }}
                  >
                    Create account
                  </h2>
                  <p
                    style={{
                      margin: '6px 0 0',
                      fontSize: 17,
                      color: theme.textMuted,
                    }}
                  >
                    Sign up to get started
                  </p>
                </div>

                {/* Email Input */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  <label
                    style={{
                      fontSize: 16,
                      fontWeight: 600,
                      color: theme.textSecondary,
                    }}
                  >
                    Email address
                  </label>
                  <div
                    style={{
                      height: 60,
                      borderRadius: 14,
                      backgroundColor: theme.surfaceElevatedColor,
                      border: `2px solid ${
                        emailActive
                          ? theme.accentPrimary
                          : theme.surfaceBorderColor
                      }`,
                      padding: '0 16px',
                      display: 'flex',
                      alignItems: 'center',
                      gap: 12,
                    }}
                  >
                    <Mail size={20} color={theme.textMuted} />
                    <span
                      style={{
                        fontSize: 21,
                        fontFamily: 'var(--font-mono)',
                        color: theme.textPrimary,
                      }}
                    >
                      {typedEmail}
                      {cursorVisibleAtFrame(frame, fps, emailActive) && (
                        <span style={{ color: theme.accentPrimary }}>|</span>
                      )}
                    </span>
                  </div>
                </div>

                {/* Password Input (visually prominent) */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                    }}
                  >
                    <label
                      style={{
                        fontSize: 16,
                        fontWeight: 700,
                        color:
                          passwordActive || typedPassword.length > 0
                            ? theme.accentPrimary
                            : theme.textSecondary,
                      }}
                    >
                      Password
                    </label>
                    <span
                      style={{
                        fontSize: 13,
                        fontWeight: 600,
                        color: theme.textMuted,
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 4,
                      }}
                    >
                      <Eye size={14} /> Visible
                    </span>
                  </div>
                  <div
                    style={{
                      height: 68,
                      borderRadius: 16,
                      backgroundColor:
                        typedPassword.length > 0
                          ? theme.accentBg
                          : theme.surfaceElevatedColor,
                      border: `3px solid ${
                        passwordActive || typedPassword.length > 0
                          ? theme.accentPrimary
                          : theme.surfaceBorderColor
                      }`,
                      padding: '0 16px',
                      display: 'flex',
                      alignItems: 'center',
                      gap: 12,
                    }}
                  >
                    <KeyRound size={22} color={theme.accentPrimary} />
                    <span
                      style={{
                        fontSize: 27,
                        fontWeight: 800,
                        fontFamily: 'var(--font-mono)',
                        color: theme.textPrimary,
                        letterSpacing: '0.02em',
                      }}
                    >
                      {typedPassword}
                      {cursorVisibleAtFrame(frame, fps, passwordActive) && (
                        <span style={{ color: theme.accentPrimary }}>|</span>
                      )}
                    </span>
                  </div>
                </div>
              </div>

              {/* Submit Button */}
              <div style={{ position: 'relative' }}>
                <div
                  style={{
                    height: 68,
                    borderRadius: 16,
                    backgroundColor: submitted
                      ? theme.accentSecondary
                      : theme.accentPrimary,
                    color: '#FFFFFF',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: 10,
                    fontSize: 23,
                    fontWeight: 700,
                    transform: `scale(${1 - clickDip * 0.06})`,
                  }}
                >
                  {submitted ? (
                    <>
                      <CheckCircle2 size={24} />
                      <span>Account Created</span>
                    </>
                  ) : (
                    <span>Sign Up</span>
                  )}
                </div>

                {/* Animated Click Indicator */}
                {sceneTime >= 3.35 && sceneTime < 4.55 && (
                  <div
                    style={{
                      position: 'absolute',
                      right: 36,
                      bottom: -14,
                      opacity: pointerTravel,
                      transform: `translate(${(1 - pointerTravel) * 48}px, ${
                        (1 - pointerTravel) * 48 + clickDip * 8
                      }px) scale(${1 - clickDip * 0.14})`,
                      width: 48,
                      height: 48,
                      borderRadius: '50%',
                      backgroundColor: theme.surfaceElevatedColor,
                      border: `2px solid ${theme.accentBorder}`,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      boxShadow: theme.shadow,
                    }}
                  >
                    <MousePointerClick size={24} color={theme.accentPrimary} />
                  </div>
                )}
              </div>
            </div>
          </Phone>
        </div>

        {/* Prominent Password Spotlight Card */}
        <div
          style={{
            opacity: greenSafeOpacity(spotlightOpacity, theme.isGreenScreen),
            transform: `scale(${0.86 + 0.14 * spotlightSpring})`,
            backgroundColor: theme.surfaceColor,
            border: `3px solid ${theme.accentPrimary}`,
            borderRadius: 28,
            padding: isVertical ? '24px 36px' : '32px 42px',
            boxShadow: theme.shadow,
            display: 'flex',
            flexDirection: 'column',
            alignItems: isVertical ? 'center' : 'flex-start',
            gap: 12,
            minWidth: isVertical ? 460 : isSquare ? 380 : 480,
          }}
        >
          <span
            style={{
              fontSize: 18,
              fontWeight: 700,
              letterSpacing: '0.08em',
              textTransform: 'uppercase',
              color: theme.accentPrimary,
            }}
          >
            Your Password
          </span>
          <div
            style={{
              fontSize: isVertical ? 54 : isSquare ? 46 : 58,
              fontWeight: 800,
              fontFamily: 'var(--font-mono)',
              color: theme.textPrimary,
              letterSpacing: '0.03em',
              lineHeight: 1.1,
            }}
          >
            {typedPassword || ' '}
          </div>
          <span
            style={{
              fontSize: 20,
              color: theme.textSecondary,
              fontWeight: 500,
            }}
          >
            {submitted
              ? 'Sent to the server on signup...'
              : 'Typed directly into the app'}
          </span>
        </div>
      </div>
    </SceneFrame>
  );
}
