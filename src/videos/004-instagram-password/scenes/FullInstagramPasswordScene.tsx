import { Video } from '@remotion/media';
import {
  AbsoluteFill,
  Easing,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { Character } from '../../../components/visuals/characters/Character';
import type { SceneRenderProps } from '../../../types/video';
import { resolveCanvasTheme } from '../../../utils/canvasTheme';
import { INSTAGRAM_PASSWORD_VIDEO_SRC } from '../config';

interface ShortCaption {
  start: number;
  end: number;
  words: { text: string; color?: 'purple' | 'yellow' }[];
}

/**
 * Short 3–6 word synchronized captions with subtle shadows (no opaque box).
 */
const SHORT_CAPTIONS: ShortCaption[] = [
  { start: 0.0, end: 1.25, words: [{ text: 'Kya' }, { text: 'Instagram', color: 'purple' }, { text: 'developer' }] },
  { start: 1.25, end: 2.38, words: [{ text: 'password', color: 'yellow' }, { text: 'dekh sakta hai?' }] },
  { start: 2.38, end: 5.18, words: [{ text: 'Jab tum' }, { text: 'account', color: 'purple' }, { text: 'banate ho' }] },
  { start: 5.18, end: 7.1, words: [{ text: 'email aur' }, { text: 'password', color: 'yellow' }, { text: 'daalte ho' }] },
  { start: 7.1, end: 11.14, words: [{ text: 'data' }, { text: 'server', color: 'purple' }, { text: 'tak jaata hai' }] },
  { start: 11.14, end: 14.1, words: [{ text: 'Kya' }, { text: 'developers', color: 'purple' }, { text: 'wahan' }] },
  { start: 14.1, end: 16.5, words: [{ text: 'password', color: 'yellow' }, { text: 'padh sakte hain?' }] },
  { start: 16.5, end: 18.94, words: [{ text: 'Depends how' }, { text: "it's built", color: 'yellow' }] },
  { start: 18.94, end: 22.8, words: [{ text: 'Directly' }, { text: 'database', color: 'purple' }, { text: 'mein store?' }] },
  { start: 22.8, end: 27.18, words: [{ text: 'DB access wala' }, { text: 'dekh sakta hai', color: 'yellow' }] },
  { start: 27.18, end: 32.8, words: [{ text: 'Secure apps' }, { text: 'unreadable', color: 'purple' }, { text: 'banate hain' }] },
  { start: 32.8, end: 37.9, words: [{ text: 'Jise kehte hain' }, { text: 'HASHING', color: 'yellow' }] },
  { start: 37.9, end: 40.78, words: [{ text: 'Directly' }, { text: 'read nahi', color: 'purple' }, { text: 'ho sakta' }] },
  { start: 40.78, end: 45.2, words: [{ text: 'Original password' }, { text: 'store nahi', color: 'purple' }] },
  { start: 45.2, end: 49.98, words: [{ text: 'To' }, { text: 'login', color: 'yellow' }, { text: 'kaise pata chalta?' }] },
  { start: 49.98, end: 54.4, words: [{ text: 'Server hashes &' }, { text: 'verifies', color: 'purple' }] },
  { start: 54.4, end: 58.3, words: [{ text: 'Match hua →' }, { text: 'LOGIN SUCCESS', color: 'yellow' }] },
  { start: 58.3, end: 59.74, words: [{ text: 'Kabhi' }, { text: 'notice kiya?', color: 'purple' }] },
  { start: 59.74, end: 64.9, words: [{ text: 'Password' }, { text: 'bhool jaane par', color: 'yellow' }] },
  { start: 64.9, end: 71.26, words: [{ text: 'Old nahi,' }, { text: 'RESET option', color: 'purple' }, { text: 'milta hai' }] },
  { start: 71.26, end: 75.93, words: [{ text: 'Follow for' }, { text: 'tech secrets', color: 'yellow' }] },
];

const DARK_THEME = resolveCanvasTheme({ mode: 'dark', customColor: '#090D16' });

/**
 * Illustrated SVG Database Cylinder (not a flat card!).
 */
function DatabaseCylinder({
  label,
  value,
  tone = 'neutral',
  width = 240,
}: {
  label: string;
  value?: string;
  tone?: 'neutral' | 'danger' | 'secure';
  width?: number;
}) {
  const stroke =
    tone === 'danger' ? '#F87171' : tone === 'secure' ? '#A78BFA' : '#E2E8F0';
  const fillTop =
    tone === 'danger'
      ? '#451A1A'
      : tone === 'secure'
        ? '#2E1E54'
        : '#1E2230';
  const fillBody =
    tone === 'danger'
      ? '#2C1212'
      : tone === 'secure'
        ? '#1C1436'
        : '#121520';

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10 }}>
      <svg width={width} height={width * 0.85} viewBox="0 0 240 204">
        <path
          d="M24,42 L24,158 C24,180 67,196 120,196 C173,196 216,180 216,158 L216,42 Z"
          fill={fillBody}
          stroke={stroke}
          strokeWidth="5"
        />
        <ellipse cx="120" cy="42" rx="96" ry="26" fill={fillTop} stroke={stroke} strokeWidth="5" />
        <path d="M24,84 C24,104 67,118 120,118 C173,118 216,104 216,84" fill="none" stroke={stroke} strokeWidth="3.5" opacity="0.55" />
        <path d="M24,124 C24,144 67,158 120,158 C173,158 216,144 216,124" fill="none" stroke={stroke} strokeWidth="3.5" opacity="0.55" />
        {value && (
          <text
            x="120"
            y="145"
            textAnchor="middle"
            fill={tone === 'danger' ? '#FECACA' : '#EDE9FE'}
            fontSize="20"
            fontWeight="700"
            fontFamily="var(--font-mono)"
          >
            {value}
          </text>
        )}
      </svg>
      <div
        style={{
          fontSize: 22,
          fontWeight: 700,
          color: '#FFFFFF',
          textShadow: '0 2px 10px rgba(0,0,0,0.8)',
        }}
      >
        {label}
      </div>
    </div>
  );
}

