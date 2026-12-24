import { Video } from '@remotion/media';
import {
  AbsoluteFill,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { RapidoCharacter } from '../../../components/visuals/characters/RapidoCharacter';
import type { SceneRenderProps } from '../../../types/video';
import { clamp } from '../../../utils/animation';
import { RAPIDO_OTP_VIDEO_SRC } from '../config';

interface ShortCaption {
  start: number;
  end: number;
  words: { text: string; color?: 'purple' | 'yellow' | 'green' | 'red' }[];
}

/**
 * Exact voiceover-synced short-phrase captions for 1224.mp4 (52.6s).
 */
const SHORT_CAPTIONS: ShortCaption[] = [
  { start: 0.0, end: 1.9, words: [{ text: 'India mein' }, { text: 'har din', color: 'yellow' }] },
  { start: 1.9, end: 3.9, words: [{ text: 'EXACT same', color: 'yellow' }, { text: 'Rapido OTP', color: 'purple' }] },
  { start: 3.9, end: 6.9, words: [{ text: 'Kya captain' }, { text: 'doosri ride', color: 'red' }, { text: 'start kar sakta?' }] },
  { start: 6.9, end: 9.0, words: [{ text: 'Sounds like a' }, { text: 'crazy bug,', color: 'red' }, { text: 'right?' }] },
  { start: 9.0, end: 11.4, words: [{ text: '4-digit OTP =' }, { text: '10,000', color: 'yellow' }, { text: 'combos' }] },
  { start: 11.4, end: 13.9, words: [{ text: 'Lakhs of rides' }, { text: 'ek saath', color: 'purple' }] },
  { start: 13.9, end: 16.3, words: [{ text: 'Same OTP' }, { text: 'GUARANTEED', color: 'yellow' }, { text: 'hai!' }] },
  { start: 16.3, end: 18.4, words: [{ text: 'System' }, { text: 'confuse', color: 'red' }, { text: 'kyun nahi hota?' }] },
  { start: 18.4, end: 21.5, words: [{ text: 'Server sirf' }, { text: '4821', color: 'yellow' }, { text: 'search nahi karta' }] },
  { start: 21.5, end: 23.8, words: [{ text: 'Har ride ki' }, { text: 'UNIQUE ID', color: 'purple' }, { text: 'hoti hai' }] },
  { start: 23.8, end: 27.2, words: [{ text: 'OTP ke saath' }, { text: 'Ride ID', color: 'green' }, { text: 'bhi jaati hai' }] },
  { start: 27.2, end: 30.5, words: [{ text: 'OTP password nahi,' }, { text: 'handshake', color: 'yellow' }, { text: 'hai' }] },
  { start: 30.5, end: 34.2, words: [{ text: 'Assigned ride' }, { text: '#1024', color: 'green' }, { text: 'hi start hogi!' }] },
  { start: 34.2, end: 37.0, words: [{ text: 'Doosri ride' }, { text: 'exist nahi karti', color: 'red' }] },
  { start: 37.0, end: 40.3, words: [{ text: 'Same OTP →' }, { text: 'Start nahi hogi!', color: 'green' }] },
  { start: 40.3, end: 42.9, words: [{ text: 'Bank OTP' }, { text: '6-digit', color: 'yellow' }, { text: 'kyun hota hai?' }] },
  { start: 42.9, end: 44.8, words: [{ text: 'Aur Ride OTP' }, { text: '4-digit?', color: 'purple' }] },
  { start: 44.8, end: 48.8, words: [{ text: 'Answer' }, { text: 'pinned comment', color: 'yellow' }, { text: 'mein hai!' }] },
  { start: 48.8, end: 52.6, words: [{ text: 'Follow & Like for' }, { text: 'tech secrets', color: 'purple' }] },
];

const HIGHLIGHT_COLOR = {
  purple: '#C4B5FD',
  yellow: '#FDE047',
  green: '#4ADE80',
  red: '#FCA5A5',
} as const;

const FULL_OVERLAY_BG = '#13112B';

function RoleBadge({ label, color }: { label: string; color: string }) {
  return (
    <div
      style={{
        padding: '10px 24px',
        borderRadius: 999,
        backgroundColor: '#1E293B',
        border: `3px solid ${color}`,
        color: '#FFFFFF',
        fontSize: 26,
        fontWeight: 800,
        letterSpacing: '0.02em',
        whiteSpace: 'nowrap',
      }}
    >
      {label}
    </div>
  );
}

function CaptionsOverlay({ sec }: { sec: number }) {
  const active = SHORT_CAPTIONS.find((c) => sec >= c.start && sec < c.end);
  if (!active) return null;

  const progress = clamp((sec - active.start) / 0.14, 0, 1);

  return (
    <div
      style={{
        position: 'absolute',
        left: 64,
        right: 64,
        bottom: 395,
        display: 'flex',
        justifyContent: 'center',
        flexWrap: 'wrap',
        gap: '10px 14px',
        opacity: progress,
        transform: `translateY(${((1 - progress) * 14).toFixed(1)}px)`,
        pointerEvents: 'none',
        zIndex: 40,
      }}
    >
      {active.words.map((w, idx) => (
        <span
          key={`${active.start}-${idx}`}
          style={{
            fontSize: 54,
            fontWeight: 900,
            letterSpacing: '-0.02em',
            lineHeight: 1.15,
            color: w.color ? HIGHLIGHT_COLOR[w.color] : '#FFFFFF',
            textShadow:
              '0 4px 16px rgba(0, 0, 0, 0.9), 0 2px 4px rgba(0, 0, 0, 0.95)',
          }}
        >
          {w.text}
        </span>
      ))}
    </div>
  );
}

function ScooterMini({ wheelSpinDeg, width = 240 }: { wheelSpinDeg: number; width?: number }) {
  const height = Math.round(width * 0.62);
  return (
    <svg width={width} height={height} viewBox="0 0 260 160" style={{ overflow: 'visible' }}>
      <g transform={`translate(58, 126) rotate(${wheelSpinDeg.toFixed(1)})`}>
        <circle cx="0" cy="0" r="28" fill="#1E293B" stroke="#0F172A" strokeWidth="6" />
        <circle cx="0" cy="0" r="14" fill="#64748B" />
        <line x1="-14" y1="0" x2="14" y2="0" stroke="#CBD5E1" strokeWidth="3" />
        <line x1="0" y1="-14" x2="0" y2="14" stroke="#CBD5E1" strokeWidth="3" />
      </g>
      <g transform={`translate(204, 126) rotate(${wheelSpinDeg.toFixed(1)})`}>
        <circle cx="0" cy="0" r="28" fill="#1E293B" stroke="#0F172A" strokeWidth="6" />
        <circle cx="0" cy="0" r="14" fill="#64748B" />
        <line x1="-14" y1="0" x2="14" y2="0" stroke="#CBD5E1" strokeWidth="3" />
        <line x1="0" y1="-14" x2="0" y2="14" stroke="#CBD5E1" strokeWidth="3" />
      </g>
      <path
        d="M 40 94 Q 60 66 108 72 L 128 104 L 166 104 L 178 44 L 198 44 L 210 108 L 190 124 L 44 124 Q 30 112 40 94 Z"
        fill="#FACC15"
        stroke="#181A2A"
        strokeWidth="5"
        strokeLinejoin="round"
      />
      <path
        d="M 56 68 Q 92 56 124 66 L 120 78 L 58 78 Z"
        fill="#1E293B"
        stroke="#0F172A"
        strokeWidth="4"
      />
      <rect x="164" y="28" width="42" height="12" rx="6" fill="#334155" stroke="#0F172A" strokeWidth="3" />
      <circle cx="212" cy="56" r="10" fill="#FEF08A" stroke="#181A2A" strokeWidth="3" />
    </svg>
  );
}

/**
 * Full 52.6s Rapido OTP Reel alternating between:
 * - Full-screen dark-navy animated explainer cutaways (hook, 10k math, server request, captain scooter arrival)
 * - Real speaker footage with centered upper-wall visuals & clean Follow/Like CTA (no characters at the end).
 */
export function FullRapidoOtpScene({
  options,
  videoSrc = RAPIDO_OTP_VIDEO_SRC,
}: SceneRenderProps & { videoSrc?: string }) {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sec = frame / fps;
  const showCaptions = options.showCaptions !== false;
  const showLabels = options.showLabels !== false;

  // Full-screen animated cutaways for high-clarity teaching moments (NOT during opening hook!)
  const isFullMath = sec >= 9.0 && sec < 16.3;
  const isFullServer = sec >= 21.5 && sec < 27.2;
  const isFullArrive = sec >= 30.5 && sec < 34.8;
  const hasFullOverlay = isFullMath || isFullServer || isFullArrive;

  // Speaker-camera upper-wall beats
  const isBeat1Hook = sec < 3.9;
  const isBeat1bCaptainQ = sec >= 3.9 && sec < 9.0;
  const isBeat3ServerNever = sec >= 16.3 && sec < 21.5;
  const isBeat4Handshake = sec >= 27.2 && sec < 30.5;
  const isBeat4cOtherBlocked = sec >= 34.8 && sec < 40.3;
  const isBeat5BankVsRide = sec >= 40.3 && sec < 44.8;
  const isBeat6Pinned = sec >= 44.8 && sec < 48.8;
  const isBeat6FollowLike = sec >= 48.8;

  return (
    <AbsoluteFill style={{ backgroundColor: '#000000' }}>
      {/* Original CapCut footage + voiceover audio */}
      <Video
        src={videoSrc}
        style={{ width: '100%', height: '100%', objectFit: 'cover' }}
      />

      {/* Top vignette only during speaker-camera beats */}
      {!hasFullOverlay && (
        <div
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            height: 820,
            background:
              'linear-gradient(180deg, rgba(15, 23, 42, 0.72) 0%, rgba(15, 23, 42, 0.35) 70%, rgba(15, 23, 42, 0) 100%)',
            pointerEvents: 'none',
          }}
        />
      )}

      {/* =======================================================
          FULL-SCREEN OVERLAY 1: 10,000 Combos Counter (9.0 – 16.3s)
          ======================================================= */}
      {isFullMath && (() => {
        const localFrame = Math.max(0, frame - Math.round(9.0 * fps));
        const progress = clamp((sec - 9.0) / 3.4, 0, 1);
        const count = Math.round(progress * 9999);
        const display = String(count).padStart(4, '0');
        const pop = spring({ frame: localFrame, fps, config: { damping: 14, stiffness: 140 } });

        return (
          <AbsoluteFill
            style={{
              backgroundColor: FULL_OVERLAY_BG,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '180px 64px 520px',
              gap: 36,
              zIndex: 25,
            }}
          >
            <div style={{ color: '#CBD5E1', fontSize: 34, fontWeight: 800 }}>
              4-Digit OTP Range (0000 – 9999)
            </div>
            <div
              style={{
                padding: '38px 56px',
                borderRadius: 36,
                backgroundColor: '#0F172A',
                border: '5px solid #FACC15',
                boxShadow: '0 0 60px rgba(250, 204, 21, 0.25)',
                color: '#FACC15',
                fontSize: 124,
                fontWeight: 900,
                fontFamily: 'monospace',
                letterSpacing: '0.18em',
                transform: `scale(${(0.9 + pop * 0.1).toFixed(3)})`,
              }}
            >
              {display}
            </div>
            <div style={{ display: 'flex', gap: 22, alignItems: 'center', fontSize: 32, fontWeight: 800 }}>
              <span style={{ color: '#FFFFFF', backgroundColor: '#334155', padding: '14px 26px', borderRadius: 16 }}>
                Only 10,000 OTPs
              </span>
              <span style={{ color: '#FACC15', fontSize: 36 }}>vs</span>
              <span style={{ color: '#052E16', backgroundColor: '#4ADE80', padding: '14px 26px', borderRadius: 16 }}>
                Lakhs of Rides!
              </span>
            </div>
            {sec >= 13.8 && (
              <div
                style={{
                  marginTop: 10,
                  padding: '14px 34px',
                  borderRadius: 999,
                  backgroundColor: '#450A0A',
                  border: '3px solid #EF4444',
                  color: '#FCA5A5',
                  fontSize: 36,
                  fontWeight: 900,
                }}
              >
                Duplicate OTP = GUARANTEED ✓
              </div>
            )}
          </AbsoluteFill>
        );
      })()}

      {/* =======================================================
          FULL-SCREEN OVERLAY 3: Server Request & Packets (21.5 – 27.2s)
          ======================================================= */}
      {isFullServer && (() => {
        const localSec = sec - 21.5;
        const p1 = clamp((localSec - 0.6) / 1.8, 0, 1);
        const p2 = clamp((localSec - 2.0) / 1.8, 0, 1);
        const serverPulse = 1 + Math.sin(sec * 8) * 0.03;

        return (
          <AbsoluteFill
            style={{
              backgroundColor: FULL_OVERLAY_BG,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '180px 64px 520px',
              gap: 30,
              zIndex: 25,
            }}
          >
            <div
              style={{
                padding: '14px 34px',
                borderRadius: 999,
                backgroundColor: '#0F172A',
                border: '3px solid #38BDF8',
                color: '#BAE6FD',
                fontSize: 36,
                fontWeight: 900,
              }}
            >
              POST /api/rides/verify-otp
            </div>

            <div
              style={{
                width: 480,
                padding: '26px 32px',
                borderRadius: 28,
                backgroundColor: '#1E1B4B',
                border: '4px solid #818CF8',
                boxShadow: '0 0 46px rgba(99, 102, 241, 0.35)',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: 12,
                transform: `scale(${serverPulse.toFixed(3)})`,
              }}
            >
              <div style={{ display: 'flex', gap: 10 }}>
                <div style={{ width: 16, height: 16, borderRadius: '50%', backgroundColor: '#4ADE80' }} />
                <div style={{ width: 16, height: 16, borderRadius: '50%', backgroundColor: '#FACC15' }} />
                <div style={{ width: 16, height: 16, borderRadius: '50%', backgroundColor: '#38BDF8' }} />
              </div>
              <div style={{ color: '#FFFFFF', fontSize: 34, fontWeight: 900, letterSpacing: '0.04em' }}>
                BACKEND SERVER
              </div>
              <div style={{ color: '#C4B5FD', fontSize: 22, fontFamily: 'monospace', fontWeight: 700 }}>
                {p2 > 0.7 ? 'Verified: ride_id + otp ✓' : 'Listening for Ride Context'}
              </div>
            </div>

            {/* Dotted packet arcs */}
            <div style={{ position: 'relative', width: 820, height: 170 }}>
              <svg width="820" height="170" viewBox="0 0 820 170" style={{ position: 'absolute', inset: 0 }}>
                <path
                  d="M 180 165 Q 240 60 390 10"
                  fill="none"
                  stroke="#60A5FA"
                  strokeWidth="5"
                  strokeDasharray="12 10"
                  strokeDashoffset={-frame * 2.5}
                />
                <path
                  d="M 640 165 Q 580 60 430 10"
                  fill="none"
                  stroke="#FB923C"
                  strokeWidth="5"
                  strokeDasharray="12 10"
                  strokeDashoffset={-frame * 2.5}
                />
              </svg>

              {p1 > 0 && p1 < 1 && (
                <div
                  style={{
                    position: 'absolute',
                    left: 180 + p1 * 210 - 95,
                    top: 155 - p1 * 145 - 22,
                    padding: '8px 16px',
                    borderRadius: 14,
                    backgroundColor: '#1D4ED8',
                    border: '3px solid #93C5FD',
                    color: '#FFFFFF',
                    fontFamily: 'monospace',
                    fontSize: 20,
                    fontWeight: 800,
                    whiteSpace: 'nowrap',
                  }}
                >
                  {'{ #1024, 4821 }'}
                </div>
              )}

              {p2 > 0 && p2 < 1 && (
                <div
                  style={{
                    position: 'absolute',
                    left: 640 - p2 * 210 - 95,
                    top: 155 - p2 * 145 - 22,
                    padding: '8px 16px',
                    borderRadius: 14,
                    backgroundColor: '#C2410C',
                    border: '3px solid #FDBA74',
                    color: '#FFFFFF',
                    fontFamily: 'monospace',
                    fontSize: 20,
                    fontWeight: 800,
                    whiteSpace: 'nowrap',
                  }}
                >
                  {'{ #9981, 4821 }'}
                </div>
              )}
            </div>

            <div style={{ display: 'flex', justifyContent: 'center', gap: 80, alignItems: 'flex-end' }}>
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12 }}>
                <RapidoCharacter
                  variant="riderA"
                  facing="right"
                  size={300}
                  withBackdrop
                  expression="curious"
                  action="typingOtp"
                  lookAt="up"
                  phoneOtp="4821"
                  motionSeed={0.2}
                />
                <RoleBadge label="ride_id: #1024" color="#60A5FA" />
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12 }}>
                <RapidoCharacter
                  variant="riderB"
                  facing="left"
                  size={300}
                  withBackdrop
                  expression="thinking"
                  action="typingOtp"
                  lookAt="up"
                  phoneOtp="4821"
                  motionSeed={1.4}
                />
                <RoleBadge label="ride_id: #9981" color="#FB923C" />
              </div>
            </div>
          </AbsoluteFill>
        );
      })()}

      {/* =======================================================
          FULL-SCREEN OVERLAY 4: Captain Arrives on Scooter (30.5 – 34.8s)
          ======================================================= */}
      {isFullArrive && (() => {
        const rideIn = spring({
          frame: Math.max(0, frame - Math.round(30.5 * fps)),
          fps,
          config: { damping: 16, stiffness: 68, mass: 1.0 },
        });
        const scooterX = (1 - rideIn) * 440;
        const wheelSpin = (1 - rideIn) * 900;
        const started = sec >= 32.2;

        return (
          <AbsoluteFill
            style={{
              backgroundColor: FULL_OVERLAY_BG,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '180px 44px 520px',
              gap: 38,
              zIndex: 25,
            }}
          >
            <div
              style={{
                padding: '14px 36px',
                borderRadius: 999,
                backgroundColor: started ? '#14532D' : '#0F172A',
                border: `3px solid ${started ? '#4ADE80' : '#FACC15'}`,
                color: started ? '#BBF7D0' : '#FEF08A',
                fontSize: 36,
                fontWeight: 900,
              }}
            >
              {started ? '✓ Ride #1024 Verified & Started!' : 'Captain Arrives for Ride #1024'}
            </div>

            <div
              style={{
                position: 'relative',
                width: 920,
                display: 'flex',
                alignItems: 'flex-end',
                justifyContent: 'space-between',
                padding: '0 30px 24px',
                borderBottom: '8px solid #334155',
              }}
            >
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14 }}>
                <RapidoCharacter
                  variant="riderA"
                  facing="right"
                  size={330}
                  withBackdrop
                  accentColor={started ? '#4ADE80' : '#60A5FA'}
                  expression="happy"
                  action={started ? 'wave' : 'holdingPhone'}
                  lookAt="right"
                  phoneOtp="4821"
                  showOtpBadge
                  motionSeed={0}
                />
                <RoleBadge label="User Waiting (#1024)" color={started ? '#4ADE80' : '#60A5FA'} />
              </div>

              <div
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: 14,
                  transform: `translateX(${scooterX.toFixed(1)}px)`,
                }}
              >
                <div style={{ display: 'flex', alignItems: 'flex-end' }}>
                  <div style={{ marginRight: -70, marginBottom: 14, transform: 'scaleX(-1)' }}>
                    <ScooterMini wheelSpinDeg={wheelSpin} width={250} />
                  </div>
                  <RapidoCharacter
                    variant="captain"
                    facing="left"
                    size={330}
                    withBackdrop
                    accentColor={started ? '#4ADE80' : '#FACC15'}
                    expression={started ? 'happy' : 'explaining'}
                    action={started ? 'thumbsUp' : 'typingOtp'}
                    lookAt={started ? 'left' : 'phone'}
                    phoneOtp="4821"
                    showOtpBadge={started}
                    motionSeed={0.9}
                  />
                </div>
                <RoleBadge
                  label={started ? 'Verified Captain ✓' : 'Captain Arriving…'}
                  color={started ? '#4ADE80' : '#FACC15'}
                />
              </div>
            </div>
          </AbsoluteFill>
        );
      })()}

      {/* =======================================================
          UPPER-WALL STAGE (Speaker-Camera Beats)
          Centered symmetrically (left: 64, right: 64)
          ======================================================= */}
      {!hasFullOverlay && (
        <div
          style={{
            position: 'absolute',
            top: 170,
            left: 64,
            right: 64,
            height: 620,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 18,
            zIndex: 20,
          }}
        >
          {/* 0.0–3.9s: Opening Hook (Characters ABOVE speaker, NOT full screen!) */}
          {isBeat1Hook && (() => {
            const otpPop = sec >= 1.8;
            const shock = sec >= 2.5;
            const enterA = spring({ frame, fps, config: { damping: 14, stiffness: 130 } });
            const enterB = spring({ frame: Math.max(0, frame - 6), fps, config: { damping: 14, stiffness: 130 } });
            const vsPop = spring({ frame: Math.max(0, frame - Math.round(1.8 * fps)), fps, config: { damping: 11, stiffness: 180 } });
            return (
              <>
                {showLabels && (
                  <div
                    style={{
                      padding: '10px 28px',
                      borderRadius: 999,
                      backgroundColor: '#0F172A',
                      border: `3px solid ${shock ? '#EF4444' : '#FACC15'}`,
                      color: shock ? '#FCA5A5' : '#FEF08A',
                      fontSize: 30,
                      fontWeight: 900,
                    }}
                  >
                    {otpPop ? 'EXACT SAME OTP: 4821!' : '2 Rides Booked Together'}
                  </div>
                )}
                <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'center', gap: 18 }}>
                  <div style={{ transform: `translateX(${((1 - enterA) * -60).toFixed(1)}px)` }}>
                    <RapidoCharacter
                      variant="riderA"
                      facing="right"
                      size={295}
                      withBackdrop
                      expression={shock ? 'shocked' : 'curious'}
                      action={shock ? 'reactShock' : 'holdingPhone'}
                      lookAt={shock ? 'right' : 'phone'}
                      phoneOtp={otpPop ? '4821' : undefined}
                      showOtpBadge={otpPop}
                      motionSeed={0}
                    />
                  </div>
                  {otpPop && (
                    <div
                      style={{
                        marginBottom: 180,
                        padding: '8px 14px',
                        borderRadius: 16,
                        backgroundColor: '#EF4444',
                        color: '#FFFFFF',
                        fontSize: 34,
                        fontWeight: 900,
                        transform: `scale(${vsPop.toFixed(3)})`,
                      }}
                    >
                      =
                    </div>
                  )}
                  <div style={{ transform: `translateX(${((1 - enterB) * 60).toFixed(1)}px)` }}>
                    <RapidoCharacter
                      variant="riderB"
                      facing="left"
                      size={295}
                      withBackdrop
                      expression={shock ? 'shocked' : 'happy'}
                      action={shock ? 'reactShock' : 'holdingPhone'}
                      lookAt={shock ? 'left' : 'phone'}
                      phoneOtp={otpPop ? '4821' : undefined}
                      showOtpBadge={otpPop}
                      motionSeed={1.2}
                    />
                  </div>
                </div>
              </>
            );
          })()}

          {/* 3.9–9.0s: Captain Question + Crazy Bug */}
          {isBeat1bCaptainQ && (() => {
            const isBug = sec >= 6.9;
            const capIn = spring({
              frame: Math.max(0, frame - Math.round(3.9 * fps)),
              fps,
              config: { damping: 14, stiffness: 130 },
            });
            return (
              <>
                {showLabels && (
                  <div
                    style={{
                      padding: '10px 28px',
                      borderRadius: 999,
                      backgroundColor: '#0F172A',
                      border: `3px solid ${isBug ? '#EF4444' : '#FACC15'}`,
                      color: isBug ? '#FCA5A5' : '#FEF08A',
                      fontSize: 30,
                      fontWeight: 900,
                    }}
                  >
                    {isBug ? 'CRAZY BUG?!' : 'Can Captain Start the Other Ride?'}
                  </div>
                )}
                <div style={{ display: 'flex', alignItems: 'flex-end', gap: 14 }}>
                  <RapidoCharacter
                    variant="riderA"
                    facing="right"
                    size={235}
                    expression={isBug ? 'shocked' : 'curious'}
                    action="holdingPhone"
                    lookAt="right"
                    phoneOtp="4821"
                    motionSeed={0}
                  />
                  <div style={{ transform: `scale(${(0.85 + capIn * 0.15).toFixed(3)})` }}>
                    <RapidoCharacter
                      variant="captain"
                      facing="right"
                      size={285}
                      withBackdrop
                      accentColor={isBug ? '#EF4444' : '#FACC15'}
                      expression={isBug ? 'shocked' : 'thinking'}
                      action={isBug ? 'reactShock' : 'holdingPhone'}
                      lookAt="center"
                      phoneOtp="4821"
                      showOtpBadge
                      motionSeed={0.6}
                    />
                  </div>
                  <RapidoCharacter
                    variant="riderB"
                    facing="left"
                    size={235}
                    expression={isBug ? 'shocked' : 'curious'}
                    action="holdingPhone"
                    lookAt="left"
                    phoneOtp="4821"
                    motionSeed={1.3}
                  />
                </div>
              </>
            );
          })()}

          {/* 16.3–21.5s: Server Never Searches Just OTP 4821 */}
          {isBeat3ServerNever && (
            <div style={{ width: '100%', maxWidth: 850, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 20 }}>
              <div
                style={{
                  width: 470,
                  padding: '16px 26px',
                  borderRadius: 22,
                  backgroundColor: 'rgba(30, 27, 75, 0.94)',
                  border: '3px solid #818CF8',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                }}
              >
                <div style={{ display: 'flex', gap: 8 }}>
                  <div style={{ width: 12, height: 12, borderRadius: '50%', backgroundColor: '#4ADE80' }} />
                  <div style={{ width: 12, height: 12, borderRadius: '50%', backgroundColor: '#FACC15' }} />
                  <div style={{ width: 12, height: 12, borderRadius: '50%', backgroundColor: '#38BDF8' }} />
                </div>
                <span style={{ color: '#FFFFFF', fontSize: 26, fontWeight: 900 }}>POST /verify-otp</span>
              </div>

              <div
                style={{
                  width: '100%',
                  padding: '28px 28px',
                  borderRadius: 24,
                  backgroundColor: 'rgba(15, 23, 42, 0.94)',
                  border: '4px solid #EF4444',
                  textAlign: 'center',
                  fontFamily: 'monospace',
                  fontSize: 30,
                  color: '#FCA5A5',
                  fontWeight: 900,
                }}
              >
                ❌ NEVER: WHERE otp = &apos;4821&apos;
              </div>
            </div>
          )}

          {/* 27.2–30.5s: OTP = Handshake */}
          {isBeat4Handshake && (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16 }}>
              <div
                style={{
                  padding: '12px 30px',
                  borderRadius: 999,
                  backgroundColor: '#0F172A',
                  border: '3px solid #FACC15',
                  color: '#FEF08A',
                  fontSize: 32,
                  fontWeight: 900,
                }}
              >
                OTP Password Nahi → HANDSHAKE
              </div>
              <div style={{ display: 'flex', alignItems: 'flex-end', gap: 28 }}>
                <RapidoCharacter variant="riderA" facing="right" size={270} withBackdrop expression="happy" action="wave" lookAt="right" motionSeed={0} />
                <div style={{ marginBottom: 150, fontSize: 64 }}>🤝</div>
                <RapidoCharacter variant="captain" facing="left" size={270} withBackdrop expression="happy" action="thumbsUp" lookAt="left" motionSeed={0.8} />
              </div>
            </div>
          )}

          {/* 34.8–40.3s: Other User's Ride (#9981) Does NOT Exist on Captain's Phone */}
          {isBeat4cOtherBlocked && (
            <div style={{ width: '100%', maxWidth: 850, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 18 }}>
              <div
                style={{
                  padding: '10px 30px',
                  borderRadius: 999,
                  backgroundColor: '#450A0A',
                  border: '3px solid #EF4444',
                  color: '#FCA5A5',
                  fontSize: 28,
                  fontWeight: 900,
                }}
              >
                RIDE #9981 Captain Ke App Mein Hai Hi Nahi!
              </div>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 36 }}>
                <RapidoCharacter
                  variant="captain"
                  facing="right"
                  size={255}
                  withBackdrop
                  accentColor="#4ADE80"
                  expression="relieved"
                  action="holdingPhone"
                  lookAt="phone"
                  phoneOtp="#1024"
                  showOtpBadge
                  motionSeed={0.4}
                />
                <div style={{ fontSize: 64, fontWeight: 900, color: '#EF4444' }}>✕</div>
                <div style={{ opacity: 0.72, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8 }}>
                  <RapidoCharacter
                    variant="riderB"
                    facing="left"
                    size={255}
                    withBackdrop
                    accentColor="#64748B"
                    expression="curious"
                    action="holdingPhone"
                    lookAt="phone"
                    phoneOtp="4821"
                    showOtpBadge
                    motionSeed={1.5}
                  />
                  <div
                    style={{
                      padding: '6px 18px',
                      borderRadius: 12,
                      backgroundColor: '#334155',
                      color: '#E2E8F0',
                      fontSize: 22,
                      fontWeight: 800,
                    }}
                  >
                    🔒 #9981 LOCKED
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* 40.3–44.8s: Bank 6-digit vs Ride 4-digit */}
          {isBeat5BankVsRide && (() => {
            const pop = spring({
              frame: Math.max(0, frame - Math.round(40.3 * fps)),
              fps,
              config: { damping: 12, stiffness: 150 },
            });
            return (
              <div style={{ display: 'flex', gap: 24, width: '100%', maxWidth: 820, transform: `scale(${pop.toFixed(3)})` }}>
                <div
                  style={{
                    flex: 1,
                    padding: '32px 24px',
                    borderRadius: 26,
                    backgroundColor: 'rgba(15, 23, 42, 0.94)',
                    border: '4px solid #FACC15',
                    textAlign: 'center',
                  }}
                >
                  <div style={{ color: '#FEF08A', fontSize: 28, fontWeight: 800 }}>BANK OTP</div>
                  <div style={{ color: '#FFFFFF', fontSize: 54, fontWeight: 900, fontFamily: 'monospace', marginTop: 10 }}>
                    6-DIGIT
                  </div>
                  <div style={{ color: '#94A3B8', fontSize: 24, marginTop: 8 }}>10,00,000 combos</div>
                </div>
                <div
                  style={{
                    flex: 1,
                    padding: '32px 24px',
                    borderRadius: 26,
                    backgroundColor: 'rgba(15, 23, 42, 0.94)',
                    border: '4px solid #A78BFA',
                    textAlign: 'center',
                  }}
                >
                  <div style={{ color: '#E9D5FF', fontSize: 28, fontWeight: 800 }}>RIDE OTP</div>
                  <div style={{ color: '#FFFFFF', fontSize: 54, fontWeight: 900, fontFamily: 'monospace', marginTop: 10 }}>
                    4-DIGIT
                  </div>
                  <div style={{ color: '#94A3B8', fontSize: 24, marginTop: 8 }}>10,000 combos</div>
                </div>
              </div>
            );
          })()}

          {/* 44.8–48.8s: Pinned Comment (NO characters) */}
          {isBeat6Pinned && (() => {
            const pop = spring({
              frame: Math.max(0, frame - Math.round(44.8 * fps)),
              fps,
              config: { damping: 12, stiffness: 150 },
            });
            const bounceY = Math.sin(sec * 7) * 8;
            return (
              <div
                style={{
                  padding: '30px 44px',
                  borderRadius: 28,
                  backgroundColor: 'rgba(15, 23, 42, 0.94)',
                  border: '4px solid #FACC15',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: 14,
                  transform: `scale(${pop.toFixed(3)})`,
                  boxShadow: '0 18px 44px rgba(0,0,0,0.45)',
                }}
              >
                <div style={{ color: '#FEF08A', fontSize: 38, fontWeight: 900 }}>
                  Answer in Pinned Comment
                </div>
                <div style={{ color: '#CBD5E1', fontSize: 28, fontWeight: 700 }}>
                  Check the first comment below
                </div>
                <div style={{ fontSize: 48, transform: `translateY(${bounceY.toFixed(1)}px)` }}>
                  👇
                </div>
              </div>
            );
          })()}

          {/* 48.8–52.6s: Follow & Like CTA (NO characters!) */}
          {isBeat6FollowLike && (() => {
            const followPop = spring({
              frame: Math.max(0, frame - Math.round(48.8 * fps)),
              fps,
              config: { damping: 11, stiffness: 170 },
            });
            const likePop = spring({
              frame: Math.max(0, frame - Math.round(49.6 * fps)),
              fps,
              config: { damping: 11, stiffness: 170 },
            });
            const heartPulse = 1 + Math.sin(sec * 10) * 0.08;

            return (
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 28 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 26 }}>
                  {/* FOLLOW Button (Exact Instagram #4A5DF9 blue/indigo) */}
                  <div
                    style={{
                      padding: '20px 44px',
                      borderRadius: 18,
                      backgroundColor: '#4A5DF9',
                      color: '#FFFFFF',
                      fontSize: 38,
                      fontWeight: 700,
                      letterSpacing: '0.01em',
                      display: 'flex',
                      alignItems: 'center',
                      gap: 12,
                      transform: `scale(${followPop.toFixed(3)})`,
                      boxShadow: '0 12px 30px rgba(74, 93, 249, 0.4)',
                    }}
                  >
                    <span>Follow</span>
                  </div>

                  {/* LIKE Button (Exact Instagram #FF3040 heart red) */}
                  <div
                    style={{
                      padding: '20px 40px',
                      borderRadius: 18,
                      backgroundColor: '#FFFFFF',
                      color: '#0C1014',
                      fontSize: 38,
                      fontWeight: 700,
                      letterSpacing: '0.01em',
                      display: 'flex',
                      alignItems: 'center',
                      gap: 14,
                      transform: `scale(${likePop.toFixed(3)})`,
                      boxShadow: '0 12px 30px rgba(0, 0, 0, 0.28)',
                    }}
                  >
                    <svg
                      width="40"
                      height="40"
                      viewBox="0 0 24 24"
                      fill="#FF3040"
                      style={{ transform: `scale(${heartPulse.toFixed(3)})` }}
                    >
                      <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
                    </svg>
                    <span>Like</span>
                  </div>
                </div>

                <div
                  style={{
                    padding: '12px 28px',
                    borderRadius: 999,
                    backgroundColor: 'rgba(15, 23, 42, 0.9)',
                    border: '2px solid #475569',
                    color: '#E2E8F0',
                    fontSize: 28,
                    fontWeight: 800,
                  }}
                >
                  For more daily tech secrets
                </div>
              </div>
            );
          })()}
        </div>
      )}

      {showCaptions && <CaptionsOverlay sec={sec} />}
    </AbsoluteFill>
  );
}
