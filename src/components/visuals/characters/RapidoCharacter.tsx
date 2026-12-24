import { useCurrentFrame, useVideoConfig } from 'remotion';

export type RapidoCharacterVariant = 'riderA' | 'riderB' | 'captain';

export type RapidoExpression =
  | 'neutral'
  | 'curious'
  | 'shocked'
  | 'explaining'
  | 'happy'
  | 'relieved'
  | 'thinking';

export type RapidoAction =
  | 'idle'
  | 'holdingPhone'
  | 'typingOtp'
  | 'reactShock'
  | 'pointing'
  | 'thumbsUp'
  | 'wave';

export type RapidoLookAt = 'center' | 'phone' | 'left' | 'right' | 'up';

export interface RapidoCharacterProps {
  variant: RapidoCharacterVariant;
  expression?: RapidoExpression;
  action?: RapidoAction;
  lookAt?: RapidoLookAt;
  facing?: 'left' | 'right';
  size?: number;
  /** Optional OTP string (e.g. "4821") displayed on the character's glowing phone */
  phoneOtp?: string;
  /** Show a floating OTP pill badge beside the phone */
  showOtpBadge?: boolean;
  /** Stagger blinking & breathing across characters on screen */
  motionSeed?: number;
  /** Optional subtle circular studio glow backdrop */
  withBackdrop?: boolean;
  /** Optional accent color override for backdrop ring */
  accentColor?: string;
}

interface CharacterStyle {
  ink: string;
  skin: string;
  skinShade: string;
  hair: string;
  topMain: string;
  topShade: string;
  topAccent: string;
  pants: string;
  pantsShade: string;
  shoeMain: string;
  shoeAccent: string;
  ringBg: string;
  ringBorder: string;
}

const STYLES: Record<RapidoCharacterVariant, CharacterStyle> = {
  riderA: {
    ink: '#181A2A',
    skin: '#E6A97D',
    skinShade: '#C98A60',
    hair: '#1D1B22',
    topMain: '#2A4B7C',
    topShade: '#1E3659',
    topAccent: '#3B649F',
    pants: '#2B303E',
    pantsShade: '#1E222D',
    shoeMain: '#F8FAFC',
    shoeAccent: '#2A4B7C',
    ringBg: 'rgba(42, 75, 124, 0.14)',
    ringBorder: '#60A5FA',
  },
  riderB: {
    ink: '#181A2A',
    skin: '#EDB68A',
    skinShade: '#CF9368',
    hair: '#241B19',
    topMain: '#F26B4F',
    topShade: '#D14F36',
    topAccent: '#FF8E73',
    pants: '#323643',
    pantsShade: '#222630',
    shoeMain: '#FFFFFF',
    shoeAccent: '#CBD5E1',
    ringBg: 'rgba(242, 107, 79, 0.14)',
    ringBorder: '#FB923C',
  },
  captain: {
    ink: '#181A2A',
    skin: '#D69469',
    skinShade: '#B67750',
    hair: '#1A1617',
    topMain: '#FACC15',
    topShade: '#D4A50B',
    topAccent: '#232634',
    pants: '#282C38',
    pantsShade: '#1B1E28',
    shoeMain: '#252936',
    shoeAccent: '#FACC15',
    ringBg: 'rgba(250, 204, 21, 0.15)',
    ringBorder: '#FACC15',
  },
};

function getPupilOffset(lookAt: RapidoLookAt): { x: number; y: number } {
  switch (lookAt) {
    case 'phone':
      return { x: 4.5, y: 1.5 };
    case 'left':
      return { x: -4, y: 0 };
    case 'right':
      return { x: 4, y: 0 };
    case 'up':
      return { x: 0, y: -3.5 };
    default:
      return { x: 0, y: 0 };
  }
}

/**
 * Continuously animated, frame-driven SVG character for Reel 33 (Rapido OTP Explainer).
 * Uses only Remotion's useCurrentFrame() and useVideoConfig() so preview & export stay identical.
 */