/**
 * Illustrated SVG Server Rack with blinking LEDs.
 */
function ServerRack({
  frame,
  label = 'API Server',
  accent = '#A78BFA',
  width = 180,
}: {
  frame: number;
  label?: string;
  accent?: string;
  width?: number;
}) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10 }}>
      <svg width={width} height={width * 1.15} viewBox="0 0 180 206">
        <rect x="16" y="10" width="148" height="186" rx="18" fill="#131520" stroke={accent} strokeWidth="5" />
        {[34, 88, 142].map((y, idx) => (
          <g key={y}>
            <rect x="30" y={y} width="120" height="38" rx="8" fill="#1E2233" stroke="rgba(255,255,255,0.16)" strokeWidth="2" />
            <circle
              cx="48"
              cy={y + 19}
              r="5.5"
              fill={((Math.floor(frame / 8) + idx) % 2 === 0) ? accent : '#4ADE80'}
            />
            <line x1="68" y1={y + 19} x2="132" y2={y + 19} stroke="rgba(255,255,255,0.28)" strokeWidth="4" strokeLinecap="round" />
          </g>
        ))}
      </svg>
      <div
        style={{
          fontSize: 22,
          fontWeight: 700,
          color: '#FFFFFF',
          textShadow: '0 2px 10px rgba(0,0,0,0.8)',
        }}
      >
        {label}
      </div>
    </div>
  );
}

/**
 * Illustrated SVG One-Way Hashing Machine (with rotating gear!).
 */
