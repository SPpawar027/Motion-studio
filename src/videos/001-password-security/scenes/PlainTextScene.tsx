import { AlertTriangle, Eye, Hand, Smartphone, Unlock } from 'lucide-react';
import { Easing, useCurrentFrame, useVideoConfig } from 'remotion';
import { AnimatedArrow } from '../../../components/visuals/AnimatedArrow';
import { CameraStage } from '../../../components/visuals/CameraStage';
import { Character, CharacterBubble } from '../../../components/visuals/characters';
import { Database } from '../../../components/visuals/Database';
import { Server } from '../../../components/visuals/Server';
import type { SceneRenderProps } from '../../../types/video';
import {
  clamp,
  easeOutProgress,
  frameRangeProgress,
  greenSafeOpacity,
  springAt,
} from '../../../utils/animation';
import {
  motionScaleReveal,
  motionSceneTransition,
  motionSlideUp,
  motionSlideX,
  motionSpringEntrance,
} from '../../../utils/motionPresets';
import { DEMO_EMAIL, DEMO_PASSWORD } from '../assets/constants';
import { SceneFrame } from '../assets/SceneFrame';
import {
  getVoiceEnergyAtGlobalSec,
  PASSWORD_SECURITY_SCENE_STARTS,
} from '../assets/voiceoverData';

const SCENE_START = PASSWORD_SECURITY_SCENE_STARTS.insecureStorage;

