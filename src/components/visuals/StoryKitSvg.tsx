import type { ReactNode } from 'react';
import { useCurrentFrame, useVideoConfig } from 'remotion';
import { STORY_PALETTE } from './storyPalette';

export function StoryCircleBackdrop({
  radius = 220,
  children,
  opacity = 1,
}: {
  radius?: number;
  children: ReactNode;
  opacity?: number;
}) {
  return (
    <div
      style={{
        position: 'relative',
        width: radius * 2.2,
        height: radius * 2.15,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        opacity,
      }}
    >
      <svg
        width={radius * 2.2}
        height={radius * 2.15}
        viewBox="0 0 484 473"
        style={{ position: 'absolute', inset: 0 }}
      >
        <circle cx="242" cy="236" r="218" fill={STORY_PALETTE.lavender} opacity="0.92" />
      </svg>
      <div style={{ position: 'relative', zIndex: 1 }}>{children}</div>
    </div>
  );
}

export type StoryCharacterPose =
  | 'idle'
  | 'holdingPhone'
  | 'presenting'
  | 'typingLaptop'
  | 'confused';

export type StoryCharacterExpression = 'happy' | 'neutral' | 'curious' | 'worried';

export function StoryCharacterSvg({
  pose = 'idle',
  expression = 'happy',
  size = 240,
}: {
  pose?: StoryCharacterPose;
  expression?: StoryCharacterExpression;
  size?: number;
}) {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  // Natural blinking & subtle breathing
  const breath = Math.sin(t * 2.0) * 2.4;
  const blinkPhase = (t + 0.7) % 3.4;
  const eyeClosed = blinkPhase > 3.24 && blinkPhase < 3.4;
  const headTilt =
    expression === 'curious' ? 5 : expression === 'worried' ? -4 : Math.sin(t * 1.1) * 1.4;

  const isRightRaised = pose === 'holdingPhone' || pose === 'presenting';
  const leftArmRot = pose === 'confused' ? -35 : pose === 'typingLaptop' ? -24 : 8;
  const rightArmRot =
    pose === 'holdingPhone'
      ? -58
      : pose === 'presenting'
        ? -48
        : pose === 'typingLaptop'
          ? 24
          : -8;

  return (
    <svg width={size} height={size * 1.32} viewBox="0 0 220 290">
      {/* Ground Shadow */}
      <ellipse cx="110" cy="272" rx="64" ry="11" fill={STORY_PALETTE.lavender} opacity="0.55" />

      {/* Legs & Shoes */}
      <rect x="74" y="196" width="32" height="62" rx="10" fill={STORY_PALETTE.navyDeep} stroke={STORY_PALETTE.ink} strokeWidth="5" />
      <rect x="114" y="196" width="32" height="62" rx="10" fill={STORY_PALETTE.navyDeep} stroke={STORY_PALETTE.ink} strokeWidth="5" />
      <ellipse cx="86" cy="262" rx="22" ry="10" fill={STORY_PALETTE.ink} />
      <ellipse cx="134" cy="262" rx="22" ry="10" fill={STORY_PALETTE.ink} />

      <g transform={`translate(0, ${(-breath).toFixed(2)})`}>
        {/* Left Arm */}
        <g transform={`translate(66, 134) rotate(${leftArmRot})`}>
          <rect x="-13" y="0" width="26" height="66" rx="13" fill={STORY_PALETTE.orange} stroke={STORY_PALETTE.ink} strokeWidth="5" />
          <circle cx="0" cy="68" r="13" fill={STORY_PALETTE.skin} stroke={STORY_PALETTE.ink} strokeWidth="4.5" />
        </g>

        {/* Right Arm (with optional Smartphone) */}
        <g transform={`translate(154, 134) rotate(${rightArmRot})`}>
          <rect x="-13" y="0" width="26" height="66" rx="13" fill={STORY_PALETTE.orange} stroke={STORY_PALETTE.ink} strokeWidth="5" />
          <circle cx="0" cy="68" r="13" fill={STORY_PALETTE.skin} stroke={STORY_PALETTE.ink} strokeWidth="4.5" />
          {pose === 'holdingPhone' && (
            <g transform="translate(12, 48) rotate(22)">
              <rect x="-16" y="-26" width="32" height="52" rx="7" fill={STORY_PALETTE.navy} stroke={STORY_PALETTE.ink} strokeWidth="4" />
              <circle cx="0" cy="-12" r="3" fill={STORY_PALETTE.purpleSoft} />
            </g>
          )}
        </g>

        {/* Sweater Torso */}
        <rect x="64" y="122" width="92" height="84" rx="26" fill={STORY_PALETTE.orange} stroke={STORY_PALETTE.ink} strokeWidth="5.5" />
        {/* White Inner Crew Collar */}
        <path d="M90,122 Q110,140 130,122" fill={STORY_PALETTE.cream} stroke={STORY_PALETTE.ink} strokeWidth="4" />

        {/* Head */}
        <g transform={`translate(110, 74) rotate(${headTilt.toFixed(2)})`}>
          {/* Ears */}
          <circle cx="-48" cy="4" r="13" fill={STORY_PALETTE.skin} stroke={STORY_PALETTE.ink} strokeWidth="5" />
          <circle cx="48" cy="4" r="13" fill={STORY_PALETTE.skin} stroke={STORY_PALETTE.ink} strokeWidth="5" />
          {/* Face */}
          <circle cx="0" cy="0" r="48" fill={STORY_PALETTE.skin} stroke={STORY_PALETTE.ink} strokeWidth="5.5" />
          {/* Hair Cap */}
          <path
            d="M-47,-4 C-46,-42 -20,-54 4,-54 C28,-54 46,-40 47,-4 C32,-20 12,-24 -8,-22 C-24,-20 -36,-14 -47,-4 Z"
            fill={STORY_PALETTE.navyDeep}
            stroke={STORY_PALETTE.ink}
            strokeWidth="4"
          />
          {/* Brows */}
          <path d="M-26,-16 Q-17,-21 -9,-16" fill="none" stroke={STORY_PALETTE.ink} strokeWidth="4" strokeLinecap="round" />
          <path d="M9,-16 Q17,-21 26,-16" fill="none" stroke={STORY_PALETTE.ink} strokeWidth="4" strokeLinecap="round" />
          {/* Eyes */}
          {expression === 'happy' && !eyeClosed ? (
            <>
              <path d="M-25,-2 Q-17,-10 -9,-2" fill="none" stroke={STORY_PALETTE.ink} strokeWidth="4.5" strokeLinecap="round" />
              <path d="M9,-2 Q17,-10 25,-2" fill="none" stroke={STORY_PALETTE.ink} strokeWidth="4.5" strokeLinecap="round" />
            </>
          ) : eyeClosed ? (
            <>
              <line x1="-24" y1="-2" x2="-10" y2="-2" stroke={STORY_PALETTE.ink} strokeWidth="4" strokeLinecap="round" />
              <line x1="10" y1="-2" x2="24" y2="-2" stroke={STORY_PALETTE.ink} strokeWidth="4" strokeLinecap="round" />
            </>
          ) : (
            <>
              <circle cx="-17" cy="-2" r="5.5" fill={STORY_PALETTE.ink} />
              <circle cx="17" cy="-2" r="5.5" fill={STORY_PALETTE.ink} />
              <circle cx="-18.5" cy="-4" r="1.8" fill="#FFFFFF" />
              <circle cx="15.5" cy="-4" r="1.8" fill="#FFFFFF" />
            </>
          )}
          {/* Mouth */}
          {expression === 'happy' ? (
            <path d="M-13,16 Q0,28 13,16" fill="none" stroke={STORY_PALETTE.ink} strokeWidth="4.5" strokeLinecap="round" />
          ) : expression === 'worried' ? (
            <path d="M-12,24 Q0,14 12,24" fill="none" stroke={STORY_PALETTE.ink} strokeWidth="4.5" strokeLinecap="round" />
          ) : (
            <path d="M-10,20 Q0,24 10,20" fill="none" stroke={STORY_PALETTE.ink} strokeWidth="4" strokeLinecap="round" />
          )}
        </g>

        {/* Subtle emphasis lines when holding phone */}
        {isRightRaised && pose === 'holdingPhone' && (
          <g stroke={STORY_PALETTE.yellow} strokeWidth="4" strokeLinecap="round">
            <line x1="184" y1="82" x2="196" y2="70" />
            <line x1="194" y1="102" x2="208" y2="98" />
          </g>
        )}
      </g>
    </svg>
  );
}