function HashingMachineSvg({
  frame,
  outputHash,
}: {
  frame: number;
  outputHash: string;
}) {
  const gearDeg = frame * 3.2;
  return (
    <svg width="560" height="250" viewBox="0 0 560 250">
      {/* Main Machine Housing */}
      <rect x="60" y="34" width="440" height="176" rx="34" fill="#16142A" stroke="#8B5CF6" strokeWidth="6" />
      {/* Rotating Gears */}
      <g transform={`translate(148, 122) rotate(${gearDeg})`}>
        <circle r="34" fill="#2B1F54" stroke="#A78BFA" strokeWidth="6" strokeDasharray="12 8" />
        <circle r="11" fill="#A78BFA" />
      </g>
      <g transform={`translate(412, 122) rotate(${-gearDeg * 1.15})`}>
        <circle r="28" fill="#2B1F54" stroke="#A78BFA" strokeWidth="5" strokeDasharray="10 7" />
        <circle r="9" fill="#DDD6FE" />
      </g>
      {/* Center Output Display */}
      <rect x="196" y="88" width="168" height="68" rx="14" fill="#0B0A16" stroke="rgba(167,139,250,0.65)" strokeWidth="2.5" />
      <text x="280" y="114" textAnchor="middle" fill="#A78BFA" fontSize="14" fontWeight="700">
        HASH + SALT
      </text>
      <text
        x="280"
        y="140"
        textAnchor="middle"
        fill="#FFFFFF"
        fontSize="16"
        fontWeight="700"
        fontFamily="var(--font-mono)"
      >
        {outputHash}
      </text>
      {/* Top Intake Funnel */}
      <path d="M232,12 L328,12 L310,34 L250,34 Z" fill="#2E1E54" stroke="#A78BFA" strokeWidth="3" />
      {/* Bottom Output Chute */}
      <path d="M250,210 L310,210 L328,236 L232,236 Z" fill="#2E1E54" stroke="#A78BFA" strokeWidth="3" />
    </svg>
  );
}

