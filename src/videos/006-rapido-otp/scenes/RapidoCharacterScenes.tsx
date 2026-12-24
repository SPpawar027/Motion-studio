import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { RapidoCharacter } from '../../../components/visuals/characters/RapidoCharacter';
import type { SceneRenderProps } from '../../../types/video';
import { clamp, greenSafeOpacity } from '../../../utils/animation';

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

function ScooterSvg({ wheelSpinDeg }: { wheelSpinDeg: number }) {
  return (
    <svg width="260" height="160" viewBox="0 0 260 160" style={{ overflow: 'visible' }}>
      {/* Rear wheel */}
      <g transform={`translate(58, 126) rotate(${wheelSpinDeg.toFixed(1)})`}>
        <circle cx="0" cy="0" r="28" fill="#1E293B" stroke="#0F172A" strokeWidth="6" />
        <circle cx="0" cy="0" r="14" fill="#64748B" />
        <line x1="-14" y1="0" x2="14" y2="0" stroke="#CBD5E1" strokeWidth="3" />
        <line x1="0" y1="-14" x2="0" y2="14" stroke="#CBD5E1" strokeWidth="3" />
      </g>
      {/* Front wheel */}
      <g transform={`translate(204, 126) rotate(${wheelSpinDeg.toFixed(1)})`}>
        <circle cx="0" cy="0" r="28" fill="#1E293B" stroke="#0F172A" strokeWidth="6" />
        <circle cx="0" cy="0" r="14" fill="#64748B" />
        <line x1="-14" y1="0" x2="14" y2="0" stroke="#CBD5E1" strokeWidth="3" />
        <line x1="0" y1="-14" x2="0" y2="14" stroke="#CBD5E1" strokeWidth="3" />
      </g>
      {/* Scooter body */}
      <path
        d="M 40 94 Q 60 66 108 72 L 128 104 L 166 104 L 178 44 L 198 44 L 210 108 L 190 124 L 44 124 Q 30 112 40 94 Z"
        fill="#FACC15"
        stroke="#181A2A"
        strokeWidth="5"
        strokeLinejoin="round"
      />
      {/* Seat */}
      <path
        d="M 56 68 Q 92 56 124 66 L 120 78 L 58 78 Z"
        fill="#1E293B"
        stroke="#0F172A"
        strokeWidth="4"
      />
      {/* Handlebar + Headlight */}
      <rect x="164" y="28" width="42" height="12" rx="6" fill="#334155" stroke="#0F172A" strokeWidth="3" />
      <circle cx="212" cy="56" r="10" fill="#FEF08A" stroke="#181A2A" strokeWidth="3" />
    </svg>
  );
}

/**
 * Scene 1: Rider A & Friend standing, both get the exact same OTP (4821) and react dynamically.
 */
