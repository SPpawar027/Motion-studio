import {
  CheckCircle2,
  KeyRound,
  Lock,
  ShieldCheck,
  ShieldX,
  UserCheck,
  XCircle,
} from 'lucide-react';
import { Easing, interpolate, useCurrentFrame, useVideoConfig } from 'remotion';
import { AnimatedArrow } from '../../../components/visuals/AnimatedArrow';
import { CameraStage } from '../../../components/visuals/CameraStage';
import { Character, CharacterBubble } from '../../../components/visuals/characters';
import { Database } from '../../../components/visuals/Database';
import { Server } from '../../../components/visuals/Server';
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
  motionScaleReveal,
  motionSceneTransition,
  motionSlideUp,
  motionSpringEntrance,
} from '../../../utils/motionPresets';
import {
  DEMO_PASSWORD,
  ILLUSTRATIVE_HASH_SHORT,
  ILLUSTRATIVE_WRONG_HASH_SHORT,
  WRONG_PASSWORD,
} from '../assets/constants';
import { SceneFrame } from '../assets/SceneFrame';
import {
  getVoiceEnergyAtGlobalSec,
  PASSWORD_SECURITY_SCENE_STARTS,
} from '../assets/voiceoverData';

const SCENE_START = PASSWORD_SECURITY_SCENE_STARTS.loginVerification;

