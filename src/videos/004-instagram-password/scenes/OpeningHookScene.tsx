import { Video } from '@remotion/media';
import {
  AbsoluteFill,
  Easing,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import type { SceneRenderProps } from '../../../types/video';
import { INSTAGRAM_PASSWORD_VIDEO_SRC } from '../config';

const PHASE3_CAPTIONS = [
  {
    start: 0.0,
    end: 2.38,
    text: 'Kya Instagram ka developer tumhara password dekh sakta hai?',
  },
  {
    start: 2.38,
    end: 5.18,
    text: 'To jab tum Instagram par apna account banate ho,',
  },
  {
    start: 5.18,
    end: 7.1,
    text: 'wahan par password aur email daalte ho,',
  },
  {
    start: 7.1,
    end: 11.14,
    text: 'to phir ye data server tak jaata hai.',
  },
];

/**
 * Phase 3 Quality Test (0.00s - 11.14s):
 * - Base layer: Original 4K recorded footage (face, gestures & posters 100% unobstructed)
 * - Upper wall space (y: 8% - 42%):
 *   - 0.00-2.38s: Hook title pill
 *   - 2.38-7.10s: Floating Instagram-inspired signup card typing email & password
 *   - 7.10-11.14s: Animated encrypted data packet flying from phone card -> API Server node
 */
export function OpeningHookScene({ options, muteAudio }: SceneRenderProps) {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  const showCaptions = options.showCaptions !== false;
  const activeCaption = PHASE3_CAPTIONS.find((c) => t >= c.start && t <= c.end);

  // Subtle camera push-in on real footage (1.0 -> 1.04)
  const camScale = interpolate(t, [0, 11.14], [1.0, 1.04], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.inOut(Easing.sin),
  });

  // Beat 1: Hook pill (0..2.38s)
  const hookSpring = spring({
    frame,
    fps,
    config: { damping: 14, stiffness: 150, mass: 0.8 },
  });
  const hookFadeOut = interpolate(t, [2.05, 2.45], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const hookOpacity = Math.min(hookSpring, hookFadeOut);

  // Beat 2: Signup Card (2.38..11.14s)
  const cardEnter = spring({
    frame: Math.max(0, Math.round((t - 2.38) * fps)),
    fps,
    config: { damping: 15, stiffness: 140, mass: 0.85 },
  });
  const cardVisible = t >= 2.35;
  const cardSlideLeft = interpolate(t, [7.1, 7.75], [0, -190], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.inOut(Easing.cubic),
  });

  // Typing progress
  const emailText = 'alex@example.com';
  const passText = 'Hello@123';
  const typedEmail = emailText.slice(
    0,
    Math.floor(
      interpolate(t, [3.0, 4.9], [0, emailText.length], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      }),
    ),
  );
  const typedPass = passText.slice(
    0,
    Math.floor(
      interpolate(t, [5.15, 6.7], [0, passText.length], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      }),
    ),
  );

  // Beat 2b: Server + Packet travel (7.1..11.14s)
  const serverEnter = spring({
    frame: Math.max(0, Math.round((t - 7.15) * fps)),
    fps,
    config: { damping: 14, stiffness: 150, mass: 0.8 },
  });
  const packetProgress = interpolate(t, [7.65, 9.6], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.inOut(Easing.cubic),
  });

  return (
    <AbsoluteFill style={{ backgroundColor: '#0A0A0E', overflow: 'hidden' }}>
      {/* Original 4K Recorded Footage */}
      <AbsoluteFill
        style={{
          transform: `scale(${camScale.toFixed(4)})`,
          transformOrigin: '30% 68%',
        }}
      >
        <Video
          src={INSTAGRAM_PASSWORD_VIDEO_SRC}
          muted={Boolean(muteAudio)}
          volume={1}
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
          }}
        />
      </AbsoluteFill>

      {/* Upper Wall Space Overlay Zone (y = 8%..44%, completely above head & posters) */}
      <div
        style={{
          position: 'absolute',
          top: '9%',
          left: 48,
          right: 48,
          height: '33%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          pointerEvents: 'none',
        }}
      >
        {/* Beat 1: Hook Question */}
        {hookOpacity > 0.01 && (
          <div
            style={{
              position: 'absolute',
              opacity: hookOpacity,
              transform: `translate3d(0, ${((1 - hookSpring) * 24).toFixed(1)}px, 0)`,
              padding: '28px 40px',
              borderRadius: 28,
              backgroundColor: 'rgba(13, 13, 18, 0.9)',
              border: '2px solid rgba(139, 92, 246, 0.55)',
              boxShadow: '0 24px 60px rgba(0,0,0,0.42)',
              textAlign: 'center',
              maxWidth: 920,
            }}
          >
            <div
              style={{
                fontSize: 22,
                fontWeight: 700,
                letterSpacing: '0.12em',
                textTransform: 'uppercase',
                color: '#A78BFA',
                marginBottom: 12,
              }}
            >
              INSTAGRAM SECURITY
            </div>
            <div
              style={{
                fontSize: 52,
                fontWeight: 800,
                lineHeight: 1.18,
                color: '#FFFFFF',
              }}
            >
              Can developers see your{' '}
              <span style={{ color: '#A78BFA' }}>password</span>?
            </div>
          </div>
        )}

        {/* Beat 2: Floating Instagram-Inspired Signup Card */}
        {cardVisible && (
          <div
            style={{
              position: 'absolute',
              opacity: cardEnter,
              transform: `translate3d(${cardSlideLeft.toFixed(1)}px, ${((1 - cardEnter) * 32).toFixed(1)}px, 0) scale(${(0.92 + cardEnter * 0.08).toFixed(3)})`,
              width: 470,
              padding: '28px 30px',
              borderRadius: 28,
              backgroundColor: 'rgba(14, 14, 20, 0.93)',
              border: '1.5px solid rgba(255,255,255,0.16)',
              boxShadow: '0 26px 64px rgba(0,0,0,0.45)',
              color: '#FFFFFF',
            }}
          >
            <div
              style={{
                fontSize: 30,
                fontWeight: 700,
                textAlign: 'center',
                marginBottom: 20,
                letterSpacing: '-0.02em',
              }}
            >
              Create Account
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div
                style={{
                  padding: '14px 18px',
                  borderRadius: 14,
                  backgroundColor: 'rgba(255,255,255,0.08)',
                  border: '1px solid rgba(255,255,255,0.14)',
                  fontSize: 24,
                  fontFamily: 'var(--font-mono)',
                  minHeight: 56,
                }}
              >
                {typedEmail || (
                  <span style={{ color: 'rgba(255,255,255,0.4)' }}>Email</span>
                )}
              </div>

              <div
                style={{
                  padding: '14px 18px',
                  borderRadius: 14,
                  backgroundColor:
                    t >= 5.15
                      ? 'rgba(139, 92, 246, 0.16)'
                      : 'rgba(255,255,255,0.08)',
                  border:
                    t >= 5.15
                      ? '1.5px solid rgba(139, 92, 246, 0.8)'
                      : '1px solid rgba(255,255,255,0.14)',
                  fontSize: 26,
                  fontWeight: 700,
                  fontFamily: 'var(--font-mono)',
                  minHeight: 58,
                  color: '#DDD6FE',
                }}
              >
                {typedPass || (
                  <span
                    style={{
                      color: 'rgba(255,255,255,0.4)',
                      fontWeight: 400,
                    }}
                  >
                    Password
                  </span>
                )}
              </div>

              <div
                style={{
                  marginTop: 6,
                  padding: '14px 18px',
                  borderRadius: 14,
                  backgroundColor: t >= 6.8 ? '#7C3AED' : '#8B5CF6',
                  textAlign: 'center',
                  fontSize: 24,
                  fontWeight: 700,
                  transform: t >= 6.8 && t <= 7.05 ? 'scale(0.96)' : 'scale(1)',
                }}
              >
                {t >= 7.1 ? 'Sending...' : 'Sign Up'}
              </div>
            </div>
          </div>
        )}

        {/* Beat 2b: Traveling Data Packet + API Server Node */}
        {t >= 7.1 && (
          <>
            {/* Connecting dashed path */}
            <div
              style={{
                position: 'absolute',
                left: '54%',
                width: 150,
                height: 3,
                borderTop: '3px dashed rgba(167,139,250,0.65)',
                opacity: serverEnter,
              }}
            />
            {/* Flying Packet */}
            {packetProgress > 0 && packetProgress < 1 && (
              <div
                style={{
                  position: 'absolute',
                  left: `${51 + packetProgress * 18}%`,
                  transform: 'translate(-50%, -50%)',
                  padding: '8px 16px',
                  borderRadius: 999,
                  backgroundColor: '#8B5CF6',
                  color: '#FFFFFF',
                  fontSize: 18,
                  fontWeight: 700,
                  fontFamily: 'var(--font-mono)',
                  boxShadow: '0 8px 24px rgba(139,92,246,0.55)',
                }}
              >
                Hello@123
              </div>
            )}
            {/* Server Node */}
            <div
              style={{
                position: 'absolute',
                right: 28,
                opacity: serverEnter,
                transform: `scale(${(0.86 + serverEnter * 0.14).toFixed(3)})`,
                width: 248,
                padding: '28px 22px',
                borderRadius: 24,
                backgroundColor: 'rgba(14, 14, 20, 0.93)',
                border: '2px solid rgba(139, 92, 246, 0.72)',
                boxShadow: '0 22px 52px rgba(0,0,0,0.45)',
                textAlign: 'center',
              }}
            >
              <div
                style={{
                  width: 58,
                  height: 58,
                  margin: '0 auto 14px',
                  borderRadius: 16,
                  backgroundColor: 'rgba(139,92,246,0.2)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: 28,
                }}
              >
                🖥️
              </div>
              <div style={{ fontSize: 26, fontWeight: 700, color: '#FFFFFF' }}>
                API Server
              </div>
              <div
                style={{
                  marginTop: 6,
                  fontSize: 18,
                  fontFamily: 'var(--font-mono)',
                  color: packetProgress >= 0.98 ? '#4ADE80' : '#A78BFA',
                }}
              >
                {packetProgress >= 0.98 ? 'Data received ✓' : 'Receiving...'}
              </div>
            </div>
          </>
        )}
      </div>

      {/* Synchronized Roman Hindi Caption */}
      {showCaptions && activeCaption && (
        <div
          style={{
            position: 'absolute',
            bottom: 180,
            left: 56,
            right: 56,
            textAlign: 'center',
            pointerEvents: 'none',
          }}
        >
          <span
            style={{
              display: 'inline-block',
              padding: '12px 24px',
              borderRadius: 16,
              backgroundColor: 'rgba(12, 12, 16, 0.82)',
              color: '#FFFFFF',
              fontSize: 32,
              fontWeight: 600,
              lineHeight: 1.35,
            }}
          >
            {activeCaption.text}
          </span>
        </div>
      )}
    </AbsoluteFill>
  );
}