export function RapidoScene1SameOtpHook({ theme, options }: SceneRenderProps) {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const showLabels = options.showLabels !== false;

  const enterA = spring({ frame, fps, config: { damping: 14, stiffness: 130 } });
  const enterB = spring({
    frame: Math.max(0, frame - 8),
    fps,
    config: { damping: 14, stiffness: 130 },
  });

  const otpReveal = frame > fps * 1.4;
  const shocked = frame > fps * 2.1;

  const vsPop = spring({
    frame: Math.max(0, frame - Math.round(fps * 1.5)),
    fps,
    config: { damping: 11, stiffness: 180 },
  });

  const fadeIn = greenSafeOpacity(
    interpolate(frame, [0, 12], [0, 1], { extrapolateRight: 'clamp' }),
    theme.isGreenScreen,
  );

  return (
    <AbsoluteFill
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '220px 44px 340px',
        gap: 44,
        opacity: fadeIn,
      }}
    >
      {showLabels && (
        <div
          style={{
            padding: '14px 36px',
            borderRadius: 999,
            backgroundColor: '#0F172A',
            border: `3px solid ${shocked ? '#EF4444' : '#FACC15'}`,
            color: '#FEF08A',
            fontSize: 38,
            fontWeight: 900,
            textAlign: 'center',
          }}
        >
          {shocked ? 'EXACT SAME OTP?! (4821)' : 'Both Booked at the Same Time…'}
        </div>
      )}

      <div
        style={{
          display: 'flex',
          alignItems: 'flex-end',
          justifyContent: 'center',
          gap: 14,
          width: '100%',
        }}
      >
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 14,
            transform: `translateX(${((1 - enterA) * -90).toFixed(1)}px)`,
          }}
        >
          <RapidoCharacter
            variant="riderA"
            facing="right"
            size={360}
            withBackdrop
            expression={shocked ? 'shocked' : 'curious'}
            action={shocked ? 'reactShock' : 'holdingPhone'}
            lookAt={shocked ? 'right' : 'phone'}
            phoneOtp={otpReveal ? '4821' : undefined}
            showOtpBadge={otpReveal}
            motionSeed={0}
          />
          {showLabels && <RoleBadge label="Rider A (#1024)" color="#60A5FA" />}
        </div>

        <div
          style={{
            marginBottom: 210,
            padding: '12px 18px',
            borderRadius: 20,
            backgroundColor: shocked ? '#EF4444' : '#334155',
            color: '#FFFFFF',
            fontSize: 38,
            fontWeight: 900,
            transform: `scale(${vsPop.toFixed(3)})`,
            boxShadow: '0 8px 20px rgba(0,0,0,0.28)',
          }}
        >
          =
        </div>

        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 14,
            transform: `translateX(${((1 - enterB) * 90).toFixed(1)}px)`,
          }}
        >
          <RapidoCharacter
            variant="riderB"
            facing="left"
            size={360}
            withBackdrop
            expression={shocked ? 'shocked' : 'happy'}
            action={shocked ? 'reactShock' : 'holdingPhone'}
            lookAt={shocked ? 'left' : 'phone'}
            phoneOtp={otpReveal ? '4821' : undefined}
            showOtpBadge={otpReveal}
            motionSeed={1.3}
          />
          {showLabels && <RoleBadge label="Friend (#9981)" color="#FB923C" />}
        </div>
      </div>
    </AbsoluteFill>
  );
}

/**
 * Scene 2: Animated API server requests travelling from Rider A & Friend to Backend Server.
 */
