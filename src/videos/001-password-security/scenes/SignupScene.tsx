import {
  HelpCircle,
  KeyRound,
  Mail,
  MousePointerClick,
  ShieldQuestion,
  UserCheck,
} from 'lucide-react';
import { Easing, useCurrentFrame, useVideoConfig } from 'remotion';
import { CameraStage } from '../../../components/visuals/CameraStage';
import { Character, CharacterBubble } from '../../../components/visuals/characters';
import { Phone } from '../../../components/visuals/Phone';
import type { SceneRenderProps } from '../../../types/video';
import {
  clamp,
  cursorVisibleAtFrame,
  easeOutProgress,
  frameRangeProgress,
  greenSafeOpacity,
  springAt,
  typedSliceAtFrame,
} from '../../../utils/animation';
import {
  motionMaskedReveal,
  motionSceneTransition,
  motionSlideX,
  motionSpringEntrance,
} from '../../../utils/motionPresets';
import { DEMO_EMAIL, DEMO_PASSWORD } from '../assets/constants';
import { SceneFrame } from '../assets/SceneFrame';
import {
  getVoiceEnergyAtGlobalSec,
  PASSWORD_SECURITY_SCENE_STARTS,
} from '../assets/voiceoverData';

const SCENE_START = PASSWORD_SECURITY_SCENE_STARTS.accountCreation;

