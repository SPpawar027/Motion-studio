import {
  ArrowRight,
  Ban,
  CheckCircle2,
  Lock,
  RefreshCw,
  ShieldCheck,
  Sparkles,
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
import {
  DEMO_EMAIL,
  DEMO_PASSWORD,
  ILLUSTRATIVE_HASH,
  ILLUSTRATIVE_HASH_SHORT,
} from '../assets/constants';
import { SceneFrame } from '../assets/SceneFrame';
import {
  getVoiceEnergyAtGlobalSec,
  PASSWORD_SECURITY_SCENE_STARTS,
} from '../assets/voiceoverData';

const SCENE_START = PASSWORD_SECURITY_SCENE_STARTS.secureHashing;

const SCRAMBLE_FRAMES = [
  '$2b$12$a7X9qR...',
  '$2b$12$m4Z1pK...',
  '$2b$12$q8V2nJ...',
  '$2b$12$x5T7wL...',
  '$2b$12$c3M8yB...',
];

export function HashingScene({ aspectRatio, theme }: SceneRenderProps) {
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

  // Progressive disclosure across 0.0s .. 13.0s
  const devIn = motionSpringEntrance(frame, fps, 0, 18, theme.isGreenScreen);
  const inputIn = motionSlideX(frame, fps, 0.25, 0.4, -24, theme.isGreenScreen);
  const serverIn = motionSlideUp(frame, fps, 0.35, 0.42, 22, theme.isGreenScreen);

  // 0.6s - 1.75s: Password enters Auth Server
  const arrow1Progress = frameRangeProgress(
    frame,
    fps,
    0.6,
    1.75,
    Easing.inOut(Easing.cubic),
  );

  // 1.8s - 4.5s: Cryptographic scramble ("...hashing ki jaati hai.")
  const hashProgress = frameRangeProgress(
    frame,
    fps,
    1.8,
    4.5,
    Easing.inOut(Easing.cubic),
  );
  const hashingActive = t >= 1.75 && t < 4.55;
  const hashReady = t >= 4.55;
  const revealSpring = springAt(frame, fps, 4.6, {
    damping: 13,
    stiffness: 180,
    mass: 0.78,
  });

  // 5.2s: Database enters progressively -> 6.0s - 7.6s: Hash travels to DB -> 7.7s: Lock
  const showDatabase = t >= 5.2;
  const dbIn = motionScaleReveal(frame, fps, 5.2, 0.42, 0.9, theme.isGreenScreen);
  const arrow2Progress = frameRangeProgress(
    frame,
    fps,
    6.0,
    7.65,
    Easing.inOut(Easing.cubic),
  );
  const dbStored = t >= 7.65;
  const lockSpring = springAt(frame, fps, 7.7, {
    damping: 12,
    stiffness: 185,
    mass: 0.78,
  });

  // 9.1s+: One-Way Trapdoor explanation ("jisse original password directly recover nahi ho sakta.")
  const oneWaySpring = springAt(frame, fps, 9.1, {
    damping: 14,
    stiffness: 165,
    mass: 0.82,
  });

  // Camera pushes onto hashing core (1.7..4.5s), then pulls back to frame DB Lock + One-Way card (5.8s+)
  const pushToHasher = easeOutProgress(frame, fps, 1.7, 2.7) * 0.07;
  const pullWide = easeOutProgress(frame, fps, 5.8, 7.1) * 0.07;
  const cameraZoom = 1 + pushToHasher - pullWide;
  const cameraPanY = isVertical
    ? -14 * easeOutProgress(frame, fps, 1.7, 2.7) +
      14 * easeOutProgress(frame, fps, 8.6, 9.5)
    : 0;

  const spinDeg = interpolate(hashProgress, [0, 1], [0, 620]);
  const scrambleIdx = Math.floor(hashProgress * 18) % SCRAMBLE_FRAMES.length;
  const displayedValue =
    t < 1.75
      ? 'waiting for input...'
      : !hashReady
        ? SCRAMBLE_FRAMES[scrambleIdx]
        : ILLUSTRATIVE_HASH;

  // Smooth seated pose transitions for Developer working at desk
  const toPresent = frameRangeProgress(frame, fps, 4.5, 4.9);
  const toStop = frameRangeProgress(frame, fps, 9.0, 9.45);
  const devPose =
    t >= 9.0 ? 'stopHand' : t >= 4.5 ? 'presenting' : 'typingLaptop';
  const devPrevPose =
    t >= 9.0 ? 'presenting' : t >= 4.5 ? 'typingLaptop' : 'typingLaptop';
  const devTransP = t >= 9.0 ? toStop : t >= 4.5 ? toPresent : 1;

  const devExpression =
    t >= 9.1
      ? 'explaining'
      : hashReady && t < 7.6
        ? 'happy'
        : hashingActive
          ? 'focused'
          : 'explaining';

  const cardWidth = isVertical ? 600 : isSquare ? 425 : 470;
  const devSize = isVertical ? 245 : isSquare ? 225 : 280;

  return (
    <div style={{ width: '100%', height: '100%', ...sceneEnv }}>
      <SceneFrame
        aspectRatio={aspectRatio}
        theme={theme}
        badgeText="Scene 3 · Secure Storage"
        badgeTone="secure"
        title="Store the hash, not the password."
        subtitle="Hashing transforms passwords one way so they cannot be reversed."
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
              gap: isVertical ? 16 : 18,
            }}
          >
            <div
              style={{
                display: 'flex',
                flexDirection: isVertical ? 'column' : 'row',
                alignItems: 'center',
                justifyContent: 'center',
                gap: isVertical ? 12 : 34,
                width: '100%',
              }}
            >
              {/* Developer Sitting at Desk Implementing Secure Hasher */}
              <div
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: 6,
                  flexShrink: 0,
                  ...devIn,
                }}
              >
                {t >= 9.1 ? (
                  <CharacterBubble
                    theme={theme}
                    tone="accent"
                    opacity={oneWaySpring}
                    scale={0.82 + oneWaySpring * 0.18}
                  >
                    <Ban size={18} color={theme.dangerColor} />
                    <span>Zero decryption possible</span>
                  </CharacterBubble>
                ) : hashReady ? (
                  <CharacterBubble
                    theme={theme}
                    tone="accent"
                    opacity={revealSpring}
                    scale={0.82 + revealSpring * 0.18}
                  >
                    <Sparkles size={18} color={theme.accentSecondary} />
                    <span>Irreversible hash!</span>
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
                  lookAt={t >= 9.1 ? 'center' : hashingActive ? 'down-right' : 'right'}
                  headTiltDeg={hashingActive ? 5 : 0}
                  speechEnergy={speechEnergy * 0.6}
                  blinkSeedOffset={1.2}
                  size={devSize}
                  roleTag="Engineer"
                />
              </div>

              {/* Technical Flow Column */}
              <div
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: isVertical ? 10 : 12,
                }}
              >
                {/* Input + Arrow into Auth Server */}
                <div
                  style={{
                    display: 'flex',
                    flexDirection: 'row',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: 12,
                    ...inputIn,
                  }}
                >
                  <div
                    style={{
                      borderRadius: 16,
                      backgroundColor: theme.surfaceColor,
                      border: `2px solid ${theme.surfaceBorderColor}`,
                      padding: '10px 15px',
                      boxShadow: theme.shadow,
                      display: 'flex',
                      alignItems: 'center',
                      gap: 9,
                    }}
                  >
                    <span style={{ fontSize: 14, fontWeight: 600, color: theme.textMuted }}>
                      Input:
                    </span>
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
                  </div>

                  <AnimatedArrow
                    theme={theme}
                    direction="right"
                    length={isVertical ? 80 : 108}
                    progress={arrow1Progress}
                    packetLabel={DEMO_PASSWORD}
                    packetTone="accent"
                  />
                </div>

                {/* Auth Server Hashing Core */}
                <div style={serverIn}>
                  <Server
                    theme={theme}
                    label="Auth Server"
                    sublabel="Cryptographic Password Hasher"
                    status={hashReady ? 'secure' : hashingActive ? 'processing' : 'idle'}
                    width={cardWidth}
                    minHeight={152}
                    pulseProgress={t * 2}
                  >
                    <div
                      style={{
                        display: 'flex',
                        flexDirection: 'column',
                        gap: 9,
                        borderRadius: 16,
                        backgroundColor: theme.surfaceElevatedColor,
                        border: `2px solid ${
                          hashReady || hashingActive
                            ? theme.accentBorder
                            : theme.surfaceBorderColor
                        }`,
                        padding: '12px 15px',
                      }}
                    >
                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          gap: 12,
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                          <div
                            style={{
                              width: 34,
                              height: 34,
                              borderRadius: 10,
                              backgroundColor: theme.accentBg,
                              border: `1px solid ${theme.accentBorder}`,
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              transform: hashingActive ? `rotate(${spinDeg}deg)` : 'none',
                            }}
                          >
                            <RefreshCw size={17} color={theme.accentSecondary} />
                          </div>
                          <span
                            style={{
                              fontSize: 16,
                              fontWeight: 700,
                              color: theme.textPrimary,
                            }}
                          >
                            {hashingActive
                              ? 'Hashing…'
                              : hashReady
                                ? 'Illustrative Hash'
                                : 'Ready to hash'}
                          </span>
                        </div>

                        <span
                          style={{
                            fontFamily: 'var(--font-mono)',
                            fontSize: 14,
                            fontWeight: 700,
                            color: theme.accentSecondary,
                          }}
                        >
                          {Math.round(clamp(hashProgress, 0, 1) * 100)}%
                        </span>
                      </div>

                      <div
                        style={{
                          height: 7,
                          borderRadius: 999,
                          backgroundColor: theme.surfaceColor,
                          overflow: 'hidden',
                        }}
                      >
                        <div
                          style={{
                            width: `${Math.round(hashProgress * 100)}%`,
                            height: '100%',
                            borderRadius: 999,
                            backgroundColor: theme.accentSecondary,
                          }}
                        />
                      </div>

                      <div
                        style={{
                          borderRadius: 11,
                          backgroundColor: theme.surfaceColor,
                          border: `1px solid ${
                            hashReady ? theme.accentBorder : theme.surfaceBorderColor
                          }`,
                          padding: '8px 12px',
                          fontFamily: 'var(--font-mono)',
                          fontSize: 17,
                          fontWeight: 700,
                          color: hashReady ? theme.accentSecondary : theme.textMuted,
                          textAlign: 'center',
                        }}
                      >
                        {displayedValue}
                      </div>
                    </div>
                  </Server>
                </div>

                {/* Locked Database Progressive Reveal */}
                {showDatabase && (
                  <>
                    <AnimatedArrow
                      theme={theme}
                      direction="down"
                      length={isVertical ? 46 : 50}
                      progress={arrow2Progress}
                      packetLabel={ILLUSTRATIVE_HASH_SHORT}
                      packetTone="secure"
                    />

                    <div style={dbIn}>
                      <Database
                        theme={theme}
                        label="Database"
                        tableName="users"
                        tone={dbStored ? 'secure' : 'neutral'}
                        width={cardWidth}
                        minHeight={142}
                      >
                        <div
                          style={{
                            borderRadius: 14,
                            backgroundColor: dbStored
                              ? theme.accentBg
                              : theme.surfaceElevatedColor,
                            border: `2px solid ${
                              dbStored ? theme.accentBorder : theme.surfaceBorderColor
                            }`,
                            padding: '11px 15px',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            gap: 12,
                          }}
                        >
                          <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                            <span
                              style={{
                                fontFamily: 'var(--font-mono)',
                                fontSize: 13,
                                color: theme.textMuted,
                              }}
                            >
                              {DEMO_EMAIL}
                            </span>
                            <span
                              style={{
                                fontFamily: 'var(--font-mono)',
                                fontSize: 18,
                                fontWeight: 800,
                                color: dbStored
                                  ? theme.accentSecondary
                                  : theme.textMuted,
                              }}
                            >
                              {dbStored ? ILLUSTRATIVE_HASH : 'waiting for hash...'}
                            </span>
                          </div>

                          {dbStored && (
                            <div
                              style={{
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: 6,
                                padding: '7px 12px',
                                borderRadius: 999,
                                backgroundColor: theme.surfaceColor,
                                border: `1.5px solid ${theme.accentBorder}`,
                                color: theme.accentSecondary,
                                fontSize: 14,
                                fontWeight: 700,
                                transform: `scale(${0.8 + lockSpring * 0.2})`,
                              }}
                            >
                              <Lock size={16} />
                              <span>Locked</span>
                            </div>
                          )}
                        </div>
                      </Database>
                    </div>
                  </>
                )}
              </div>
            </div>

            {/* One-Way Cryptographic Trapdoor Explanation Card */}
            {t >= 9.05 && (
              <div
                style={{
                  width: isVertical ? cardWidth : 'auto',
                  borderRadius: 20,
                  backgroundColor: theme.surfaceColor,
                  border: `2px solid ${theme.accentBorder}`,
                  boxShadow: theme.shadow,
                  padding: '13px 22px',
                  display: 'flex',
                  flexDirection: isVertical ? 'column' : 'row',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: isVertical ? 10 : 28,
                  opacity: greenSafeOpacity(oneWaySpring, theme.isGreenScreen),
                  transform: `translateY(${(1 - oneWaySpring) * 18}px) scale(${0.94 + oneWaySpring * 0.06})`,
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <ShieldCheck size={21} color={theme.accentSecondary} />
                  <span
                    style={{
                      fontSize: 18,
                      fontWeight: 800,
                      color: theme.textPrimary,
                    }}
                  >
                    One-way only — cannot reverse hash
                  </span>
                </div>

                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 10,
                    fontFamily: 'var(--font-mono)',
                    fontSize: 14.5,
                    fontWeight: 700,
                  }}
                >
                  <span
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 6,
                      padding: '6px 11px',
                      borderRadius: 999,
                      backgroundColor: theme.accentBg,
                      color: theme.accentSecondary,
                    }}
                  >
                    <CheckCircle2 size={15} />
                    Password
                    <ArrowRight size={14} />
                    Hash
                  </span>

                  <span
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 6,
                      padding: '6px 11px',
                      borderRadius: 999,
                      backgroundColor: theme.dangerBg,
                      color: theme.dangerColor,
                    }}
                  >
                    <Ban size={15} />
                    Hash → Password
                  </span>
                </div>
              </div>
            )}
          </div>
        </CameraStage>
      </SceneFrame>
    </div>
  );
}