export function StoryServerRackSvg({
  label = 'API Server',
  accent = STORY_PALETTE.purpleSoft,
  ledColor = STORY_PALETTE.green,
  width = 180,
}: {
  label?: string;
  accent?: string;
  ledColor?: string;
  width?: number;
}) {
  const frame = useCurrentFrame();
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10 }}>
      <svg width={width} height={width * 1.15} viewBox="0 0 180 208">
        {/* Feet */}
        <rect x="44" y="180" width="18" height="22" rx="4" fill={STORY_PALETTE.navy} stroke={STORY_PALETTE.ink} strokeWidth="4" />
        <rect x="118" y="180" width="18" height="22" rx="4" fill={STORY_PALETTE.navy} stroke={STORY_PALETTE.ink} strokeWidth="4" />
        {/* Chassis */}
        <rect x="16" y="10" width="148" height="174" rx="22" fill={STORY_PALETTE.navyDeep} stroke={accent} strokeWidth="6" />
        {[34, 84, 134].map((y, idx) => (
          <g key={y}>
            <rect x="30" y={y} width="120" height="36" rx="10" fill={STORY_PALETTE.navy} stroke={STORY_PALETTE.ink} strokeWidth="3.5" />
            <circle
              cx="49"
              cy={y + 18}
              r="6"
              fill={(Math.floor(frame / 10) + idx) % 2 === 0 ? ledColor : STORY_PALETTE.purpleSoft}
            />
            <line x1="70" y1={y + 18} x2="132" y2={y + 18} stroke={STORY_PALETTE.lavender} strokeWidth="4" strokeLinecap="round" opacity="0.5" />
          </g>
        ))}
      </svg>
      <span style={{ fontSize: 22, fontWeight: 700, color: '#FFFFFF' }}>{label}</span>
    </div>
  );
}