export function RapidoScene2ServerRequest({ theme, options }: SceneRenderProps) {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const showLabels = options.showLabels !== false;
  const sec = frame / fps;

  const p1 = clamp((sec - 0.5) / 1.4, 0, 1);
  const p2 = clamp((sec - 1.3) / 1.4, 0, 1);
  const serverPulse = 1 + Math.sin(sec * 8) * 0.03;

  const fadeIn = greenSafeOpacity(
    interpolate(frame, [0, 10], [0, 1], { extrapolateRight: 'clamp' }),
    theme.isGreenScreen,
  );

  return (
    <AbsoluteFill
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '220px 44px 320px',
        gap: 28,
        opacity: fadeIn,
      }}
    >
      {showLabels && (
        <div
          style={{
            padding: '12px 32px',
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
      )}

      {/* Backend Server Card */}
      <div
        style={{
          width: 440,
          padding: '24px 30px',
          borderRadius: 28,
          backgroundColor: '#1E1B4B',
          border: '4px solid #818CF8',
          boxShadow: '0 0 40px rgba(99, 102, 241, 0.35)',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 12,
          transform: `scale(${serverPulse.toFixed(3)})`,
        }}
      >
        <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
          <div style={{ width: 16, height: 16, borderRadius: '50%', backgroundColor: '#4ADE80' }} />
          <div style={{ width: 16, height: 16, borderRadius: '50%', backgroundColor: '#FACC15' }} />
          <div style={{ width: 16, height: 16, borderRadius: '50%', backgroundColor: '#38BDF8' }} />
        </div>
        <div style={{ color: '#FFFFFF', fontSize: 32, fontWeight: 900, letterSpacing: '0.04em' }}>
          BACKEND SERVER
        </div>
        <div style={{ color: '#C4B5FD', fontSize: 22, fontFamily: 'monospace', fontWeight: 700 }}>
          {p2 > 0.85 ? 'Checking Ride ID + OTP…' : 'Listening for Ride Context'}
        </div>
      </div>

      {/* Animated Request Packets Lane */}
      <div style={{ position: 'relative', width: 820, height: 160 }}>
        {/* Dotted Lines */}
        <svg width="820" height="160" viewBox="0 0 820 160" style={{ position: 'absolute', inset: 0 }}>
          <path
            d="M 180 155 Q 240 60 390 10"
            fill="none"
            stroke="#60A5FA"
            strokeWidth="5"
            strokeDasharray="12 10"
            strokeDashoffset={-frame * 2.5}
          />
          <path
            d="M 640 155 Q 580 60 430 10"
            fill="none"
            stroke="#FB923C"
            strokeWidth="5"
            strokeDasharray="12 10"
            strokeDashoffset={-frame * 2.5}
          />
        </svg>

        {/* Packet A */}
        {p1 > 0 && p1 < 1 && (
          <div
            style={{
              position: 'absolute',
              left: 180 + p1 * 210 - 95,
              top: 150 - p1 * 145 - 24,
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

        {/* Packet B */}
        {p2 > 0 && p2 < 1 && (
          <div
            style={{
              position: 'absolute',
              left: 640 - p2 * 210 - 95,
              top: 150 - p2 * 145 - 24,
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

      {/* Standing Users sending requests */}
      <div style={{ display: 'flex', justifyContent: 'center', gap: 90, alignItems: 'flex-end' }}>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10 }}>
          <RapidoCharacter
            variant="riderA"
            facing="right"
            size={310}
            withBackdrop
            expression="curious"
            action="typingOtp"
            lookAt="up"
            phoneOtp="4821"
            motionSeed={0.2}
          />
          {showLabels && <RoleBadge label="ride_id: #1024" color="#60A5FA" />}
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10 }}>
          <RapidoCharacter
            variant="riderB"
            facing="left"
            size={310}
            withBackdrop
            expression="thinking"
            action="typingOtp"
            lookAt="up"
            phoneOtp="4821"
            motionSeed={1.4}
          />
          {showLabels && <RoleBadge label="ride_id: #9981" color="#FB923C" />}
        </div>
      </div>
    </AbsoluteFill>
  );
}

/**
 * Scene 3: SQL DB Verification showing identical OTPs isolated by unique Ride ID.
 */
export function RapidoScene3DbVerify({ theme, options }: SceneRenderProps) {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const showLabels = options.showLabels !== false;
  const sec = frame / fps;

  const matched = sec >= 2.5;
  const locked = sec >= 3.1;
  const scanProgress = clamp((sec - 0.5) / 1.9, 0, 1);

  const fadeIn = greenSafeOpacity(
    interpolate(frame, [0, 10], [0, 1], { extrapolateRight: 'clamp' }),
    theme.isGreenScreen,
  );

  return (
    <AbsoluteFill
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '220px 56px 340px',
        gap: 36,
        opacity: fadeIn,
      }}
    >
      {showLabels && (
        <div
          style={{
            padding: '12px 34px',
            borderRadius: 999,
            backgroundColor: '#0F172A',
            border: '3px solid #A78BFA',
            color: '#E9D5FF',
            fontSize: 36,
            fontWeight: 900,
          }}
        >
          Database Verification Query
        </div>
      )}

      {/* SQL Code Block */}
      <div
        style={{
          width: '100%',
          maxWidth: 880,
          padding: '28px 36px',
          borderRadius: 24,
          backgroundColor: '#0F172A',
          border: '3px solid #475569',
          fontFamily: 'monospace',
          fontSize: 30,
          lineHeight: 1.55,
          color: '#E2E8F0',
          boxShadow: '0 16px 40px rgba(0,0,0,0.45)',
        }}
      >
        <div>
          <span style={{ color: '#C084FC', fontWeight: 800 }}>SELECT</span> status{' '}
          <span style={{ color: '#C084FC', fontWeight: 800 }}>FROM</span> rides
        </div>
        <div>
          <span style={{ color: '#C084FC', fontWeight: 800 }}>WHERE</span>{' '}
          <span style={{ color: '#38BDF8', fontWeight: 800 }}>ride_id = 1024</span>
        </div>
        <div>
          <span style={{ color: '#C084FC', fontWeight: 800 }}>  AND</span>{' '}
          <span style={{ color: '#FACC15', fontWeight: 800 }}>otp = &apos;4821&apos;</span>;
        </div>
        {/* Progress bar */}
        <div
          style={{
            marginTop: 18,
            height: 8,
            width: '100%',
            borderRadius: 999,
            backgroundColor: '#1E293B',
            overflow: 'hidden',
          }}
        >
          <div
            style={{
              height: '100%',
              width: `${Math.round(scanProgress * 100)}%`,
              backgroundColor: matched ? '#4ADE80' : '#38BDF8',
              borderRadius: 999,
            }}
          />
        </div>
      </div>

      {/* DB Record Cards */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 26, width: '100%', maxWidth: 880 }}>
        {/* Row A */}
        <div
          style={{
            padding: '28px 34px',
            borderRadius: 24,
            backgroundColor: matched ? '#052E16' : '#1E293B',
            border: `4px solid ${matched ? '#4ADE80' : '#60A5FA'}`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            transform: `scale(${matched ? 1.03 : 1})`,
            boxShadow: matched ? '0 0 36px rgba(74, 222, 128, 0.3)' : 'none',
          }}
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            <span style={{ color: '#93C5FD', fontFamily: 'monospace', fontSize: 28, fontWeight: 800 }}>
              RIDE #1024
            </span>
            <span style={{ color: '#FFFFFF', fontFamily: 'monospace', fontSize: 34, fontWeight: 900 }}>
              OTP: 4821
            </span>
          </div>
          <div
            style={{
              padding: '12px 26px',
              borderRadius: 16,
              backgroundColor: matched ? '#16A34A' : '#334155',
              color: '#FFFFFF',
              fontSize: 28,
              fontWeight: 900,
            }}
          >
            {matched ? '✓ START ALLOWED' : 'CHECKING…'}
          </div>
        </div>

        {/* Row B */}
        <div
          style={{
            padding: '28px 34px',
            borderRadius: 24,
            backgroundColor: '#1E293B',
            border: `4px solid ${locked ? '#64748B' : '#FB923C'}`,
            opacity: locked ? 0.65 : 1,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            <span style={{ color: '#FDBA74', fontFamily: 'monospace', fontSize: 28, fontWeight: 800 }}>
              RIDE #9981
            </span>
            <span style={{ color: '#FFFFFF', fontFamily: 'monospace', fontSize: 34, fontWeight: 900 }}>
              OTP: 4821
            </span>
          </div>
          <div
            style={{
              padding: '12px 26px',
              borderRadius: 16,
              backgroundColor: '#334155',
              color: locked ? '#CBD5E1' : '#FFFFFF',
              fontSize: 28,
              fontWeight: 900,
            }}
          >
            {locked ? 'LOCKED (OTHER RIDE)' : 'UNASSIGNED'}
          </div>
        </div>
      </div>

      {/* Tiny animated captain checking */}
      <RapidoCharacter
        variant="captain"
        facing="right"
        size={250}
        withBackdrop
        accentColor={matched ? '#4ADE80' : '#FACC15'}
        expression={matched ? 'happy' : 'thinking'}
        action={matched ? 'thumbsUp' : 'typingOtp'}
        lookAt={matched ? 'center' : 'phone'}
        phoneOtp="4821"
        motionSeed={0.5}
      />
    </AbsoluteFill>
  );
}

/**
 * Scene 4: User standing on the left, Captain arrives on scooter from right, types OTP & starts ride.
 */
export function RapidoScene4RiderArrives({ theme, options }: SceneRenderProps) {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const showLabels = options.showLabels !== false;
  const sec = frame / fps;

  // Captain rides in from right (0s -> 1.6s)
  const rideIn = spring({
    frame,
    fps,
    config: { damping: 16, stiffness: 65, mass: 1.1 },
  });
  const scooterX = (1 - rideIn) * 560;
  const wheelSpin = (1 - rideIn) * 900;

  const typedCount = Math.min(4, Math.max(0, Math.floor((sec - 1.8) * 3)));
  const currentOtp =
    typedCount > 0 ? '4821'.slice(0, typedCount).padEnd(4, '•') : undefined;
  const verified = sec >= 3.3;

  const fadeIn = greenSafeOpacity(
    interpolate(frame, [0, 10], [0, 1], { extrapolateRight: 'clamp' }),
    theme.isGreenScreen,
  );

  return (
    <AbsoluteFill
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '220px 36px 320px',
        gap: 36,
        opacity: fadeIn,
      }}
    >
      {showLabels && (
        <div
          style={{
            padding: '14px 36px',
            borderRadius: 999,
            backgroundColor: verified ? '#14532D' : '#0F172A',
            border: `3px solid ${verified ? '#4ADE80' : '#FACC15'}`,
            color: verified ? '#BBF7D0' : '#FEF08A',
            fontSize: 38,
            fontWeight: 900,
          }}
        >
          {verified ? '✓ Ride #1024 Started!' : 'Captain Arrives for Ride #1024'}
        </div>
      )}

      {/* Stage with road line */}
      <div
        style={{
          position: 'relative',
          width: 960,
          height: 520,
          display: 'flex',
          alignItems: 'flex-end',
          justifyContent: 'space-between',
          padding: '0 40px 26px',
        }}
      >
        {/* Subtle road line */}
        <div
          style={{
            position: 'absolute',
            left: 20,
            right: 20,
            bottom: 18,
            height: 8,
            borderRadius: 999,
            backgroundColor: '#334155',
          }}
        />

        {/* User standing & waiting */}
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10, zIndex: 2 }}>
          <RapidoCharacter
            variant="riderA"
            facing="right"
            size={330}
            withBackdrop
            accentColor={verified ? '#4ADE80' : '#60A5FA'}
            expression={verified ? 'happy' : 'curious'}
            action={verified ? 'wave' : 'holdingPhone'}
            lookAt="right"
            phoneOtp="4821"
            showOtpBadge
            motionSeed={0}
          />
          {showLabels && <RoleBadge label="User Waiting (#1024)" color={verified ? '#4ADE80' : '#60A5FA'} />}
        </div>

        {/* Captain riding in on scooter */}
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 10,
            transform: `translateX(${scooterX.toFixed(1)}px)`,
            zIndex: 3,
          }}
        >
          <div style={{ position: 'relative', display: 'flex', alignItems: 'flex-end', gap: 0 }}>
            <div style={{ marginRight: -70, marginBottom: 14, transform: 'scaleX(-1)' }}>
              <ScooterSvg wheelSpinDeg={wheelSpin} />
            </div>
            <RapidoCharacter
              variant="captain"
              facing="left"
              size={330}
              withBackdrop
              accentColor={verified ? '#4ADE80' : '#FACC15'}
              expression={verified ? 'happy' : 'explaining'}
              action={verified ? 'thumbsUp' : 'typingOtp'}
              lookAt={verified ? 'left' : 'phone'}
              phoneOtp={currentOtp}
              showOtpBadge={Boolean(currentOtp)}
              motionSeed={0.9}
            />
          </div>
          {showLabels && (
            <RoleBadge
              label={verified ? 'Verified Captain ✓' : 'Captain Arriving…'}
              color={verified ? '#4ADE80' : '#FACC15'}
            />
          )}
        </div>
      </div>
    </AbsoluteFill>
  );
}