export function RapidoCharacter({
  variant,
  expression = 'curious',
  action = 'holdingPhone',
  lookAt = 'phone',
  facing = 'right',
  size = 440,
  phoneOtp,
  showOtpBadge = false,
  motionSeed = 0,
  withBackdrop = false,
  accentColor,
}: RapidoCharacterProps) {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps + motionSeed;
  const s = STYLES[variant];

  // Continuous living motion (breathing, subtle sway, head bob)
  const breath = Math.sin(t * 2.7);
  const sway = Math.sin(t * 1.45);
  const energyPulse = Math.sin(t * 6.2);

  const isShocked = expression === 'shocked' || action === 'reactShock';
  const isTyping = action === 'typingOtp';
  const isWave = action === 'wave';

  const bodyBobY = breath * 2.4 + (isShocked ? Math.abs(Math.sin(t * 12)) * -4.5 : 0);
  const torsoScaleY = 1 + breath * 0.014;
  const headTilt =
    sway * 2.6 +
    (expression === 'curious' || expression === 'thinking' ? 4.5 : 0) +
    (isShocked ? Math.sin(t * 18) * 1.8 : 0);
  const headBobY =
    breath * 1.4 +
    (expression === 'explaining' || expression === 'happy' ? Math.sin(t * 5.2) * 2.1 : 0);

  // Staggered natural blinking (~every 3.4s)
  const blinkCycle = t % 3.4;
  const isBlinking =
    !isShocked && ((blinkCycle > 3.16 && blinkCycle < 3.31) || (t % 7.9 > 7.72 && t % 7.9 < 7.86));

  const pupil = getPupilOffset(lookAt);

  // Arm angles driven by action + continuous micro-motion
  let leftUpperDeg = 10 + sway * 2.5;
  let leftForeDeg = -14 + breath * 2;
  let rightUpperDeg = -34 + sway * 2;
  let rightForeDeg = -58 + breath * 2.5;

  if (action === 'idle') {
    leftUpperDeg = 12 + sway * 2.5;
    leftForeDeg = -8 + breath * 2;
    rightUpperDeg = -12 - sway * 2.5;
    rightForeDeg = 8 - breath * 2;
  } else if (action === 'holdingPhone') {
    leftUpperDeg = 16 + sway * 2.5;
    leftForeDeg = -14 + breath * 2.5;
    rightUpperDeg = -44 + Math.sin(t * 2.1) * 3;
    rightForeDeg = -64 + Math.cos(t * 2.1) * 3.5;
  } else if (action === 'typingOtp') {
    // Left arm rests slightly outward-down in front while right arm holds phone
    leftUpperDeg = 28 + Math.sin(t * 10) * 5;
    leftForeDeg = -58 + Math.cos(t * 14) * 7;
    rightUpperDeg = -44 + Math.sin(t * 2.2) * 2;
    rightForeDeg = -62 + Math.cos(t * 2.2) * 2;
  } else if (action === 'reactShock') {
    leftUpperDeg = 54 + Math.sin(t * 8) * 6;
    leftForeDeg = 60 + Math.cos(t * 9) * 5;
    rightUpperDeg = -54 + Math.sin(t * 7) * 5;
    rightForeDeg = -64 + Math.cos(t * 7) * 4;
  } else if (action === 'pointing') {
    leftUpperDeg = 58 + Math.sin(t * 4.5) * 6;
    leftForeDeg = 22 + Math.cos(t * 4.5) * 4;
    rightUpperDeg = -42 + breath * 2;
    rightForeDeg = -60 + breath * 2;
  } else if (action === 'thumbsUp') {
    leftUpperDeg = 38 + Math.sin(t * 4.2) * 5;
    leftForeDeg = 76 + Math.cos(t * 4.2) * 4;
    rightUpperDeg = -42 + breath * 2;
    rightForeDeg = -62 + breath * 2;
  } else if (isWave) {
    leftUpperDeg = 120 + Math.sin(t * 8.5) * 14;
    leftForeDeg = 18 + Math.cos(t * 8.5) * 16;
    rightUpperDeg = -40 + breath * 2;
    rightForeDeg = -58 + breath * 2;
  }

  const holdingPhone = action !== 'idle';
  const phoneGlow = phoneOtp ? 0.55 + Math.sin(t * 6) * 0.25 : 0;

  // Eyebrow offsets by expression
  const leftBrowY =
    expression === 'shocked' ? -7 : expression === 'curious' ? -5 : expression === 'happy' ? -2 : 0;
  const rightBrowY =
    expression === 'shocked' ? -7 : expression === 'curious' ? -1 : expression === 'happy' ? -2 : 0;
  const browTilt =
    expression === 'thinking' ? -5 : expression === 'shocked' ? 8 : expression === 'relieved' ? 5 : 0;

  // Mouth path by expression
  let mouthEl: React.ReactNode;
  if (expression === 'shocked') {
    const rY = 7.5 + Math.abs(energyPulse) * 2.2;
    mouthEl = (
      <g>
        <ellipse cx="0" cy="18" rx="8.5" ry={rY} fill="#632626" stroke={s.ink} strokeWidth="2.4" />
        <path d="M -5 14 Q 0 12 5 14" stroke="#FFFFFF" strokeWidth="2.2" strokeLinecap="round" fill="none" />
      </g>
    );
  } else if (expression === 'happy' || expression === 'relieved') {
    mouthEl = (
      <path
        d="M -11 14 Q 0 26 11 14 Z"
        fill="#FFFFFF"
        stroke={s.ink}
        strokeWidth="2.6"
        strokeLinejoin="round"
      />
    );
  } else if (expression === 'explaining') {
    const open = 3 + Math.abs(Math.sin(t * 9)) * 4.5;
    mouthEl = (
      <ellipse cx="0" cy="17" rx="8" ry={open} fill="#632626" stroke={s.ink} strokeWidth="2.4" />
    );
  } else if (expression === 'thinking') {
    mouthEl = (
      <path
        d="M -8 18 Q -2 16 6 19"
        fill="none"
        stroke={s.ink}
        strokeWidth="2.8"
        strokeLinecap="round"
      />
    );
  } else {
    mouthEl = (
      <path
        d="M -9 15 Q 0 21 9 15"
        fill="none"
        stroke={s.ink}
        strokeWidth="2.8"
        strokeLinecap="round"
      />
    );
  }

  const scaleX = facing === 'left' ? -1 : 1;
  const ringBorder = accentColor ?? s.ringBorder;

  // Height keeps full body comfortably framed
  const height = Math.round(size * 1.28);

  return (
    <div
      style={{
        position: 'relative',
        width: size,
        height,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        userSelect: 'none',
      }}
    >
      {withBackdrop && (
        <div
          style={{
            position: 'absolute',
            width: size * 0.88,
            height: size * 0.88,
            borderRadius: '50%',
            backgroundColor: s.ringBg,
            border: `4px solid ${ringBorder}`,
            boxShadow: `0 0 ${Math.round(size * 0.08)}px ${ringBorder}44`,
            top: '50%',
            left: '50%',
            transform: `translate(-50%, -46%) scale(${(1 + breath * 0.018).toFixed(3)})`,
          }}
        />
      )}

      <svg
        width={size}
        height={height}
        viewBox="0 0 320 410"
        style={{ overflow: 'visible', position: 'relative', zIndex: 2 }}
      >
        {/* Ground contact shadow */}
        <ellipse
          cx="160"
          cy="388"
          rx={62 - breath * 2.5}
          ry="9"
          fill="rgba(15, 23, 42, 0.24)"
        />

        <g transform={`translate(160, 0) scale(${scaleX}, 1) translate(-160, 0)`}>
          {/* Animated shock lines around head */}
          {isShocked && (
            <g stroke="#FACC15" strokeWidth="4.5" strokeLinecap="round" opacity={0.75 + Math.sin(t * 14) * 0.25}>
              <line x1="94" y1="62" x2="74" y2="48" />
              <line x1="106" y1="42" x2="96" y2="22" />
              <line x1="214" y1="44" x2="226" y2="24" />
              <line x1="228" y1="66" x2="248" y2="54" />
            </g>
          )}

          {/* Legs */}
          <g id="legs">
            {/* Left leg */}
            <path
              d="M 134 252 L 128 362 L 152 362 L 158 258 Z"
              fill={s.pants}
              stroke={s.ink}
              strokeWidth="4"
              strokeLinejoin="round"
            />
            {/* Right leg */}
            <path
              d="M 164 258 L 168 362 L 194 362 L 188 252 Z"
              fill={s.pantsShade}
              stroke={s.ink}
              strokeWidth="4"
              strokeLinejoin="round"
            />

            {/* Left sneaker */}
            <g transform="translate(114, 357)">
              <path
                d="M 0 18 Q 2 2 18 2 L 38 2 Q 44 10 44 18 L 44 26 L 0 26 Z"
                fill={s.shoeMain}
                stroke={s.ink}
                strokeWidth="3.8"
                strokeLinejoin="round"
              />
              <rect x="2" y="19" width="40" height="7" rx="2" fill={s.shoeAccent} stroke={s.ink} strokeWidth="2.5" />
            </g>

            {/* Right sneaker */}
            <g transform="translate(166, 357)">
              <path
                d="M 0 18 L 0 2 Q 16 2 32 2 Q 48 6 50 18 L 50 26 L 0 26 Z"
                fill={s.shoeMain}
                stroke={s.ink}
                strokeWidth="3.8"
                strokeLinejoin="round"
              />
              <rect x="2" y="19" width="46" height="7" rx="2" fill={s.shoeAccent} stroke={s.ink} strokeWidth="2.5" />
            </g>
          </g>

          {/* Upper body animated with breathing */}
          <g transform={`translate(160, 250) scale(1, ${torsoScaleY.toFixed(4)}) translate(-160, ${(-250 + bodyBobY).toFixed(2)})`}>
            {/* Torso */}
            <g>
              <path
                d="M 118 148 Q 160 132 202 148 L 194 256 Q 160 264 126 256 Z"
                fill={s.topMain}
                stroke={s.ink}
                strokeWidth="4.2"
                strokeLinejoin="round"
              />

              {/* Outfit details per character */}
              {variant === 'riderA' && (
                <g>
                  {/* Hoodie neck & drawstrings */}
                  <path d="M 136 142 Q 160 162 184 142" fill="none" stroke={s.topShade} strokeWidth="5" strokeLinecap="round" />
                  <line x1="150" y1="154" x2="148" y2="188" stroke="#CBD5E1" strokeWidth="3" strokeLinecap="round" />
                  <line x1="170" y1="154" x2="172" y2="188" stroke="#CBD5E1" strokeWidth="3" strokeLinecap="round" />
                  {/* Front pocket */}
                  <path
                    d="M 138 214 L 182 214 L 186 244 L 134 244 Z"
                    fill={s.topShade}
                    stroke={s.ink}
                    strokeWidth="2.8"
                    strokeLinejoin="round"
                  />
                  {/* Backpack strap */}
                  <path d="M 184 144 Q 198 184 190 222" fill="none" stroke="#1E222D" strokeWidth="9" strokeLinecap="round" />
                </g>
              )}

              {variant === 'riderB' && (
                <g>
                  {/* Crewneck collar */}
                  <path d="M 138 142 Q 160 156 182 142" fill="none" stroke={s.topShade} strokeWidth="6" strokeLinecap="round" />
                  {/* Soft chest highlight */}
                  <path d="M 132 168 Q 160 162 182 174" fill="none" stroke={s.topAccent} strokeWidth="5" strokeLinecap="round" opacity="0.65" />
                </g>
              )}

              {variant === 'captain' && (
                <g>
                  {/* Black racing stripes + zipper */}
                  <path d="M 122 150 L 138 150 L 136 254 L 126 254 Z" fill={s.topAccent} />
                  <path d="M 182 150 L 198 150 L 192 254 L 184 254 Z" fill={s.topAccent} />
                  <line x1="160" y1="142" x2="160" y2="258" stroke={s.ink} strokeWidth="4" />
                  {/* Collar */}
                  <rect x="142" y="136" width="36" height="14" rx="6" fill={s.topAccent} stroke={s.ink} strokeWidth="3" />
                  {/* Chest hem */}
                  <rect x="128" y="242" width="64" height="14" rx="4" fill={s.topAccent} stroke={s.ink} strokeWidth="3" />
                </g>
              )}
            </g>

            {/* Neck */}
            <rect x="147" y="120" width="26" height="26" rx="8" fill={s.skinShade} stroke={s.ink} strokeWidth="3.8" />

            {/* Head */}
            <g transform={`translate(160, 88) rotate(${headTilt.toFixed(2)}) translate(0, ${headBobY.toFixed(2)})`}>
              {/* Ears */}
              <circle cx="-40" cy="4" r="10" fill={s.skinShade} stroke={s.ink} strokeWidth="3.6" />
              <circle cx="40" cy="4" r="10" fill={s.skin} stroke={s.ink} strokeWidth="3.6" />

              {/* Head base */}
              <ellipse cx="0" cy="0" rx="40" ry="44" fill={s.skin} stroke={s.ink} strokeWidth="4.2" />

              {/* Soft cheeks */}
              <ellipse cx="-22" cy="11" rx="7" ry="4" fill="#E87966" opacity="0.28" />
              <ellipse cx="22" cy="11" rx="7" ry="4" fill="#E87966" opacity="0.28" />

              {/* Hair / Helmet */}
              {variant === 'riderA' && (
                <path
                  d="M -41 -6 Q -44 -48 0 -48 Q 38 -50 42 -12 Q 36 -26 20 -26 Q 6 -34 -14 -24 Q -32 -22 -41 -6 Z"
                  fill={s.hair}
                  stroke={s.ink}
                  strokeWidth="3.6"
                  strokeLinejoin="round"
                />
              )}

              {variant === 'riderB' && (
                <g>
                  {/* Wavy messy hair */}
                  <path
                    d="M -42 -4 Q -48 -38 -20 -46 Q -2 -58 22 -44 Q 46 -38 42 -8 Q 30 -24 12 -22 Q -6 -30 -24 -18 Z"
                    fill={s.hair}
                    stroke={s.ink}
                    strokeWidth="3.6"
                    strokeLinejoin="round"
                  />
                  {/* Subtle stubble */}
                  <path
                    d="M -26 14 Q -24 36 0 38 Q 24 36 26 14 Q 20 26 0 28 Q -20 26 -26 14 Z"
                    fill="#3B2B23"
                    opacity="0.18"
                  />
                </g>
              )}

              {variant === 'captain' && (
                <g>
                  {/* Open-face bright yellow helmet */}
                  <path
                    d="M -48 8 Q -52 -54 0 -54 Q 52 -54 48 8 L 39 10 Q 40 -26 0 -28 Q -40 -26 -39 10 Z"
                    fill="#FACC15"
                    stroke={s.ink}
                    strokeWidth="4.2"
                    strokeLinejoin="round"
                  />
                  {/* Helmet stripe */}
                  <rect x="-8" y="-52" width="16" height="22" rx="4" fill="#232634" />
                  {/* Flipped clear visor */}
                  <path
                    d="M -44 -20 Q 0 -38 44 -20 L 42 -6 Q 0 -22 -42 -6 Z"
                    fill="rgba(186, 230, 253, 0.55)"
                    stroke={s.ink}
                    strokeWidth="3"
                  />
                  {/* Visor glossy highlight */}
                  <path
                    d="M -24 -22 Q -6 -28 12 -23"
                    stroke="#FFFFFF"
                    strokeWidth="4"
                    strokeLinecap="round"
                    opacity="0.7"
                  />
                  {/* Chin strap */}
                  <path d="M -38 8 Q -32 34 -14 38" fill="none" stroke="#232634" strokeWidth="4.5" strokeLinecap="round" />
                  <path d="M 38 8 Q 32 34 14 38" fill="none" stroke="#232634" strokeWidth="4.5" strokeLinecap="round" />
                  {/* Friendly mustache */}
                  <path
                    d="M -14 11 Q -6 6 0 10 Q 6 6 14 11"
                    fill="none"
                    stroke="#241914"
                    strokeWidth="4"
                    strokeLinecap="round"
                  />
                </g>
              )}

              {/* Eyes */}
              <g transform="translate(0, -2)">
                {isBlinking ? (
                  <>
                    <path d="M -22 0 Q -15 4 -8 0" fill="none" stroke={s.ink} strokeWidth="3.5" strokeLinecap="round" />
                    <path d="M 8 0 Q 15 4 22 0" fill="none" stroke={s.ink} strokeWidth="3.5" strokeLinecap="round" />
                  </>
                ) : (
                  <>
                    <ellipse cx="-15" cy="0" rx="8" ry={isShocked ? 10 : 8} fill="#FFFFFF" stroke={s.ink} strokeWidth="2.8" />
                    <ellipse cx="15" cy="0" rx="8" ry={isShocked ? 10 : 8} fill="#FFFFFF" stroke={s.ink} strokeWidth="2.8" />
                    <circle cx={-15 + pupil.x * 0.65} cy={pupil.y * 0.65} r={isShocked ? 3.2 : 4} fill={s.ink} />
                    <circle cx={15 + pupil.x * 0.65} cy={pupil.y * 0.65} r={isShocked ? 3.2 : 4} fill={s.ink} />
                    <circle cx={-13.5 + pupil.x * 0.5} cy={-2 + pupil.y * 0.5} r="1.6" fill="#FFFFFF" />
                    <circle cx={16.5 + pupil.x * 0.5} cy={-2 + pupil.y * 0.5} r="1.6" fill="#FFFFFF" />
                  </>
                )}

                {/* Round glasses for Rider B */}
                {variant === 'riderB' && (
                  <g fill="none" stroke={s.ink} strokeWidth="2.8">
                    <circle cx="-15" cy="0" r="12" />
                    <circle cx="15" cy="0" r="12" />
                    <line x1="-3" y1="0" x2="3" y2="0" />
                    <line x1="-27" y1="-1" x2="-39" y2="-4" />
                    <line x1="27" y1="-1" x2="39" y2="-4" />
                  </g>
                )}

                {/* Expressive Eyebrows */}
                <g transform={`translate(-15, ${-14 + leftBrowY}) rotate(${-browTilt})`}>
                  <line x1="-8" y1="0" x2="8" y2="0" stroke={s.ink} strokeWidth="4" strokeLinecap="round" />
                </g>
                <g transform={`translate(15, ${-14 + rightBrowY}) rotate(${browTilt})`}>
                  <line x1="-8" y1="0" x2="8" y2="0" stroke={s.ink} strokeWidth="4" strokeLinecap="round" />
                </g>
              </g>

              {/* Nose */}
              <path d="M 0 -2 Q 5 6 -1 8" fill="none" stroke={s.ink} strokeWidth="2.5" strokeLinecap="round" />

              {/* Mouth */}
              {mouthEl}
            </g>

            {/* Left arm (rendered in front of torso so it is always clearly visible) */}
            <g transform={`translate(122, 162) rotate(${leftUpperDeg.toFixed(2)})`}>
              <rect
                x="-12"
                y="-6"
                width="24"
                height="56"
                rx="12"
                fill={s.topMain}
                stroke={s.ink}
                strokeWidth="4"
              />
              <g transform={`translate(0, 44) rotate(${leftForeDeg.toFixed(2)})`}>
                <rect
                  x="-10"
                  y="-4"
                  width="20"
                  height="46"
                  rx="10"
                  fill={variant === 'captain' ? s.topAccent : s.skin}
                  stroke={s.ink}
                  strokeWidth="3.6"
                />
                {/* Hand */}
                <g transform="translate(0, 40)">
                  {action === 'thumbsUp' ? (
                    <g>
                      <rect x="-10" y="-8" width="20" height="19" rx="6" fill={variant === 'captain' ? '#232634' : s.skin} stroke={s.ink} strokeWidth="3.2" />
                      <rect x="-4" y="-22" width="10" height="18" rx="5" fill={s.skin} stroke={s.ink} strokeWidth="3" />
                    </g>
                  ) : action === 'pointing' ? (
                    <g>
                      <circle cx="0" cy="0" r="10" fill={variant === 'captain' ? '#232634' : s.skin} stroke={s.ink} strokeWidth="3.2" />
                      <rect x="-23" y="-6" width="19" height="8" rx="4" fill={s.skin} stroke={s.ink} strokeWidth="2.8" />
                    </g>
                  ) : (
                    <circle cx="0" cy="2" r="10.5" fill={variant === 'captain' ? '#232634' : s.skin} stroke={s.ink} strokeWidth="3.2" />
                  )}
                </g>
              </g>
            </g>

            {/* Front (right) arm holding smartphone */}
            <g transform={`translate(198, 162) rotate(${rightUpperDeg.toFixed(2)})`}>
              <rect
                x="-12"
                y="-6"
                width="24"
                height="56"
                rx="12"
                fill={s.topMain}
                stroke={s.ink}
                strokeWidth="4"
              />
              <g transform={`translate(0, 44) rotate(${rightForeDeg.toFixed(2)})`}>
                <rect
                  x="-10"
                  y="-4"
                  width="20"
                  height="46"
                  rx="10"
                  fill={variant === 'captain' ? s.topAccent : s.skin}
                  stroke={s.ink}
                  strokeWidth="3.6"
                />

                {/* Smartphone */}
                {holdingPhone && (
                  <g transform="translate(8, 38) rotate(32)">
                    {phoneGlow > 0 && (
                      <rect
                        x="-18"
                        y="-34"
                        width="36"
                        height="60"
                        rx="9"
                        fill={variant === 'captain' ? '#FACC15' : '#60A5FA'}
                        opacity={phoneGlow * 0.45}
                      />
                    )}
                    <rect
                      x="-13"
                      y="-28"
                      width="26"
                      height="48"
                      rx="5.5"
                      fill="#0F172A"
                      stroke={s.ink}
                      strokeWidth="3"
                    />
                    <rect
                      x="-10"
                      y="-22"
                      width="20"
                      height="35"
                      rx="3"
                      fill={
                        phoneOtp
                          ? variant === 'captain'
                            ? '#FEF08A'
                            : '#DBEAFE'
                          : '#334155'
                      }
                    />
                    {isTyping && (
                      <circle
                        cx="0"
                        cy={-8 + Math.sin(t * 14) * 5}
                        r="3"
                        fill="#3B82F6"
                        opacity="0.85"
                      />
                    )}
                  </g>
                )}

                {/* Hand gripping phone */}
                <circle
                  cx="0"
                  cy="40"
                  r="10.5"
                  fill={variant === 'captain' ? '#232634' : s.skin}
                  stroke={s.ink}
                  strokeWidth="3.2"
                />
              </g>
            </g>
          </g>
        </g>
      </svg>

      {/* Upright floating OTP badge next to the character */}
      {showOtpBadge && phoneOtp && (
        <div
          style={{
            position: 'absolute',
            top: '28%',
            ...(facing === 'right' ? { right: -14 } : { left: -14 }),
            backgroundColor: variant === 'captain' ? '#FEF08A' : '#FFFFFF',
            color: '#0F172A',
            border: `3.5px solid ${ringBorder}`,
            borderRadius: 16,
            padding: '8px 16px',
            fontWeight: 900,
            fontSize: Math.max(20, Math.round(size * 0.068)),
            letterSpacing: '0.14em',
            fontVariantNumeric: 'tabular-nums',
            boxShadow: `0 10px 26px rgba(15,23,42,0.28)`,
            transform: `translateY(${(Math.sin(t * 3.8) * 6).toFixed(1)}px) scale(${(
              1 +
              Math.sin(t * 6) * 0.03
            ).toFixed(3)})`,
            zIndex: 5,
          }}
        >
          {phoneOtp}
        </div>
      )}
    </div>
  );
}