export function SignupScene({ aspectRatio, theme }: SceneRenderProps) {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const t = frame / fps;
  const isVertical = aspectRatio.id === '9:16';
  const isSquare = aspectRatio.id === '1:1';
  const speechEnergy = getVoiceEnergyAtGlobalSec(SCENE_START + t);

  const sceneEnv = motionSceneTransition(
    frame,
    fps,
    durationInFrames,
    theme.isGreenScreen,
  );
  const headerReveal = motionMaskedReveal(frame, fps, 0, 0.45, 'up');

  // Progressive component entrances aligned to 0.0s .. 9.5s enhanced voiceover
  const userIn = motionSpringEntrance(frame, fps, 0, 20, theme.isGreenScreen);
  const phoneIn = motionSpringEntrance(
    frame,
    fps,
    0.18,
    26,
    theme.isGreenScreen,
  );
  const thoughtBubbleSpring = springAt(frame, fps, 1.0, {
    damping: 13,
    stiffness: 170,
    mass: 0.8,
  });

  // Email typing: 1.55s - 2.95s ("Kya aapne kabhi socha hai,")
  const typedEmail = typedSliceAtFrame(DEMO_EMAIL, frame, fps, 1.55, 2.95);
  const emailActive = t >= 1.3 && t < 3.35;

  // Password typing: 3.8s - 5.5s ("ki jis app par aap account banate ho...")
  const typedPassword = typedSliceAtFrame(DEMO_PASSWORD, frame, fps, 3.8, 5.5);
  const passwordActive = t >= 3.45 && t < 7.6;
  const passwordSpotlight = frameRangeProgress(
    frame,
    fps,
    3.45,
    3.95,
    Easing.out(Easing.cubic),
  );

  // Developer cutaway slides in smoothly when narrator mentions developer (4.4s)
  const devIn = motionSlideX(
    frame,
    fps,
    4.4,
    0.45,
    36,
    theme.isGreenScreen,
  );
  const devSpring = springAt(frame, fps, 4.4, {
    damping: 14,
    stiffness: 165,
    mass: 0.85,
  });

  // Sign Up press: 7.8s - 8.2s ("...dekh sakta hai ya nahi.")
  const clickDown = frameRangeProgress(frame, fps, 7.8, 7.96);
  const clickUp = frameRangeProgress(frame, fps, 7.96, 8.2);
  const buttonScale = 1 - clickDown * 0.06 + clickUp * 0.06;
  const submitted = t >= 8.3;
  const submittedSpring = springAt(frame, fps, 8.3, {
    damping: 12,
    stiffness: 185,
    mass: 0.75,
  });

  // Camera motion every ~2-3s: subtle push -> widen for developer -> gentle end settle
  const pushIn = easeOutProgress(frame, fps, 1.0, 3.3) * 0.055;
  const widen = easeOutProgress(frame, fps, 4.3, 5.4) * 0.045;
  const endPush = easeOutProgress(frame, fps, 7.7, 9.2) * 0.035;
  const cameraZoom = 1 + pushIn - widen + endPush;
  const cameraPanX =
    (isVertical ? 0 : -12) * easeOutProgress(frame, fps, 4.3, 5.4);

  // Smooth pose transition on Alex: holdingPhone -> thinkingChin -> holdingPhone
  const toThink = frameRangeProgress(frame, fps, 0.95, 1.35);
  const backToPhone = frameRangeProgress(frame, fps, 3.25, 3.65);
  const userPose =
    t < 1.35
      ? 'thinkingChin'
      : t < 3.65
        ? 'holdingPhone'
        : 'holdingPhone';
  const userPrevPose =
    t < 1.35
      ? 'holdingPhone'
      : t < 3.65
        ? 'thinkingChin'
        : 'holdingPhone';
  const userTransP = t < 1.35 ? toThink : t < 3.65 ? backToPhone : 1;

  const userExpression = submitted
    ? 'curious'
    : t >= 3.45
      ? 'focused'
      : t >= 0.95
        ? 'thinking'
        : 'curious';

  const devExpression = t >= 7.8 ? 'explaining' : 'curious';

  const phoneWidth = isVertical ? 440 : isSquare ? 375 : 430;
  const phoneHeight = isVertical ? 675 : isSquare ? 585 : 655;
  const userSize = isVertical ? 210 : isSquare ? 190 : 235;
  const devSize = isVertical ? 185 : isSquare ? 170 : 210;

  const emailCursor = cursorVisibleAtFrame(frame, fps, emailActive);
  const passwordCursor = cursorVisibleAtFrame(frame, fps, passwordActive);

  const cursorArrowOpacity =
    t >= 7.35 && t <= 8.55
      ? clamp(
          frameRangeProgress(frame, fps, 7.35, 7.68) -
            frameRangeProgress(frame, fps, 8.2, 8.55),
        )
      : 0;

  return (
    <div style={{ width: '100%', height: '100%', ...sceneEnv }}>
      <SceneFrame
        aspectRatio={aspectRatio}
        theme={theme}
        badgeText="Scene 1 · Account Creation"
        title="Can developers see your password?"
        subtitle="The story starts the moment you create an account."
        headerOpacity={1}
      >
        <div style={{ width: '100%', height: '100%', ...headerReveal }}>
          <CameraStage zoom={cameraZoom} panX={cameraPanX}>
            <div
              style={{
                width: '100%',
                height: '100%',
                display: 'flex',
                flexDirection: isVertical ? 'column' : 'row',
                alignItems: 'center',
                justifyContent: 'center',
                gap: isVertical ? 24 : 36,
                position: 'relative',
              }}
            >
              {/* Alex (App User) */}
              <div
                style={{
                  order: isVertical ? 2 : 1,
                  display: 'flex',
                  flexDirection: isVertical ? 'row' : 'column',
                  alignItems: 'center',
                  gap: isVertical ? 22 : 14,
                  ...userIn,
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: 8,
                  }}
                >
                  {t >= 1.0 && t < 4.25 && (
                    <CharacterBubble
                      theme={theme}
                      tone="accent"
                      opacity={
                        thoughtBubbleSpring *
                        (1 - frameRangeProgress(frame, fps, 3.9, 4.25))
                      }
                      scale={0.78 + thoughtBubbleSpring * 0.22}
                    >
                      <HelpCircle size={19} color={theme.accentPrimary} />
                      <span>Who sees my password?</span>
                    </CharacterBubble>
                  )}

                  <Character
                    role="user"
                    theme={theme}
                    posture="standing"
                    expression={userExpression}
                    pose={userPose}
                    previousPose={userPrevPose}
                    transitionProgress={userTransP}
                    lookAt={t >= 4.5 ? 'right' : 'down'}
                    headTiltDeg={t >= 1.0 && t < 3.4 ? -6 : submitted ? 4 : 0}
                    speechEnergy={speechEnergy * 0.45}
                    blinkSeedOffset={0.4}
                    size={userSize}
                    withBackdropRing
                    roleTag="Alex · User"
                  />
                </div>

                {/* Vertical Developer Cutaway */}
                {isVertical && devSpring > 0.02 && (
                  <div
                    style={{
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      gap: 8,
                      ...devIn,
                    }}
                  >
                    <CharacterBubble
                      theme={theme}
                      tone="neutral"
                      opacity={devSpring}
                      scale={0.8 + devSpring * 0.2}
                    >
                      <ShieldQuestion size={19} color={theme.accentSecondary} />
                      <span>Can I read it?</span>
                    </CharacterBubble>
                    <Character
                      role="developer"
                      theme={theme}
                      posture="standing"
                      expression={devExpression}
                      pose="peeking"
                      lookAt="left"
                      headTiltDeg={-5}
                      speechEnergy={speechEnergy * 0.65}
                      blinkSeedOffset={1.9}
                      size={devSize}
                      facing="left"
                      withBackdropRing
                      roleTag="Developer"
                    />
                  </div>
                )}
              </div>

              {/* Center Mobile Signup Interface */}
              <div
                style={{
                  order: isVertical ? 1 : 2,
                  ...phoneIn,
                  position: 'relative',
                  flexShrink: 0,
                }}
              >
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
                      gap: 14,
                    }}
                  >
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                      <span
                        style={{
                          fontSize: 27,
                          fontWeight: 800,
                          letterSpacing: '-0.02em',
                          color: theme.textPrimary,
                        }}
                      >
                        Create account
                      </span>
                      <span style={{ fontSize: 16, color: theme.textMuted }}>
                        Sign up to get started
                      </span>
                    </div>

                    {/* Email Input */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>
                      <label
                        style={{
                          fontSize: 15,
                          fontWeight: 600,
                          color: theme.textSecondary,
                        }}
                      >
                        Email address
                      </label>
                      <div
                        style={{
                          height: 58,
                          borderRadius: 15,
                          backgroundColor: theme.surfaceElevatedColor,
                          border: `2px solid ${
                            emailActive ? theme.accentPrimary : theme.surfaceBorderColor
                          }`,
                          padding: '0 15px',
                          display: 'flex',
                          alignItems: 'center',
                          gap: 10,
                        }}
                      >
                        <Mail size={19} color={theme.textMuted} />
                        <span
                          style={{
                            fontFamily: 'var(--font-mono)',
                            fontSize: 19,
                            fontWeight: 600,
                            color: typedEmail ? theme.textPrimary : theme.textMuted,
                          }}
                        >
                          {typedEmail || 'alex@example.com'}
                          {emailCursor && (
                            <span style={{ color: theme.accentPrimary }}>|</span>
                          )}
                        </span>
                      </div>
                    </div>

                    {/* Visually Prominent Password Input */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>
                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                        }}
                      >
                        <label
                          style={{
                            fontSize: 15,
                            fontWeight: 700,
                            color:
                              passwordSpotlight > 0.2
                                ? theme.accentPrimary
                                : theme.textSecondary,
                          }}
                        >
                          Password
                        </label>
                        <span
                          style={{
                            fontSize: 13,
                            fontWeight: 700,
                            color: theme.accentPrimary,
                            opacity: greenSafeOpacity(
                              passwordSpotlight,
                              theme.isGreenScreen,
                            ),
                          }}
                        >
                          Plain input
                        </span>
                      </div>

                      <div
                        style={{
                          height: 70,
                          borderRadius: 18,
                          backgroundColor:
                            passwordSpotlight > 0.25
                              ? theme.accentBg
                              : theme.surfaceElevatedColor,
                          border: `3px solid ${
                            passwordSpotlight > 0.1
                              ? theme.accentPrimary
                              : theme.surfaceBorderColor
                          }`,
                          padding: '0 17px',
                          display: 'flex',
                          alignItems: 'center',
                          gap: 12,
                          transform: `scale(${1 + passwordSpotlight * 0.025})`,
                        }}
                      >
                        <KeyRound
                          size={22}
                          color={
                            passwordSpotlight > 0.2
                              ? theme.accentPrimary
                              : theme.textMuted
                          }
                        />
                        <span
                          style={{
                            fontFamily: 'var(--font-mono)',
                            fontSize: 27,
                            fontWeight: 800,
                            letterSpacing: '0.02em',
                            color: typedPassword ? theme.textPrimary : theme.textMuted,
                          }}
                        >
                          {typedPassword || '••••••••'}
                          {passwordCursor && (
                            <span style={{ color: theme.accentPrimary }}>|</span>
                          )}
                        </span>
                      </div>
                    </div>

                    {/* Sign Up Button */}
                    <div style={{ position: 'relative', marginTop: 4 }}>
                      <div
                        style={{
                          height: 60,
                          borderRadius: 16,
                          backgroundColor: submitted
                            ? theme.accentSecondary
                            : theme.accentPrimary,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          gap: 10,
                          color: '#FFFFFF',
                          fontSize: 21,
                          fontWeight: 700,
                          transform: `scale(${buttonScale})`,
                        }}
                      >
                        {submitted ? (
                          <>
                            <UserCheck size={22} />
                            <span>Account created</span>
                          </>
                        ) : (
                          <span>Sign Up</span>
                        )}
                      </div>

                      {cursorArrowOpacity > 0.02 && (
                        <div
                          style={{
                            position: 'absolute',
                            right: 26,
                            bottom: -16,
                            opacity: greenSafeOpacity(
                              cursorArrowOpacity,
                              theme.isGreenScreen,
                            ),
                            transform: `scale(${buttonScale})`,
                            backgroundColor: theme.surfaceColor,
                            borderRadius: 999,
                            padding: 6,
                            border: `2px solid ${theme.surfaceBorderColor}`,
                          }}
                        >
                          <MousePointerClick size={24} color={theme.textPrimary} />
                        </div>
                      )}
                    </div>

                    {submitted && (
                      <div
                        style={{
                          alignSelf: 'center',
                          padding: '7px 14px',
                          borderRadius: 999,
                          backgroundColor: theme.accentBg,
                          border: `1.5px solid ${theme.accentBorder}`,
                          color: theme.accentPrimary,
                          fontSize: 15,
                          fontWeight: 700,
                          opacity: greenSafeOpacity(
                            submittedSpring,
                            theme.isGreenScreen,
                          ),
                          transform: `scale(${0.86 + submittedSpring * 0.14})`,
                        }}
                      >
                        Sending to server…
                      </div>
                    )}
                  </div>
                </Phone>
              </div>

              {/* Side Developer Cutaway for 16:9 / 1:1 */}
              {!isVertical && devSpring > 0.02 && (
                <div
                  style={{
                    order: 3,
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: 14,
                    ...devIn,
                  }}
                >
                  <CharacterBubble
                    theme={theme}
                    tone="neutral"
                    opacity={devSpring}
                    scale={0.8 + devSpring * 0.2}
                  >
                    <ShieldQuestion size={19} color={theme.accentSecondary} />
                    <span>Can developer see it?</span>
                  </CharacterBubble>

                  <Character
                    role="developer"
                    theme={theme}
                    posture="standing"
                    expression={devExpression}
                    pose="peeking"
                    lookAt="left"
                    headTiltDeg={-6}
                    speechEnergy={speechEnergy * 0.65}
                    blinkSeedOffset={1.9}
                    size={userSize}
                    facing="left"
                    withBackdropRing
                    roleTag="Developer"
                  />
                </div>
              )}
            </div>
          </CameraStage>
        </div>
      </SceneFrame>
    </div>
  );
}