export function StoryDatabaseSvg({
  label = 'Database',
  value,
  tone = 'purple',
  width = 185,
}: {
  label?: string;
  value?: string;
  tone?: 'purple' | 'green' | 'red';
  width?: number;
}) {
  const stroke =
    tone === 'green'
      ? STORY_PALETTE.green
      : tone === 'red'
        ? STORY_PALETTE.red
        : STORY_PALETTE.purpleSoft;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10 }}>
      <svg width={width} height={width * 0.9} viewBox="0 0 190 172">
        <path
          d="M20,38 L20,132 C20,152 54,164 95,164 C136,164 170,152 170,132 L170,38 Z"
          fill={STORY_PALETTE.navyDeep}
          stroke={stroke}
          strokeWidth="6"
        />
        <ellipse cx="95" cy="38" rx="75" ry="22" fill={STORY_PALETTE.navy} stroke={stroke} strokeWidth="6" />
        <path d="M20,76 C20,94 54,106 95,106 C136,106 170,94 170,76" fill="none" stroke={stroke} strokeWidth="4" opacity="0.7" />
        <path d="M20,108 C20,126 54,138 95,138 C136,138 170,126 170,108" fill="none" stroke={stroke} strokeWidth="4" opacity="0.7" />
        {value && (
          <text
            x="95"
            y="130"
            textAnchor="middle"
            fill="#FFFFFF"
            fontSize="16"
            fontWeight="700"
            fontFamily="var(--font-mono)"
          >
            {value}
          </text>
        )}
      </svg>
      <span style={{ fontSize: 22, fontWeight: 700, color: '#FFFFFF' }}>{label}</span>
    </div>
  );
}