/**
 * Scene 5: Full animated cast together.
 */
export function RapidoScene5CastShowcase({ theme, options }: SceneRenderProps) {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const showLabels = options.showLabels !== false;

  const enter = spring({ frame, fps, config: { damping: 14, stiffness: 120 } });
  const fadeIn = greenSafeOpacity(
    interpolate(frame, [0, 10], [0, 1], { extrapolateRight: 'clamp' }),
    theme.isGreenScreen,
  );

  return (
    <AbsoluteFill
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '220px 36px 340px',
        gap: 44,
        opacity: fadeIn,
      }}
    >
      {showLabels && (
        <div
          style={{
            padding: '14px 36px',
            borderRadius: 999,
            backgroundColor: '#0F172A',
            border: '3px solid #A78BFA',
            color: '#FFFFFF',
            fontSize: 38,
            fontWeight: 900,
          }}
        >
          Same OTP ≠ Same Ride
        </div>
      )}

      <div
        style={{
          display: 'flex',
          alignItems: 'flex-end',
          justifyContent: 'center',
          gap: 10,
          transform: `translateY(${((1 - enter) * 40).toFixed(1)}px)`,
        }}
      >
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12 }}>
          <RapidoCharacter
            variant="riderA"
            facing="right"
            size={300}
            withBackdrop
            expression="explaining"
            action="wave"
            lookAt="center"
            motionSeed={0}
          />
          {showLabels && <RoleBadge label="Rider A" color="#60A5FA" />}
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12 }}>
          <RapidoCharacter
            variant="captain"
            facing="right"
            size={330}
            withBackdrop
            expression="happy"
            action="thumbsUp"
            lookAt="center"
            phoneOtp="4821"
            showOtpBadge
            motionSeed={1.1}
          />
          {showLabels && <RoleBadge label="Captain" color="#FACC15" />}
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12 }}>
          <RapidoCharacter
            variant="riderB"
            facing="left"
            size={300}
            withBackdrop
            expression="curious"
            action="pointing"
            lookAt="left"
            motionSeed={2.2}
          />
          {showLabels && <RoleBadge label="Friend" color="#FB923C" />}
        </div>
      </div>
    </AbsoluteFill>
  );
}