export function FullInstagramPasswordScene({
  options,
  muteAudio,
}: SceneRenderProps) {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const t = frame / fps;

  const showCaptions = options.showCaptions !== false;
  const activeCaption = SHORT_CAPTIONS.find((c) => t >= c.start && t <= c.end);

  // Subtle hook punch-in (0..2.4s) then smooth breathing framing
  const punchZoom =
    t < 2.4
      ? interpolate(t, [0, 0.9, 2.4], [1.0, 1.07, 1.02], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
          easing: Easing.out(Easing.cubic),
        })
      : 1.02 + Math.sin(t * 0.14) * 0.018;

  const fadeOut = interpolate(
    frame,
    [durationInFrames - Math.round(0.75 * fps), durationInFrames - 1],
    [0, 1],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' },
  );

  // Full-screen hashing machine stage (27.18s - 40.78s)
  const fullStageAlpha =
    t >= 26.8 && t <= 41.2
      ? Math.min(
          interpolate(t, [26.8, 27.4], [0, 1], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
            easing: Easing.out(Easing.cubic),
          }),
          interpolate(t, [40.5, 41.2], [1, 0], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
            easing: Easing.in(Easing.cubic),
          }),
        )
      : 0;

  const enterAt = (startSec: number) =>
    spring({
      frame: Math.max(0, Math.round((t - startSec) * fps)),
      fps,
      config: { damping: 14, stiffness: 150, mass: 0.8 },
    });

  // HTTPS packet travel (Beat 2)
  const httpsPacket = interpolate(t, [7.4, 9.7], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.inOut(Easing.cubic),
  });

  // Hash transform (Beat 5)
  const hashMix = interpolate(t, [29.5, 34.5], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const machineHash =
    hashMix < 0.2 ? 'Hello@123' : hashMix < 0.6 ? 'k9@L#m2p...' : '$2b$9xK...f4P';

  const verifyDone = t >= 54.4;

  return (
    <AbsoluteFill style={{ backgroundColor: '#090A10', overflow: 'hidden' }}>
      {/* Original 4K Footage (100% untouched audio & natural framing) */}
      <AbsoluteFill
        style={{
          transform: `scale(${punchZoom.toFixed(4)})`,
          transformOrigin: '28% 66%',
        }}
      >
        <Video
          src={INSTAGRAM_PASSWORD_VIDEO_SRC}
          muted={Boolean(muteAudio)}
          volume={1}
          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
        />
      </AbsoluteFill>

      {/* Upper Wall Space Storytelling Stage (y: 4%..46%, unobstructed face & posters!) */}
      {fullStageAlpha < 0.98 && (
        <div
          style={{
            position: 'absolute',
            top: '4%',
            left: 36,
            right: 36,
            height: '42%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            pointerEvents: 'none',
          }}
        >
          {/* BEAT 1: Kinetic Hook — NO heavy black card! */}
          {t < 2.4 && (
            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: 18,
                opacity: enterAt(0),
                transform: `scale(${(0.88 + enterAt(0) * 0.12).toFixed(3)})`,
              }}
            >
              {/* Animated Instagram-inspired Badge + Hidden Dots + Question Mark */}
              <div style={{ display: 'flex', alignItems: 'center', gap: 22 }}>
                <div
                  style={{
                    width: 88,
                    height: 88,
                    borderRadius: 24,
                    background: 'linear-gradient(135deg, #8B5CF6, #EC4899)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    boxShadow: '0 14px 36px rgba(0,0,0,0.45)',
                    fontSize: 44,
                  }}
                >
                  📷
                </div>
                <div
                  style={{
                    display: 'flex',
                    gap: 10,
                    padding: '18px 26px',
                    borderRadius: 999,
                    backgroundColor: 'rgba(13,13,20,0.85)',
                    border: '2px solid rgba(255,255,255,0.22)',
                  }}
                >
                  {[0, 1, 2, 3, 4, 5].map((i) => (
                    <span
                      key={i}
                      style={{
                        width: 16,
                        height: 16,
                        borderRadius: '50%',
                        backgroundColor: i < Math.floor(t * 6) ? '#A78BFA' : '#FFFFFF',
                        opacity: 0.92,
                      }}
                    />
                  ))}
                </div>
                <div
                  style={{
                    fontSize: 82,
                    fontWeight: 900,
                    color: '#FACC15',
                    textShadow: '0 8px 24px rgba(0,0,0,0.75)',
                    transform: `rotate(${(Math.sin(t * 8) * 6).toFixed(1)}deg)`,
                  }}
                >
                  ?
                </div>
              </div>
              <div
                style={{
                  fontSize: 60,
                  fontWeight: 900,
                  color: '#FFFFFF',
                  textAlign: 'center',
                  lineHeight: 1.08,
                  letterSpacing: '-0.02em',
                  textShadow: '0 6px 26px rgba(0,0,0,0.82)',
                }}
              >
                Can Devs See Your{' '}
                <span style={{ color: '#A78BFA' }}>Password</span>?
              </div>
            </div>
          )}

          {/* BEAT 2: User Character + Smartphone -> HTTPS -> Server Rack (2.38 - 11.14s) */}
          {t >= 2.38 && t < 11.14 && (
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 28,
                width: '100%',
                opacity: enterAt(2.38),
              }}
            >
              <Character
                role="user"
                theme={DARK_THEME}
                expression={t >= 7.1 ? 'happy' : 'focused'}
                pose="holdingPhone"
                size={310}
              />

              {/* HTTPS Traveling Connection */}
              <div style={{ position: 'relative', width: 220, textAlign: 'center' }}>
                <div
                  style={{
                    height: 4,
                    borderTop: '4px dashed rgba(167,139,250,0.85)',
                  }}
                />
                <div
                  style={{
                    marginTop: 8,
                    fontSize: 18,
                    fontWeight: 800,
                    color: '#FACC15',
                    letterSpacing: '0.08em',
                    textShadow: '0 2px 10px rgba(0,0,0,0.85)',
                  }}
                >
                  🔒 HTTPS
                </div>
                {httpsPacket > 0 && httpsPacket < 1 && (
                  <div
                    style={{
                      position: 'absolute',
                      top: -34,
                      left: `${httpsPacket * 100}%`,
                      transform: 'translateX(-50%)',
                      padding: '7px 14px',
                      borderRadius: 999,
                      backgroundColor: '#8B5CF6',
                      color: '#FFFFFF',
                      fontSize: 17,
                      fontWeight: 700,
                      fontFamily: 'var(--font-mono)',
                      whiteSpace: 'nowrap',
                      boxShadow: '0 8px 20px rgba(139,92,246,0.65)',
                    }}
                  >
                    Hello@123
                  </div>
                )}
              </div>

              <ServerRack
                frame={frame}
                label={httpsPacket >= 0.96 ? 'Server ✓' : 'API Server'}
                width={175}
              />
            </div>
          )}

          {/* BEAT 3: Seated Developer Character + Database Cylinder (11.14 - 18.94s) */}
          {t >= 11.14 && t < 18.94 && (
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 32,
                opacity: enterAt(11.14),
              }}
            >
              <Character
                role="developer"
                theme={DARK_THEME}
                posture="sitting"
                withDeskLaptop
                pose="typingLaptop"
                expression={t >= 16.5 ? 'explaining' : 'curious'}
                size={380}
              />
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12 }}>
                <DatabaseCylinder label="Database" width={210} />
                {t >= 16.5 && (
                  <div
                    style={{
                      fontSize: 30,
                      fontWeight: 900,
                      color: '#FACC15',
                      textShadow: '0 4px 16px rgba(0,0,0,0.85)',
                    }}
                  >
                    Depends how it&apos;s built!
                  </div>
                )}
              </div>
            </div>
          )}

          {/* BEAT 4: Hypothetical Insecure DB Cylinder + Shocked Dev (18.94 - 27.18s) */}
          {t >= 18.94 && t < 27.18 && (
            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: 10,
                opacity: enterAt(18.94),
              }}
            >
              <div
                style={{
                  fontSize: 21,
                  fontWeight: 800,
                  letterSpacing: '0.1em',
                  color: '#FCA5A5',
                  textShadow: '0 3px 12px rgba(0,0,0,0.9)',
                }}
              >
                ⚠️ HYPOTHETICAL INSECURE APP (NOT INSTAGRAM)
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 28 }}>
                <Character
                  role="developer"
                  theme={DARK_THEME}
                  posture="sitting"
                  withDeskLaptop
                  pose="peeking"
                  expression="shocked"
                  size={350}
                />
                <DatabaseCylinder
                  label="Readable Password!"
                  value="Hello@123"
                  tone="danger"
                  width={260}
                />
              </div>
            </div>
          )}

          {/* BEAT 6: Login Verification — User + Server + Match Burst (40.78 - 58.30s) */}
          {t >= 40.78 && t < 58.3 && (
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 28,
                opacity: enterAt(40.78),
              }}
            >
              <Character
                role="user"
                theme={DARK_THEME}
                expression={verifyDone ? 'happy' : 'thinking'}
                pose={verifyDone ? 'thumbsUp' : 'holdingPhone'}
                size={310}
              />
              <ServerRack
                frame={frame}
                label={verifyDone ? 'MATCH ✓' : 'Verifying...'}
                accent={verifyDone ? '#4ADE80' : '#A78BFA'}
                width={175}
              />
              <DatabaseCylinder
                label={verifyDone ? 'Login Success!' : 'Hash + Salt'}
                value="$2b$9xK"
                tone="secure"
                width={205}
              />
            </div>
          )}

          {/* BEAT 7: Password Reset Visual Flow (58.30 - 71.26s) */}
          {t >= 58.3 && t < 71.26 && (
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 24,
                opacity: enterAt(58.3),
              }}
            >
              <Character
                role="user"
                theme={DARK_THEME}
                expression="confused"
                pose="shrug"
                size={290}
              />
              <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                <div
                  style={{
                    fontSize: 38,
                    fontWeight: 900,
                    color: '#FFFFFF',
                    textShadow: '0 4px 18px rgba(0,0,0,0.85)',
                  }}
                >
                  Forgot Password?
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                  <span
                    style={{
                      padding: '12px 18px',
                      borderRadius: 12,
                      backgroundColor: 'rgba(239,68,68,0.22)',
                      border: '1.5px solid #F87171',
                      color: '#FECACA',
                      fontSize: 21,
                      fontWeight: 700,
                      textDecoration: 'line-through',
                    }}
                  >
                    Old Password
                  </span>
                  <span
                    style={{
                      padding: '12px 22px',
                      borderRadius: 12,
                      backgroundColor: '#8B5CF6',
                      color: '#FFFFFF',
                      fontSize: 21,
                      fontWeight: 800,
                      boxShadow: '0 10px 26px rgba(139,92,246,0.55)',
                    }}
                  >
                    Verify → Reset ✓
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* BEAT 8: Outro Kinetic CTA (71.26 - 75.93s) */}
          {t >= 71.26 && (
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 24,
                opacity: enterAt(71.26),
              }}
            >
              <Character
                role="developer"
                theme={DARK_THEME}
                expression="happy"
                pose="thumbsUp"
                size={240}
              />
              <div
                style={{
                  fontSize: 52,
                  fontWeight: 900,
                  color: '#FFFFFF',
                  lineHeight: 1.12,
                  textShadow: '0 6px 24px rgba(0,0,0,0.85)',
                }}
              >
                Follow for more
                <br />
                <span style={{ color: '#A78BFA' }}>Tech Secrets</span>
              </div>
            </div>
          )}
        </div>
      )}

      {/* FULL-SCREEN ONE-WAY HASHING MACHINE STAGE (27.18s - 40.78s) */}
      {fullStageAlpha > 0.01 && (
        <AbsoluteFill
          style={{
            opacity: fullStageAlpha,
            backgroundColor: '#0A0912',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 28,
            padding: '60px 48px',
          }}
        >
          <div style={{ textAlign: 'center' }}>
            <div
              style={{
                fontSize: 22,
                fontWeight: 800,
                letterSpacing: '0.16em',
                color: '#A78BFA',
                marginBottom: 10,
              }}
            >
              ONE-WAY · NOT ENCRYPTION
            </div>
            <div style={{ fontSize: 56, fontWeight: 900, color: '#FFFFFF' }}>
              Store the <span style={{ color: '#FACC15' }}>Hash</span>
            </div>
          </div>

          <div
            style={{
              padding: '14px 30px',
              borderRadius: 999,
              backgroundColor: 'rgba(255,255,255,0.1)',
              border: '1.5px solid rgba(255,255,255,0.28)',
              fontSize: 32,
              fontFamily: 'var(--font-mono)',
              fontWeight: 700,
              color: '#FFFFFF',
            }}
          >
            Hello@123
          </div>

          <div style={{ fontSize: 36, color: '#A78BFA' }}>↓</div>

          <HashingMachineSvg frame={frame} outputHash={machineHash} />

          <div style={{ fontSize: 36, color: '#A78BFA' }}>↓</div>

          <DatabaseCylinder
            label="Secure Database (illustrative hash)"
            value="$2b$9xK...f4P"
            tone="secure"
            width={250}
          />
        </AbsoluteFill>
      )}

      {/* Short 3–6 Word Captions (Subtle Text Shadow — NO Heavy Black Box!) */}
      {showCaptions && activeCaption && (
        <div
          style={{
            position: 'absolute',
            bottom: 210,
            left: 56,
            right: 56,
            textAlign: 'center',
            pointerEvents: 'none',
          }}
        >
          <div
            style={{
              fontSize: 48,
              fontWeight: 900,
              lineHeight: 1.2,
              letterSpacing: '-0.02em',
              textShadow:
                '0 4px 16px rgba(0,0,0,0.92), 0 2px 4px rgba(0,0,0,0.95)',
            }}
          >
            {activeCaption.words.map((w, i) => (
              <span
                key={i}
                style={{
                  color:
                    w.color === 'purple'
                      ? '#C4B5FD'
                      : w.color === 'yellow'
                        ? '#FACC15'
                        : '#FFFFFF',
                }}
              >
                {i > 0 ? ' ' : ''}
                {w.text}
              </span>
            ))}
          </div>
        </div>
      )}

      {fadeOut > 0.004 && (
        <AbsoluteFill
          style={{
            backgroundColor: '#000000',
            opacity: fadeOut,
            pointerEvents: 'none',
          }}
        />
      )}
    </AbsoluteFill>
  );
}