export function StoryHashMachineSvg({
  outputText = '$2b$9xK...f4P',
}: {
  outputText?: string;
}) {
  const frame = useCurrentFrame();
  const gearA = frame * 2.8;
  const gearB = -frame * 3.4;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 18 }}>
      {/* Top Password Dots Pill */}
      <div
        style={{
          padding: '12px 32px',
          borderRadius: 18,
          backgroundColor: STORY_PALETTE.cream,
          border: `4px solid ${STORY_PALETTE.ink}`,
          display: 'flex',
          gap: 12,
        }}
      >
        {[0, 1, 2, 3, 4, 5, 6].map((i) => (
          <span
            key={i}
            style={{
              width: 14,
              height: 14,
              borderRadius: '50%',
              backgroundColor: STORY_PALETTE.ink,
            }}
          />
        ))}
      </div>

      {/* Machine SVG with two spinning gears */}
      <svg width="360" height="230" viewBox="0 0 360 230">
        {/* Funnel */}
        <path d="M126,6 L234,6 L216,42 L144,42 Z" fill={STORY_PALETTE.purple} stroke={STORY_PALETTE.ink} strokeWidth="5" />
        {/* Side Handles */}
        <rect x="26" y="76" width="22" height="78" rx="10" fill={STORY_PALETTE.lavender} stroke={STORY_PALETTE.ink} strokeWidth="5" />
        <rect x="312" y="76" width="22" height="78" rx="10" fill={STORY_PALETTE.lavender} stroke={STORY_PALETTE.ink} strokeWidth="5" />
        {/* Body */}
        <rect x="44" y="42" width="272" height="146" rx="28" fill={STORY_PALETTE.navyDeep} stroke={STORY_PALETTE.purpleSoft} strokeWidth="7" />
        {/* Inner Window */}
        <rect x="104" y="70" width="152" height="90" rx="16" fill={STORY_PALETTE.navy} stroke={STORY_PALETTE.lavender} strokeWidth="4" />
        {/* Spinning Gears */}
        <g transform={`translate(154, 118) rotate(${gearA})`}>
          <circle r="24" fill={STORY_PALETTE.lavender} stroke={STORY_PALETTE.ink} strokeWidth="4" strokeDasharray="9 5" />
          <circle r="8" fill={STORY_PALETTE.navyDeep} />
        </g>
        <g transform={`translate(206, 102) rotate(${gearB})`}>
          <circle r="17" fill={STORY_PALETTE.purpleSoft} stroke={STORY_PALETTE.ink} strokeWidth="3.5" strokeDasharray="7 5" />
          <circle r="6" fill={STORY_PALETTE.navyDeep} />
        </g>
        {/* Rivets */}
        {[82, 118].map((y) => (
          <g key={y}>
            <circle cx="74" cy={y} r="7" fill={STORY_PALETTE.lavender} />
            <circle cx="286" cy={y} r="7" fill={STORY_PALETTE.lavender} />
          </g>
        ))}
        {/* Base Pedestal */}
        <path d="M118,188 L242,188 L258,214 L102,214 Z" fill={STORY_PALETTE.purple} stroke={STORY_PALETTE.ink} strokeWidth="5" />
      </svg>

      {/* Green Hash Output Pill */}
      <div
        style={{
          padding: '12px 26px',
          borderRadius: 16,
          backgroundColor: STORY_PALETTE.greenSoft,
          border: `4px solid ${STORY_PALETTE.ink}`,
          fontSize: 24,
          fontWeight: 800,
          fontFamily: 'var(--font-mono)',
          color: STORY_PALETTE.ink,
        }}
      >
        {outputText}
      </div>
    </div>
  );
}

export function StoryPassTokenSvg({
  label = 'SESSION PASS',
  expired = false,
  width = 250,
}: {
  label?: string;
  expired?: boolean;
  width?: number;
}) {
  const accent = expired ? STORY_PALETTE.red : STORY_PALETTE.green;
  const bg = expired ? STORY_PALETTE.redSoft : STORY_PALETTE.greenSoft;
  return (
    <div
      style={{
        width,
        padding: '16px 20px',
        borderRadius: 18,
        backgroundColor: bg,
        border: `4px solid ${STORY_PALETTE.ink}`,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 6,
      }}
    >
      <span style={{ fontSize: 15, fontWeight: 900, letterSpacing: '0.1em', color: STORY_PALETTE.ink }}>
        {expired ? 'EXPIRED TOKEN' : label}
      </span>
      <span style={{ fontSize: 17, fontWeight: 700, fontFamily: 'var(--font-mono)', color: STORY_PALETTE.ink }}>
        {expired ? 'tok_exp_✕' : 'tok_a89f...'}
      </span>
      <span
        style={{
          marginTop: 4,
          padding: '3px 12px',
          borderRadius: 999,
          backgroundColor: accent,
          color: STORY_PALETTE.ink,
          fontSize: 13,
          fontWeight: 800,
        }}
      >
        {expired ? 'RE-LOGIN' : 'VALID PASS ✓'}
      </span>
    </div>
  );
}