export function LoginScene({ aspectRatio, theme, options }: SceneRenderProps) {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const t = frame / fps;
  const isVertical = aspectRatio.id === '9:16';
  const isSquare = aspectRatio.id === '1:1';
  const speechEnergy = getVoiceEnergyAtGlobalSec(SCENE_START + t);

  const isFailure = options.loginOutcome === 'failure';
  const enteredPassword = isFailure ? WRONG_PASSWORD : DEMO_PASSWORD;
  const computedHash = isFailure
    ? ILLUSTRATIVE_WRONG_HASH_SHORT
    : ILLUSTRATIVE_HASH_SHORT;

  const sceneEnv = motionSceneTransition(
    frame,
    fps,
    durationInFrames,
    theme.isGreenScreen,
  );

  // Beat timings aligned to 0.0s .. 16.5s (30.5s .. 47.0s global)
  const userIn = motionSpringEntrance(frame, fps, 0, 20, theme.isGreenScreen);
  const loginCardIn = motionSpringEntrance(
    frame,
    fps,
    0.1,
    18,
    theme.isGreenScreen,
  );

  // 0.4s - 1.75s: Typing password ("Aur jab aap dobara login karte ho,")
  const typed = typedSliceAtFrame(enteredPassword, frame, fps, 0.4, 1.75);
  const inputActive = t >= 0.3 && t < 2.2;
  const cursorOn = cursorVisibleAtFrame(frame, fps, inputActive);

  // 1.85s - 2.15s: Log In button tap
  const clickDown = frameRangeProgress(frame, fps, 1.82, 1.96);
  const clickUp = frameRangeProgress(frame, fps, 1.96, 2.15);
  const loginBtnScale = 1 - clickDown * 0.06 + clickUp * 0.06;

  // 2.2s+: Progressive Server + Developer verification reveal
  const showServer = t >= 2.2;
  const serverIn = motionSlideUp(frame, fps, 2.2, 0.42, 22, theme.isGreenScreen);
  const devIn = motionSpringEntrance(frame, fps, 2.4, 18, theme.isGreenScreen);
  const devReveal = springAt(frame, fps, 2.4, {
    damping: 14,
    stiffness: 155,
    mass: 0.85,
  });

  // 2.5s - 3.9s: Entered password flies to Server
  const arrowProgress = frameRangeProgress(
    frame,
    fps,
    2.5,
    3.9,
    Easing.inOut(Easing.cubic),
  );

  // 4.0s - 6.1s: Server re-hashes entered password
  const hashProgress = frameRangeProgress(
    frame,
    fps,
    4.0,
    6.1,
    Easing.inOut(Easing.cubic),
  );
  const hashingActive = t >= 3.95 && t < 6.15;
  const hashReady = t >= 6.15;

  // 4.5s: Stored DB reference enters progressively
  const showDb = t >= 4.5;
  const dbIn = motionScaleReveal(frame, fps, 4.5, 0.4, 0.9, theme.isGreenScreen);

  // 6.2s - 8.6s: Side-by-side hash verification comparison
  const comparePhase = frameRangeProgress(
    frame,
    fps,
    6.2,
    8.6,
    Easing.inOut(Easing.cubic),
  );

  // 8.9s - 11.4s: Highlight "Original never stored!"
  const zeroPlaintextHighlight =
    t >= 8.9 && t < 11.6
      ? clamp(
          frameRangeProgress(frame, fps, 8.9, 9.35) -
            frameRangeProgress(frame, fps, 11.2, 11.6),
        )
      : 0;

  // 11.5s+: Result locks in
  const resultReady = t >= 11.5;
  const resultSpring = springAt(frame, fps, 11.5, {
    damping: 12,
    stiffness: 185,
    mass: 0.78,
  });

  // Dynamic camera: Close on Alex login -> widen for pipeline -> gentle finale settle
  const widen = easeOutProgress(frame, fps, 2.2, 3.3) * 0.065;
  const finaleSettle = easeOutProgress(frame, fps, 11.4, 12.8) * 0.035;
  const cameraZoom = 1.065 - widen + finaleSettle;
  const cameraPanY = isVertical
    ? 18 * (1 - easeOutProgress(frame, fps, 2.2, 3.3))
    : 0;

  const toneColor = isFailure ? theme.dangerColor : theme.successColor;
  const toneBg = isFailure ? theme.dangerBg : theme.successBg;
  const toneBorder = isFailure ? theme.dangerBorder : theme.successBorder;

  // Smooth pose transitions on Alex & Developer
  const alexResultBlend = frameRangeProgress(frame, fps, 11.45, 11.85);
  const alexPose = resultReady ? (isFailure ? 'shrug' : 'thumbsUp') : 'holdingPhone';
  const alexPrevPose = resultReady ? 'holdingPhone' : 'holdingPhone';
  const alexTransP = resultReady ? alexResultBlend : 1;

  const alexExpression = resultReady
    ? isFailure
      ? 'surprised'
      : 'happy'
    : t >= 2.4
      ? 'curious'
      : 'focused';

  const devFinalPose = resultReady
    ? isFailure
      ? 'stopHand'
      : 'thumbsUp'
    : t >= 8.8
      ? 'pointingUp'
      : 'presenting';
  const devPrevPose = resultReady
    ? 'pointingUp'
    : t >= 8.8
      ? 'presenting'
      : 'presenting';
  const devTransP = resultReady
    ? alexResultBlend
    : t >= 8.8
      ? frameRangeProgress(frame, fps, 8.75, 9.15)
      : 1;

  const devExpression = resultReady
    ? isFailure
      ? 'alert'
      : 'relieved'
    : t >= 8.8
      ? 'explaining'
      : 'focused';

  const cardWidth = isVertical ? 600 : isSquare ? 415 : 445;
  const charSize = isVertical ? 175 : isSquare ? 165 : 205;

  return (
    <div style={{ width: '100%', height: '100%', ...sceneEnv }}>
      <SceneFrame
        aspectRatio={aspectRatio}
        theme={theme}
        badgeText="Scene 4 · Login Verification"
        badgeTone={isFailure && resultReady ? 'danger' : 'secure'}
        title="Verify without decrypting."
        subtitle="The server hashes your input and compares it against the stored hash."
      >
        <CameraStage zoom={cameraZoom} panY={cameraPanY}>
          <div
            style={{
              width: '100%',
              height: '100%',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              gap: isVertical ? 14 : 18,
            }}
          >
            <div
              style={{
                display: 'flex',
                flexDirection: isVertical ? 'column' : 'row',
                alignItems: 'center',
                justifyContent: 'center',
                gap: isVertical ? 12 : 26,
                width: '100%',
              }}
            >
              {/* Characters Bookend */}
              <div
                style={{
                  display: 'flex',
                  flexDirection: isVertical ? 'row' : 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: isVertical ? 28 : 16,
                  flexShrink: 0,
                }}
              >
                {/* Alex */}
                <div
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: 6,
                    ...userIn,
                  }}
                >
                  {resultReady && !isFailure && (
                    <CharacterBubble
                      theme={theme}
                      tone="accent"
                      opacity={resultSpring}
                      scale={0.8 + resultSpring * 0.2}
                    >
                      <UserCheck size={17} color={theme.successColor} />
                      <span>Logged in!</span>
                    </CharacterBubble>
                  )}
                  {resultReady && isFailure && (
                    <CharacterBubble
                      theme={theme}
                      tone="danger"
                      opacity={resultSpring}
                      scale={0.8 + resultSpring * 0.2}
                    >
                      <XCircle size={17} color={theme.dangerColor} />
                      <span>Wrong password!</span>
                    </CharacterBubble>
                  )}

                  <Character
                    role="user"
                    theme={theme}
                    posture="standing"
                    expression={alexExpression}
                    pose={alexPose}
                    previousPose={alexPrevPose}
                    transitionProgress={alexTransP}
                    lookAt={resultReady ? 'center' : 'right'}
                    headTiltDeg={resultReady && !isFailure ? 4 : 0}
                    speechEnergy={speechEnergy * 0.45}
                    blinkSeedOffset={0.6}
                    size={charSize}
                    withBackdropRing
                    roleTag="Alex"
                  />
                </div>

                {/* Developer */}
                {devReveal > 0.02 && (
                  <div
                    style={{
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      gap: 6,
                      ...devIn,
                    }}
                  >
                    {zeroPlaintextHighlight > 0.15 && !resultReady && (
                      <CharacterBubble
                        theme={theme}
                        tone="accent"
                        opacity={zeroPlaintextHighlight}
                      >
                        <Lock size={16} color={theme.accentSecondary} />
                        <span>Original never stored!</span>
                      </CharacterBubble>
                    )}

                    <Character
                      role="developer"
                      theme={theme}
                      posture="standing"
                      expression={devExpression}
                      pose={devFinalPose}
                      previousPose={devPrevPose}
                      transitionProgress={devTransP}
                      lookAt={resultReady ? 'center' : 'left'}
                      speechEnergy={speechEnergy * 0.65}
                      blinkSeedOffset={2.2}
                      size={charSize}
                      facing={isVertical ? 'left' : 'right'}
                      withBackdropRing
                      roleTag="Developer"
                    />
                  </div>
                )}
              </div>

              {/* Technical Verification Stack */}
              <div
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: isVertical ? 10 : 12,
                }}
              >
                {/* Login Attempt Card */}
                <div
                  style={{
                    width: cardWidth,
                    borderRadius: 20,
                    backgroundColor: theme.surfaceColor,
                    border: `2px solid ${
                      inputActive ? theme.accentBorder : theme.surfaceBorderColor
                    }`,
                    boxShadow: theme.shadow,
                    padding: '14px 18px',
                    boxSizing: 'border-box',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 14,
                    ...loginCardIn,
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <div
                      style={{
                        width: 40,
                        height: 40,
                        borderRadius: 12,
                        backgroundColor: theme.accentBg,
                        border: `1px solid ${theme.accentBorder}`,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      <KeyRound size={19} color={theme.accentPrimary} />
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column' }}>
                      <span style={{ fontSize: 13, color: theme.textMuted }}>
                        Login Attempt
                      </span>
                      <span
                        style={{
                          fontFamily: 'var(--font-mono)',
                          fontSize: 22,
                          fontWeight: 800,
                          color: isFailure ? theme.dangerColor : theme.textPrimary,
                        }}
                      >
                        {typed || '••••••••'}
                        {cursorOn && (
                          <span style={{ color: theme.accentPrimary }}>|</span>
                        )}
                      </span>
                    </div>
                  </div>

                  <div
                    style={{
                      padding: '9px 18px',
                      borderRadius: 12,
                      backgroundColor: theme.accentPrimary,
                      color: '#FFFFFF',
                      fontSize: 16,
                      fontWeight: 700,
                      transform: `scale(${loginBtnScale})`,
                    }}
                  >
                    Log In
                  </div>
                </div>

                {showServer && (
                  <>
                    <AnimatedArrow
                      theme={theme}
                      direction="down"
                      length={isVertical ? 40 : 46}
                      progress={arrowProgress}
                      packetLabel={enteredPassword}
                      packetTone={isFailure ? 'danger' : 'accent'}
                    />

                    <div style={serverIn}>
                      <Server
                        theme={theme}
                        label="Server Verification"
                        sublabel="Hash input & compare directly (zero decryption)"
                        status={
                          resultReady
                            ? isFailure
                              ? 'error'
                              : 'secure'
                            : hashingActive
                              ? 'processing'
                              : 'idle'
                        }
                        width={cardWidth}
                        minHeight={isVertical ? 196 : 202}
                        pulseProgress={t * 2}
                      >
                        <div
                          style={{
                            display: 'grid',
                            gridTemplateColumns: '1fr 1fr',
                            gap: 12,
                          }}
                        >
                          <div
                            style={{
                              borderRadius: 14,
                              backgroundColor: theme.surfaceElevatedColor,
                              border: `2px solid ${
                                resultReady
                                  ? toneBorder
                                  : hashReady
                                    ? theme.accentBorder
                                    : theme.surfaceBorderColor
                              }`,
                              padding: '10px 13px',
                              display: 'flex',
                              flexDirection: 'column',
                              gap: 4,
                            }}
                          >
                            <span
                              style={{
                                fontSize: 13,
                                fontWeight: 600,
                                color: theme.textMuted,
                              }}
                            >
                              Input Hash
                            </span>
                            <span
                              style={{
                                fontFamily: 'var(--font-mono)',
                                fontSize: 15.5,
                                fontWeight: 800,
                                color: hashReady
                                  ? isFailure
                                    ? theme.dangerColor
                                    : theme.accentSecondary
                                  : theme.textMuted,
                              }}
                            >
                              {t < 3.95
                                ? 'waiting...'
                                : hashingActive
                                  ? `hashing ${Math.round(hashProgress * 100)}%`
                                  : computedHash}
                            </span>
                          </div>

                          <div
                            style={{
                              borderRadius: 14,
                              backgroundColor:
                                zeroPlaintextHighlight > 0.2
                                  ? theme.accentBg
                                  : theme.surfaceElevatedColor,
                              border: `2px solid ${
                                resultReady
                                  ? toneBorder
                                  : zeroPlaintextHighlight > 0.2
                                    ? theme.accentPrimary
                                    : theme.surfaceBorderColor
                              }`,
                              padding: '10px 13px',
                              display: 'flex',
                              flexDirection: 'column',
                              gap: 4,
                            }}
                          >
                            <span
                              style={{
                                fontSize: 13,
                                fontWeight: 600,
                                color: theme.textMuted,
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: 5,
                              }}
                            >
                              <Lock size={12} color={theme.accentSecondary} />
                              Stored Hash
                            </span>
                            <span
                              style={{
                                fontFamily: 'var(--font-mono)',
                                fontSize: 15.5,
                                fontWeight: 800,
                                color: theme.accentSecondary,
                              }}
                            >
                              {ILLUSTRATIVE_HASH_SHORT}
                            </span>
                          </div>
                        </div>

                        <div
                          style={{
                            borderRadius: 12,
                            backgroundColor: resultReady
                              ? toneBg
                              : theme.surfaceElevatedColor,
                            border: `2px solid ${
                              resultReady ? toneBorder : theme.surfaceBorderColor
                            }`,
                            padding: '10px 14px',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            gap: 10,
                            transform: `scale(${
                              1 +
                              (t >= 6.2 && !resultReady
                                ? Math.sin(comparePhase * Math.PI * 3) * 0.02
                                : 0)
                            })`,
                          }}
                        >
                          {resultReady ? (
                            isFailure ? (
                              <>
                                <XCircle size={20} color={theme.dangerColor} />
                                <span
                                  style={{
                                    fontFamily: 'var(--font-mono)',
                                    fontSize: 15.5,
                                    fontWeight: 800,
                                    color: theme.dangerColor,
                                  }}
                                >
                                  Hashes do not match
                                </span>
                              </>
                            ) : (
                              <>
                                <CheckCircle2 size={20} color={theme.successColor} />
                                <span
                                  style={{
                                    fontFamily: 'var(--font-mono)',
                                    fontSize: 15.5,
                                    fontWeight: 800,
                                    color: theme.successColor,
                                  }}
                                >
                                  Match! Hash === Stored Hash
                                </span>
                              </>
                            )
                          ) : (
                            <span
                              style={{
                                fontFamily: 'var(--font-mono)',
                                fontSize: 14.5,
                                fontWeight: 600,
                                color: theme.textMuted,
                              }}
                            >
                              {t >= 6.2
                                ? 'Comparing stored hash vs input hash…'
                                : 'No decryption needed'}
                            </span>
                          )}
                        </div>
                      </Server>
                    </div>
                  </>
                )}

                {showDb && (
                  <div style={dbIn}>
                    <Database
                      theme={theme}
                      label="Database (No Plaintext)"
                      tableName="users"
                      tone="secure"
                      width={cardWidth}
                      minHeight={102}
                    >
                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          fontFamily: 'var(--font-mono)',
                          fontSize: 14.5,
                          color: theme.textSecondary,
                        }}
                      >
                        <span>stored_hash: {ILLUSTRATIVE_HASH_SHORT}</span>
                        <span
                          style={{
                            color: theme.accentSecondary,
                            fontWeight: 700,
                            opacity: greenSafeOpacity(
                              interpolate(zeroPlaintextHighlight, [0, 1], [0.78, 1]),
                              theme.isGreenScreen,
                            ),
                          }}
                        >
                          Read-only check
                        </span>
                      </div>
                    </Database>
                  </div>
                )}
              </div>
            </div>

            {resultReady && (
              <div
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 12,
                  padding: '12px 24px',
                  borderRadius: 999,
                  backgroundColor: toneBg,
                  border: `2px solid ${toneBorder}`,
                  boxShadow: theme.shadow,
                  opacity: greenSafeOpacity(resultSpring, theme.isGreenScreen),
                  transform: `translateY(${(1 - resultSpring) * 14}px) scale(${0.92 + resultSpring * 0.08})`,
                }}
              >
                {isFailure ? (
                  <ShieldX size={23} color={toneColor} />
                ) : (
                  <ShieldCheck size={23} color={toneColor} />
                )}
                <span
                  style={{
                    fontSize: isVertical ? 22 : 21,
                    fontWeight: 800,
                    color: toneColor,
                  }}
                >
                  {isFailure
                    ? 'Login rejected — hashes do not match.'
                    : 'Verified! Your password was never stored.'}
                </span>
              </div>
            )}
          </div>
        </CameraStage>
      </SceneFrame>
    </div>
  );
}