export function PlainTextScene({ aspectRatio, theme }: SceneRenderProps) {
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

  // Progressive 10-step reveal aligned to 0.0s .. 8.0s enhanced narration:
  // 1. Developer seated at desk with laptop facing him (0.0s)
  const devIn = motionSpringEntrance(frame, fps, 0, 18, theme.isGreenScreen);

  // 2. App Input reveals when narration says "Agar developer password..." (0.95s)
  const showAppInput = t >= 0.9;
  const appInputAnim = motionSlideX(
    frame,
    fps,
    0.9,
    0.42,
    -30,
    theme.isGreenScreen,
  );

  // 3. API Server reveals when mentioned (1.75s) + Password travels App -> Server (2.05s..3.05s)
  const showServer = t >= 1.75;
  const serverAnim = motionSlideUp(
    frame,
    fps,
    1.75,
    0.42,
    24,
    theme.isGreenScreen,
  );
  const arrow1Progress = frameRangeProgress(
    frame,
    fps,
    2.05,
    3.05,
    Easing.inOut(Easing.cubic),
  );
  const serverActive = clamp(
    frameRangeProgress(frame, fps, 2.95, 3.3) -
      frameRangeProgress(frame, fps, 3.85, 4.15),
  );

  // 4. Database reveals when "database mein save karta hai" is spoken (2.95s) + Password travels to DB (3.25s..4.2s)
  const showDatabase = t >= 2.95;
  const dbAnim = motionScaleReveal(
    frame,
    fps,
    2.95,
    0.42,
    0.88,
    theme.isGreenScreen,
  );
  const arrow2Progress = frameRangeProgress(
    frame,
    fps,
    3.25,
    4.2,
    Easing.inOut(Easing.cubic),
  );

  // 5. Exposed password & developer surprised reaction (4.25s)
  const dbStored = t >= 4.25;
  const warningSpring = springAt(frame, fps, 4.3, {
    damping: 12,
    stiffness: 180,
    mass: 0.78,
  });

  // 6. "Lekin aisa nahi hai." Stop reaction & transition out (6.2s)
  const stopBeat = t >= 6.2;
  const stopSpring = springAt(frame, fps, 6.2, {
    damping: 13,
    stiffness: 185,
    mass: 0.75,
  });

  // Focus dimming on upstream cards when database plaintext exposure hits (4.25s..6.15s)
  const focusDim =
    !theme.isGreenScreen && t >= 4.3 && t < 6.2
      ? 1 - frameRangeProgress(frame, fps, 4.3, 4.8) * 0.48
      : 1;

  // Dynamic camera choreography every ~2.5s
  const widenForDiagram = easeOutProgress(frame, fps, 1.5, 2.8) * 0.04;
  const zoomToExposure = easeOutProgress(frame, fps, 4.2, 5.1) * 0.065;
  const pullForStop = easeOutProgress(frame, fps, 6.1, 6.9) * 0.05;
  const cameraZoom = 1.04 - widenForDiagram + zoomToExposure - pullForStop;
  const cameraPanY =
    (isVertical ? -16 : 0) * easeOutProgress(frame, fps, 4.2, 5.1) +
    (isVertical ? 14 : 0) * easeOutProgress(frame, fps, 6.1, 6.9);

  // Smooth seated pose transitions: typingLaptop -> presenting/surprised (4.25s) -> stopHand (6.2s)
  const reactBlend = frameRangeProgress(frame, fps, 4.2, 4.55);
  const stopBlend = frameRangeProgress(frame, fps, 6.15, 6.5);

  const devPose =
    t >= 6.15 ? 'stopHand' : t >= 4.2 ? 'presenting' : 'typingLaptop';
  const devPrevPose =
    t >= 6.15 ? 'presenting' : t >= 4.2 ? 'typingLaptop' : 'typingLaptop';
  const devTransP = t >= 6.15 ? stopBlend : t >= 4.2 ? reactBlend : 1;

  const devExpression = stopBeat
    ? 'alert'
    : dbStored
      ? 'surprised'
      : 'focused';
  const devLookAt = stopBeat
    ? 'center'
    : dbStored
      ? 'right'
      : 'down-right';
  const devHeadTilt = stopBeat ? -4 : dbStored ? -3 : 6;

  const shockShake =
    t >= 4.25 && t < 4.6
      ? Math.sin((t - 4.25) * 46) * (1 - (t - 4.25) / 0.35) * 3.5
      : 0;

  const cardWidth = isVertical ? 600 : isSquare ? 410 : 445;
  const devSize = isVertical ? 265 : isSquare ? 245 : 300;

  return (
    <div style={{ width: '100%', height: '100%', ...sceneEnv }}>
      <SceneFrame
        aspectRatio={aspectRatio}
        theme={theme}
        badgeText="Scene 2 · Insecure Approach"
        badgeTone="danger"
        title={stopBeat ? "Wait — secure apps don't do this!" : 'Saving Password Directly'}
        subtitle="If stored in plaintext, anyone with database access can read it."
      >
        <CameraStage zoom={cameraZoom} panX={shockShake} panY={cameraPanY}>
          <div
            style={{
              width: '100%',
              height: '100%',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              gap: isVertical ? 20 : 22,
            }}
          >
            <div
              style={{
                display: 'flex',
                flexDirection: isVertical ? 'column' : 'row',
                alignItems: 'center',
                justifyContent: 'center',
                gap: isVertical ? 14 : 34,
                width: '100%',
              }}
            >
              {/* Developer Seated Properly at Desk & Laptop (Screen Facing Developer!) */}
              <div
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: 8,
                  flexShrink: 0,
                  ...devIn,
                }}
              >
                {stopBeat ? (
                  <CharacterBubble
                    theme={theme}
                    tone="accent"
                    opacity={stopSpring}
                    scale={0.82 + stopSpring * 0.18}
                  >
                    <Hand size={19} color={theme.accentPrimary} />
                    <span>Not in modern apps!</span>
                  </CharacterBubble>
                ) : dbStored ? (
                  <CharacterBubble
                    theme={theme}
                    tone="danger"
                    opacity={warningSpring}
                    scale={0.82 + warningSpring * 0.18}
                  >
                    <Eye size={19} color={theme.dangerColor} />
                    <span>I can read &quot;{DEMO_PASSWORD}&quot;!</span>
                  </CharacterBubble>
                ) : null}

                <Character
                  role="developer"
                  theme={theme}
                  posture="sitting"
                  withDeskLaptop
                  expression={devExpression}
                  pose={devPose}
                  previousPose={devPrevPose}
                  transitionProgress={devTransP}
                  lookAt={devLookAt}
                  headTiltDeg={devHeadTilt}
                  speechEnergy={speechEnergy * 0.65}
                  blinkSeedOffset={0.9}
                  size={devSize}
                  roleTag="Developer Workspace"
                />
              </div>

              {/* Progressive Technical Pipeline (Components Appear Only When Spoken) */}
              <div
                style={{
                  display: 'flex',
                  flexDirection: isVertical || isSquare ? 'column' : 'row',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: isVertical ? 10 : 14,
                }}
              >
                {/* Step 2: App Input */}
                {showAppInput && (
                  <div
                    style={{
                      width: isVertical ? cardWidth : 235,
                      borderRadius: 20,
                      backgroundColor: theme.surfaceColor,
                      border: `2px solid ${theme.surfaceBorderColor}`,
                      padding: '13px 17px',
                      boxShadow: theme.shadow,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: 10,
                      ...appInputAnim,
                      opacity: Math.min(
                        appInputAnim.opacity === undefined
                          ? 1
                          : Number(appInputAnim.opacity),
                        focusDim,
                      ),
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <div
                        style={{
                          width: 36,
                          height: 36,
                          borderRadius: 10,
                          backgroundColor: theme.accentBg,
                          border: `1px solid ${theme.accentBorder}`,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                        }}
                      >
                        <Smartphone size={18} color={theme.accentPrimary} />
                      </div>
                      <span
                        style={{
                          fontSize: 18,
                          fontWeight: 700,
                          color: theme.textPrimary,
                        }}
                      >
                        App Input
                      </span>
                    </div>
                    <span
                      style={{
                        fontFamily: 'var(--font-mono)',
                        fontSize: 18,
                        fontWeight: 700,
                        color: theme.accentPrimary,
                      }}
                    >
                      {DEMO_PASSWORD}
                    </span>
                  </div>
                )}

                {showServer && (
                  <>
                    <div style={{ opacity: focusDim }}>
                      <AnimatedArrow
                        theme={theme}
                        direction={isVertical || isSquare ? 'down' : 'right'}
                        length={isVertical ? 50 : 104}
                        progress={arrow1Progress}
                        packetLabel={DEMO_PASSWORD}
                        packetTone="danger"
                      />
                    </div>

                    {/* Step 3: API Server */}
                    <div
                      style={{
                        ...serverAnim,
                        opacity: Math.min(
                          serverAnim.opacity === undefined
                            ? 1
                            : Number(serverAnim.opacity),
                          focusDim,
                        ),
                      }}
                    >
                      <Server
                        theme={theme}
                        label="API Server"
                        sublabel="Forwards plaintext directly"
                        status={serverActive > 0.1 || dbStored ? 'warning' : 'idle'}
                        width={isVertical ? cardWidth : 300}
                        minHeight={isVertical ? 132 : 148}
                        pulseProgress={t * 1.8}
                      >
                        <div
                          style={{
                            borderRadius: 12,
                            backgroundColor: theme.surfaceElevatedColor,
                            border: `1.5px solid ${
                              serverActive > 0.1
                                ? theme.dangerBorder
                                : theme.surfaceBorderColor
                            }`,
                            padding: '9px 13px',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                          }}
                        >
                          <span style={{ fontSize: 14, color: theme.textMuted }}>
                            Action:
                          </span>
                          <span
                            style={{
                              fontFamily: 'var(--font-mono)',
                              fontSize: 15,
                              fontWeight: 700,
                              color:
                                serverActive > 0.1 || dbStored
                                  ? theme.dangerColor
                                  : theme.textSecondary,
                            }}
                          >
                            savePlaintext()
                          </span>
                        </div>
                      </Server>
                    </div>
                  </>
                )}

                {showDatabase && (
                  <>
                    <AnimatedArrow
                      theme={theme}
                      direction={isVertical || isSquare ? 'down' : 'right'}
                      length={isVertical ? 50 : 104}
                      progress={arrow2Progress}
                      packetLabel={DEMO_PASSWORD}
                      packetTone="danger"
                    />

                    {/* Step 4 & 5: Exposed Plaintext Database */}
                    <div style={dbAnim}>
                      <Database
                        theme={theme}
                        label="Database"
                        tableName="users"
                        tone={dbStored ? 'danger' : 'neutral'}
                        width={isVertical ? cardWidth : 335}
                        minHeight={isVertical ? 152 : 164}
                      >
                        <div
                          style={{
                            borderRadius: 14,
                            backgroundColor: dbStored
                              ? theme.dangerBg
                              : theme.surfaceElevatedColor,
                            border: `2px solid ${
                              dbStored
                                ? theme.dangerBorder
                                : theme.surfaceBorderColor
                            }`,
                            padding: '12px 15px',
                            display: 'flex',
                            flexDirection: 'column',
                            gap: 8,
                          }}
                        >
                          <div
                            style={{
                              display: 'flex',
                              justifyContent: 'space-between',
                              fontSize: 13,
                              fontFamily: 'var(--font-mono)',
                              color: theme.textMuted,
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
                              gap: 10,
                            }}
                          >
                            <span
                              style={{
                                fontFamily: 'var(--font-mono)',
                                fontSize: 15,
                                color: theme.textSecondary,
                              }}
                            >
                              {DEMO_EMAIL}
                            </span>
                            {dbStored ? (
                              <span
                                style={{
                                  display: 'inline-flex',
                                  alignItems: 'center',
                                  gap: 6,
                                  fontFamily: 'var(--font-mono)',
                                  fontSize: 21,
                                  fontWeight: 800,
                                  color: theme.dangerColor,
                                  textDecoration: stopBeat ? 'line-through' : 'none',
                                }}
                              >
                                <Unlock size={17} />
                                {DEMO_PASSWORD}
                              </span>
                            ) : (
                              <span
                                style={{
                                  fontFamily: 'var(--font-mono)',
                                  fontSize: 15,
                                  color: theme.textMuted,
                                }}
                              >
                                writing...
                              </span>
                            )}
                          </div>
                        </div>
                      </Database>
                    </div>
                  </>
                )}
              </div>
            </div>

            {/* Warning Banner */}
            {dbStored && (
              <div
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 12,
                  padding: '13px 26px',
                  borderRadius: 999,
                  backgroundColor: theme.dangerBg,
                  border: `2px solid ${theme.dangerBorder}`,
                  boxShadow: theme.shadow,
                  opacity: greenSafeOpacity(warningSpring, theme.isGreenScreen),
                  transform: `translateY(${(1 - warningSpring) * 14}px) scale(${0.92 + warningSpring * 0.08})`,
                }}
              >
                <AlertTriangle size={23} color={theme.dangerColor} />
                <span
                  style={{
                    fontSize: isVertical ? 25 : 23,
                    fontWeight: 800,
                    color: theme.dangerColor,
                  }}
                >
                  Your password is visible.
                </span>
              </div>
            )}
          </div>
        </CameraStage>
      </SceneFrame>
    </div>
  );
}
