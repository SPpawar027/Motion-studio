import { useCurrentFrame, useVideoConfig } from 'remotion';
import type { CanvasTheme } from '../../../types/video';
import { clamp } from '../../../utils/animation';
import {
  interpolatePoseRig,
  type CharacterExpression,
  type CharacterLookAt,
  type CharacterPose,
  type CharacterPosture,
  type CharacterRole,
} from './poseRig';

export interface CharacterProps {
  role: CharacterRole;
  theme: CanvasTheme;
  posture?: CharacterPosture;
  expression?: CharacterExpression;
  pose?: CharacterPose;
  /** Optional previous pose to interpolate smoothly from using transitionProgress (0..1). */
  previousPose?: CharacterPose;
  transitionProgress?: number;
  lookAt?: CharacterLookAt;
  /** Optional head tilt in degrees (-12..12). */
  headTiltDeg?: number;
  /** Vertical head nod offset in SVG units (-6..6). */
  headNodY?: number;
  /** 0..1 real-time speech energy for subtle head emphasis (never excessive bounce). */
  speechEnergy?: number;
  /** Offset in seconds to stagger blinking across characters. */
  blinkSeedOffset?: number;
  facing?: 'left' | 'right';
  size?: number;
  /** Renders desk, chair, and correctly oriented laptop when seated (`posture="sitting"`). */
  withDeskLaptop?: boolean;
  /** Draws a clean circular badge/medallion behind standing characters. */
  withBackdropRing?: boolean;
  roleTag?: string;
}

interface RolePalette {
  shirtPrimary: string;
  shirtSecondary: string;
  shirtTrim: string;
  hair: string;
  skin: string;
  skinShadow: string;
  cheeks: string;
  ringBg: string;
  ringBorder: string;
}

function getRolePalette(role: CharacterRole, theme: CanvasTheme): RolePalette {
  if (role === 'developer') {
    return {
      shirtPrimary: '#4F46E5',
      shirtSecondary: '#6366F1',
      shirtTrim: '#312E81',
      hair: '#0F172A',
      skin: '#EDB992',
      skinShadow: '#D49468',
      cheeks: '#E88D72',
      ringBg: theme.isLightBackground ? '#EEF2FF' : '#1E1B4B',
      ringBorder: theme.isGreenScreen ? '#6366F1' : '#818CF8',
    };
  }

  return {
    shirtPrimary: '#EA580C',
    shirtSecondary: '#F97316',
    shirtTrim: '#C2410C',
    hair: '#1E293B',
    skin: '#F3C39D',
    skinShadow: '#DC9A6E',
    cheeks: '#EB8F73',
    ringBg: theme.isLightBackground ? '#FFF7ED' : '#2C1810',
    ringBorder: theme.isGreenScreen ? '#F97316' : '#FB923C',
  };
}

/**
 * Connected anatomical hand + fingers shape positioned cleanly at forearm end (0, 36).
 */
function HandShape({
  skin,
  stroke,
  variant,
}: {
  skin: string;
  stroke: string;
  variant: 'relaxed' | 'typing' | 'stop' | 'thumbsUp' | 'holding';
}) {
  if (variant === 'stop') {
    return (
      <g transform="translate(-8, -2)">
        <rect
          x="0"
          y="0"
          width="17"
          height="19"
          rx="6"
          fill={skin}
          stroke={stroke}
          strokeWidth="2"
        />
        <line x1="5" y1="0" x2="5" y2="-7" stroke={skin} strokeWidth="3.6" strokeLinecap="round" />
        <line x1="9" y1="-1" x2="9" y2="-8" stroke={skin} strokeWidth="3.6" strokeLinecap="round" />
        <line x1="13" y1="0" x2="13" y2="-6" stroke={skin} strokeWidth="3.4" strokeLinecap="round" />
      </g>
    );
  }
  if (variant === 'thumbsUp') {
    return (
      <g transform="translate(-7, -4)">
        <rect
          x="0"
          y="4"
          width="17"
          height="15"
          rx="5.5"
          fill={skin}
          stroke={stroke}
          strokeWidth="2"
        />
        <path
          d="M 4 4 L 4 -6 C 4 -8 9 -8 9 -5 L 9 4"
          fill={skin}
          stroke={stroke}
          strokeWidth="2"
          strokeLinejoin="round"
        />
      </g>
    );
  }
  if (variant === 'typing') {
    return (
      <g transform="translate(-6, -2)">
        <rect
          x="0"
          y="0"
          width="18"
          height="11"
          rx="5"
          fill={skin}
          stroke={stroke}
          strokeWidth="2"
        />
        <rect
          x="13"
          y="3"
          width="10"
          height="5.5"
          rx="2.6"
          fill={skin}
          stroke={stroke}
          strokeWidth="1.6"
        />
      </g>
    );
  }
  return (
    <g>
      <rect
        x="-7"
        y="-2"
        width="14"
        height="15"
        rx="6"
        fill={skin}
        stroke={stroke}
        strokeWidth="2"
      />
    </g>
  );
}

/**
 * Reusable, deterministic 2D editorial vector character supporting standing & sitting postures,
 * properly oriented desk + chair + laptop workspace, connected two-segment arms,
 * natural blinking, subtle breathing, and smooth pose transitions.
 */
export function Character({
  role,
  theme,
  posture = 'standing',
  expression = 'neutral',
  pose = 'idle',
  previousPose,
  transitionProgress = 1,
  lookAt = 'center',
  headTiltDeg = 0,
  headNodY = 0,
  speechEnergy = 0,
  blinkSeedOffset = 0,
  facing = 'right',
  size = 220,
  withDeskLaptop = false,
  withBackdropRing = false,
  roleTag,
}: CharacterProps) {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const energy = clamp(speechEnergy, 0, 1);
  const palette = getRolePalette(role, theme);
  const outlineStroke = '#0F172A';

  // Deterministic natural blink (~every 3.5s, 0.14s smooth blink)
  const blinkCycle = 3.5;
  const blinkClock = (t + blinkSeedOffset + 12) % blinkCycle;
  let eyeOpenScale = 1;
  if (blinkClock < 0.14) {
    const half = 0.07;
    eyeOpenScale =
      blinkClock < half
        ? 1 - (blinkClock / half) * 0.92
        : 0.08 + ((blinkClock - half) / half) * 0.92;
  }

  // Subtle calm breathing (max +-1.1px chest rise, zero cartoon bounce)
  const breathY = Math.sin(t * 1.9 + blinkSeedOffset) * 1.1;
  const subtleHeadNod = headNodY + energy * 1.5 + breathY * 0.45;

  // Eye pupil gaze coordinates
  const gazeX =
    lookAt === 'left' || lookAt === 'down-left'
      ? -3.2
      : lookAt === 'right' || lookAt === 'down-right'
        ? 3.2
        : 0;
  const gazeY =
    lookAt === 'up'
      ? -2.0
      : lookAt === 'down' || lookAt === 'down-right' || lookAt === 'down-left'
        ? 2.6
        : 0;

  // Eyebrow offsets & tilt by expression
  const browGeometry = (() => {
    switch (expression) {
      case 'curious':
        return { leftY: -3.2, rightY: 0.2, leftRot: -8, rightRot: 3 };
      case 'confused':
        return { leftY: -2.8, rightY: 2.2, leftRot: -12, rightRot: 12 };
      case 'thinking':
        return { leftY: -2.5, rightY: 1.5, leftRot: -9, rightRot: 7 };
      case 'surprised':
      case 'shocked':
        return { leftY: -6.0, rightY: -6.0, leftRot: -12, rightRot: 12 };
      case 'alert':
        return { leftY: 1.4, rightY: 1.4, leftRot: 13, rightRot: -13 };
      case 'focused':
        return { leftY: 0.7, rightY: 0.7, leftRot: 5, rightRot: -5 };
      case 'explaining':
        return { leftY: -2.0, rightY: -2.0, leftRot: -5, rightRot: 5 };
      case 'happy':
      case 'relieved':
        return { leftY: -1.8, rightY: -1.8, leftRot: -4, rightRot: 4 };
      case 'guilty':
        return { leftY: -1.5, rightY: 1.2, leftRot: -6, rightRot: 10 };
      default:
        return { leftY: 0, rightY: 0, leftRot: 0, rightRot: 0 };
    }
  })();

  const isHappySquint = expression === 'happy' || expression === 'relieved';
  const eyeRadiusScale =
    expression === 'surprised' || expression === 'shocked' ? 1.2 : 1;

  // Render expressive mouth without fake random lip flapping
  const renderMouth = () => {
    const speakOpen = expression === 'explaining' ? 3 + energy * 4 : 0;
    switch (expression) {
      case 'surprised':
      case 'shocked':
        return (
          <ellipse
            cx="130"
            cy="125"
            rx="6.5"
            ry="8"
            fill="#7C2D12"
            stroke="#451A03"
            strokeWidth="1.6"
          />
        );
      case 'confused':
        return (
          <path
            d="M 121 126 Q 127 123 132 126 T 140 124"
            fill="none"
            stroke="#572613"
            strokeWidth="2.6"
            strokeLinecap="round"
          />
        );
      case 'curious':
        return <ellipse cx="130" cy="124.5" rx="4.5" ry="5" fill="#7C2D12" />;
      case 'happy':
      case 'relieved':
        return (
          <path
            d="M 119 122 Q 130 132 141 122 Z"
            fill="#7C2D12"
            stroke="#7C2D12"
            strokeWidth="2"
            strokeLinejoin="round"
          />
        );
      case 'alert':
        return (
          <path
            d="M 121 126 Q 130 122.5 139 126"
            fill="none"
            stroke="#572613"
            strokeWidth="2.8"
            strokeLinecap="round"
          />
        );
      case 'thinking':
      case 'guilty':
        return (
          <path
            d="M 123 125 Q 131 126 138 122.5"
            fill="none"
            stroke="#572613"
            strokeWidth="2.6"
            strokeLinecap="round"
          />
        );
      case 'explaining':
        return (
          <rect
            x="122.5"
            y={122 - speakOpen * 0.15}
            width="15"
            height={3.5 + speakOpen}
            rx="4.5"
            fill="#7C2D12"
          />
        );
      case 'focused':
        return (
          <path
            d="M 124 124.5 L 136 124.5"
            fill="none"
            stroke="#572613"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
        );
      default:
        return (
          <path
            d="M 122 122.5 Q 130 128.5 138 122.5"
            fill="none"
            stroke="#572613"
            strokeWidth="2.6"
            strokeLinecap="round"
          />
        );
    }
  };

  // =========================================================================
  // SITTING AT DESK WITH PROPERLY ORIENTED LAPTOP & CHAIR (3/4 SIDE VIEW)
  // ViewBox: 0 0 340 310 (Character seated left at x~98, facing right toward laptop at x~195..272)
  // =========================================================================
  if (posture === 'sitting') {
    const isTyping = pose === 'typingLaptop';
    // Natural restrained typing motion only in hands/fingers on keyboard
    const leftFingerTap = isTyping ? Math.sin(t * 16) * 2.2 : 0;
    const rightFingerTap = isTyping ? Math.cos(t * 16 + 1.1) * 2.2 : 0;

    // Smooth blend when sitting developer shifts from typing to stopHand / surprised / explaining
    const rig = interpolatePoseRig(
      previousPose ?? pose,
      pose,
      transitionProgress,
    );

    const flipX = facing === 'left' ? -1 : 1;
    const vbWidth = withDeskLaptop ? 340 : 280;
    const svgHeight = Math.round(size * (310 / vbWidth));

    // Shoulder in seated side-3/4 view sits at (108, 168)
    const upperArmRot =
      pose === 'stopHand'
        ? -78
        : pose === 'presenting'
          ? -58
          : pose === 'pointingUp'
            ? -96
            : pose === 'thumbsUp'
              ? -54
              : isTyping
                ? -24
                : -16;
    const forearmRot =
      pose === 'stopHand'
        ? -38
        : pose === 'presenting'
          ? -22
          : pose === 'pointingUp'
            ? -18
            : pose === 'thumbsUp'
              ? -62
              : isTyping
                ? -56 + rightFingerTap * 1.4
                : -44;

    const handVariant =
      pose === 'stopHand'
        ? 'stop'
        : pose === 'thumbsUp'
          ? 'thumbsUp'
          : isTyping
            ? 'typing'
            : 'relaxed';

    const deskTopY = 224;
    const seatedHeadShiftX = 98 - 130; // center head nicely at x=98 above seated torso
    const seatedHeadShiftY = 2 + subtleHeadNod + rig.torsoLeanDeg * 0.25;

    return (
      <div
        style={{
          display: 'inline-flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 6,
          position: 'relative',
        }}
      >
        <svg
          width={size}
          height={svgHeight}
          viewBox={`0 0 ${vbWidth} 310`}
          fill="none"
          style={{ overflow: 'visible', display: 'block' }}
        >
          <g
            transform={`translate(${vbWidth / 2}, 0) scale(${flipX}, 1) translate(${-vbWidth / 2}, 0)`}
          >
            {/* Floor Baseline */}
            <line
              x1="28"
              y1="296"
              x2={vbWidth - 20}
              y2="296"
              stroke={theme.surfaceBorderColor}
              strokeWidth="2.5"
              strokeLinecap="round"
            />

            {/* LAYER 1: Studio Ergonomic Chair (Back & Base) */}
            <g>
              {/* Hydraulic Stem & Wheel Base */}
              <rect x="84" y="236" width="12" height="46" rx="4" fill="#334155" />
              <path
                d="M 54 294 L 90 282 L 126 294"
                fill="none"
                stroke="#334155"
                strokeWidth="6"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <circle cx="54" cy="293" r="4.5" fill="#0F172A" />
              <circle cx="126" cy="293" r="4.5" fill="#0F172A" />
              {/* Contoured Backrest */}
              <path
                d="M 58 144 C 52 144 48 150 50 158 L 58 220 C 59 227 65 230 72 230 L 72 216 L 67 156 C 66 148 63 144 58 144 Z"
                fill="#1E293B"
                stroke="#475569"
                strokeWidth="2"
              />
              {/* Seat Cushion */}
              <rect
                x="58"
                y="224"
                width="74"
                height="16"
                rx="8"
                fill="#1E293B"
                stroke="#475569"
                strokeWidth="2"
              />
            </g>

            {/* LAYER 2: Far Arm (behind torso, subtly reaching toward keyboard on typing) */}
            <g
              transform={`translate(114, 170) rotate(${isTyping ? -36 : -14})`}
            >
              <rect
                x="-8"
                y="0"
                width="16"
                height="40"
                rx="8"
                fill={palette.shirtTrim}
                stroke={outlineStroke}
                strokeWidth="2.2"
              />
              <g
                transform={`translate(0, 36) rotate(${isTyping ? -50 + leftFingerTap * 1.3 : -24})`}
              >
                <rect
                  x="-7"
                  y="0"
                  width="14"
                  height="38"
                  rx="7"
                  fill={palette.shirtTrim}
                  stroke={outlineStroke}
                  strokeWidth="2"
                />
                <g transform="translate(0, 36)">
                  <HandShape
                    skin={palette.skinShadow}
                    stroke={outlineStroke}
                    variant={isTyping ? 'typing' : 'relaxed'}
                  />
                </g>
              </g>
            </g>

            {/* LAYER 3: Seated Legs & Torso */}
            <g transform={`translate(0, ${breathY * 0.4})`}>
              {/* Seated Thigh & Lower Leg resting under desk */}
              <path
                d="M 74 206 L 138 208 C 150 208 156 216 156 228 L 156 286 L 134 286 L 134 230 L 76 228 Z"
                fill="#1E293B"
                stroke={outlineStroke}
                strokeWidth="2.4"
                strokeLinejoin="round"
              />
              {/* Clean Minimal Sneaker */}
              <rect
                x="132"
                y="282"
                width="36"
                height="13"
                rx="6"
                fill="#334155"
                stroke={outlineStroke}
                strokeWidth="2"
              />

              {/* Torso leaning gently toward desk/screen */}
              <g transform={`rotate(${rig.torsoLeanDeg} 96 218)`}>
                <path
                  d="M 68 164 C 68 148 82 142 102 142 C 122 142 132 152 132 172 L 130 220 L 70 220 Z"
                  fill={palette.shirtPrimary}
                  stroke={outlineStroke}
                  strokeWidth="2.4"
                  strokeLinejoin="round"
                />
                {/* Shoulder highlight */}
                <path
                  d="M 72 166 C 74 152 86 146 102 146 L 94 218 L 72 218 Z"
                  fill={palette.shirtSecondary}
                />
                {/* Developer Collar & Neck Headphones */}
                {role === 'developer' && (
                  <g>
                    <path
                      d="M 86 146 Q 104 162 120 148"
                      fill="none"
                      stroke="#334155"
                      strokeWidth="5"
                      strokeLinecap="round"
                    />
                    <rect
                      x="81"
                      y="142"
                      width="11"
                      height="17"
                      rx="5"
                      fill="#1E293B"
                      stroke="#818CF8"
                      strokeWidth="1.8"
                    />
                    <rect
                      x="114"
                      y="142"
                      width="11"
                      height="17"
                      rx="5"
                      fill="#1E293B"
                      stroke="#818CF8"
                      strokeWidth="1.8"
                    />
                  </g>
                )}

                {/* Head Assembly (tilted naturally toward laptop screen when working) */}
                <g
                  transform={`translate(${seatedHeadShiftX}, ${seatedHeadShiftY}) rotate(${headTiltDeg} 130 142)`}
                >
                  <rect
                    x="117"
                    y="128"
                    width="24"
                    height="24"
                    rx="11"
                    fill={palette.skinShadow}
                    stroke={outlineStroke}
                    strokeWidth="2.2"
                  />
                  <ellipse cx="130" cy="86" rx="45" ry="45" fill={palette.hair} />
                  <circle
                    cx="86"
                    cy="98"
                    r="9.5"
                    fill={palette.skinShadow}
                    stroke={outlineStroke}
                    strokeWidth="2.1"
                  />
                  <circle
                    cx="173"
                    cy="98"
                    r="9.5"
                    fill={palette.skinShadow}
                    stroke={outlineStroke}
                    strokeWidth="2.1"
                  />
                  <rect
                    x="90"
                    y="52"
                    width="80"
                    height="88"
                    rx="38"
                    fill={palette.skin}
                    stroke={outlineStroke}
                    strokeWidth="2.4"
                  />
                  <path
                    d="M 86 80 C 86 44 114 35 140 38 C 163 41 174 59 172 82 C 160 66 142 61 118 65 C 102 68 92 74 86 80 Z"
                    fill={palette.hair}
                    stroke={outlineStroke}
                    strokeWidth="2.1"
                  />
                  {/* Eyebrows */}
                  <path
                    d="M 103 83 Q 112 79 121 83"
                    fill="none"
                    stroke={palette.hair}
                    strokeWidth="3.3"
                    strokeLinecap="round"
                    transform={`translate(0, ${browGeometry.leftY}) rotate(${browGeometry.leftRot} 112 82)`}
                  />
                  <path
                    d="M 139 83 Q 148 79 157 83"
                    fill="none"
                    stroke={palette.hair}
                    strokeWidth="3.3"
                    strokeLinecap="round"
                    transform={`translate(0, ${browGeometry.rightY}) rotate(${browGeometry.rightRot} 148 82)`}
                  />
                  {/* Eyes */}
                  {isHappySquint ? (
                    <g>
                      <path
                        d="M 104 99 Q 112 91 120 99"
                        fill="none"
                        stroke="#0F172A"
                        strokeWidth="3.3"
                        strokeLinecap="round"
                      />
                      <path
                        d="M 140 99 Q 148 91 156 99"
                        fill="none"
                        stroke="#0F172A"
                        strokeWidth="3.3"
                        strokeLinecap="round"
                      />
                    </g>
                  ) : (
                    <g>
                      <g
                        transform={`translate(113, 98) scale(${eyeRadiusScale}, ${eyeRadiusScale * eyeOpenScale}) translate(-113, -98)`}
                      >
                        <circle cx="113" cy="98" r="7" fill="#FFFFFF" />
                        <circle cx={113 + gazeX} cy={98 + gazeY} r="4" fill="#0F172A" />
                        <circle
                          cx={114.4 + gazeX}
                          cy={96.4 + gazeY}
                          r="1.4"
                          fill="#FFFFFF"
                        />
                      </g>
                      <g
                        transform={`translate(148, 98) scale(${eyeRadiusScale}, ${eyeRadiusScale * eyeOpenScale}) translate(-148, -98)`}
                      >
                        <circle cx="148" cy="98" r="7" fill="#FFFFFF" />
                        <circle cx={148 + gazeX} cy={98 + gazeY} r="4" fill="#0F172A" />
                        <circle
                          cx={149.4 + gazeX}
                          cy={96.4 + gazeY}
                          r="1.4"
                          fill="#FFFFFF"
                        />
                      </g>
                    </g>
                  )}
                  {/* Titanium Glasses */}
                  {role === 'developer' && (
                    <g>
                      <circle cx="113" cy="98" r="13" fill="none" stroke="#CBD5E1" strokeWidth="2.6" />
                      <circle cx="148" cy="98" r="13" fill="none" stroke="#CBD5E1" strokeWidth="2.6" />
                      <line x1="126" y1="97" x2="135" y2="97" stroke="#CBD5E1" strokeWidth="2.4" />
                      <line x1="100" y1="97" x2="90" y2="95" stroke="#CBD5E1" strokeWidth="2.2" />
                    </g>
                  )}
                  <path
                    d="M 131 100 L 128 111 L 133 112"
                    fill="none"
                    stroke={palette.skinShadow}
                    strokeWidth="2.2"
                    strokeLinecap="round"
                  />
                  {renderMouth()}
                </g>
              </g>
            </g>

            {/* LAYER 4: Studio Desk & Properly Oriented Laptop (Screen Facing Developer!) */}
            {withDeskLaptop && (
              <g>
                {/* Desk Legs */}
                <rect x="148" y={deskTopY + 10} width="10" height="62" rx="3" fill="#334155" />
                <rect x="292" y={deskTopY + 10} width="10" height="62" rx="3" fill="#334155" />
                {/* Desk Surface Slab */}
                <rect
                  x="136"
                  y={deskTopY}
                  width="180"
                  height="13"
                  rx="5"
                  fill={theme.isLightBackground ? '#475569' : '#334155'}
                  stroke="#1E293B"
                  strokeWidth="2"
                />

                {/* Laptop Base Keyboard Deck Resting Solidly on Desk */}
                <path
                  d={`M 164 ${deskTopY} L 236 ${deskTopY} L 233 ${deskTopY - 6} L 169 ${deskTopY - 6} Z`}
                  fill="#94A3B8"
                  stroke="#1E293B"
                  strokeWidth="2"
                  strokeLinejoin="round"
                />
                {/* Subtle Keyboard Key Rows */}
                <line
                  x1="176"
                  y1={deskTopY - 6}
                  x2="220"
                  y2={deskTopY - 6}
                  stroke="#334155"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                />

                {/* Laptop Open Screen Angled ~108deg FACING LEFT TOWARD DEVELOPER */}
                {/* Hinge at (233, deskTopY - 5), top bezel leans up & back-right to (254, 152) */}
                <g>
                  {/* Outer Metallic Shell Lid */}
                  <path
                    d={`M 233 ${deskTopY - 5} L 254 152 L 263 155 L 241 ${deskTopY - 2} Z`}
                    fill="#64748B"
                    stroke="#0F172A"
                    strokeWidth="2"
                    strokeLinejoin="round"
                  />
                  {/* Inner Glowing Display Edge Facing Developer on Left */}
                  <line
                    x1="232"
                    y1={deskTopY - 6}
                    x2="253"
                    y2="153"
                    stroke="#38BDF8"
                    strokeWidth="3.5"
                    strokeLinecap="round"
                  />
                  {/* Soft Screen Glow Triangle Reaching Toward Developer Eyes */}
                  {!theme.isGreenScreen && (
                    <polygon
                      points={`232,${deskTopY - 7} 252,155 152,126 152,188`}
                      fill="#60A5FA"
                      opacity={theme.isLightBackground ? 0.08 : 0.12}
                    />
                  )}
                  {/* Tiny Glowing Lid Emblem */}
                  <circle cx="250" cy="187" r="3" fill="#A5B4FC" />
                </g>
              </g>
            )}

            {/* LAYER 5: Near Arm Connected Shoulder -> Elbow -> Forearm -> Hand OVER Keyboard */}
            <g transform={`translate(98, 170) rotate(${upperArmRot})`}>
              {/* Upper Arm */}
              <rect
                x="-9"
                y="0"
                width="18"
                height="44"
                rx="9"
                fill={palette.shirtSecondary}
                stroke={outlineStroke}
                strokeWidth="2.3"
              />
              {/* Forearm Pivoted Naturally at Elbow (0, 40) */}
              <g transform={`translate(0, 40) rotate(${forearmRot})`}>
                <rect
                  x="-8"
                  y="0"
                  width="16"
                  height="42"
                  rx="8"
                  fill={palette.shirtPrimary}
                  stroke={outlineStroke}
                  strokeWidth="2.2"
                />
                {/* Hand Resting Naturally at Wrist (0, 40) */}
                <g transform="translate(0, 40)">
                  <HandShape
                    skin={palette.skin}
                    stroke={outlineStroke}
                    variant={handVariant}
                  />
                </g>
              </g>
            </g>
          </g>
        </svg>

        {roleTag && (
          <div
            style={{
              padding: '4px 12px',
              borderRadius: 999,
              backgroundColor: theme.surfaceElevatedColor,
              border: `1.5px solid ${palette.ringBorder}`,
              color: theme.textPrimary,
              fontSize: 15,
              fontWeight: 700,
              letterSpacing: '0.04em',
              textTransform: 'uppercase',
            }}
          >
            {roleTag}
          </div>
        )}
      </div>
    );
  }

  // =========================================================================
  // STANDING CHARACTER (Alex User / Standing Developer)
  // Smooth two-segment arms with pose interpolation & phone interaction
  // =========================================================================
  const flipScaleX = facing === 'left' ? -1 : 1;
  const rig = interpolatePoseRig(
    previousPose ?? pose,
    pose,
    transitionProgress,
  );
  const height = Math.round(size * (320 / 260));
  const showPhoneProp =
    pose === 'holdingPhone' ||
    (previousPose === 'holdingPhone' && transitionProgress < 0.6);

  const rightHandVariant =
    pose === 'stopHand'
      ? 'stop'
      : pose === 'thumbsUp'
        ? 'thumbsUp'
        : showPhoneProp
          ? 'holding'
          : 'relaxed';

  return (
    <div
      style={{
        display: 'inline-flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 6,
        position: 'relative',
      }}
    >
      <svg
        width={size}
        height={height}
        viewBox="0 0 260 320"
        fill="none"
        style={{ overflow: 'visible', display: 'block' }}
      >
        {withBackdropRing && (
          <g>
            <circle
              cx="130"
              cy="158"
              r="116"
              fill={palette.ringBg}
              stroke={palette.ringBorder}
              strokeWidth="4"
            />
            <circle
              cx="130"
              cy="158"
              r="104"
              fill="none"
              stroke={palette.ringBorder}
              strokeWidth="1.5"
              strokeDasharray="6 8"
              opacity={theme.isGreenScreen ? 1 : 0.45}
            />
          </g>
        )}

        <g
          transform={`translate(130, 0) scale(${flipScaleX}, 1) translate(-130, 0)`}
        >
          <g transform={`translate(0, ${breathY * 0.45}) rotate(${rig.torsoLeanDeg * 0.4} 130 260)`}>
            {/* Trousers Base */}
            <path
              d="M 88 264 L 172 264 L 166 306 L 138 306 L 130 278 L 122 306 L 94 306 Z"
              fill="#1E293B"
              stroke={outlineStroke}
              strokeWidth="2.5"
              strokeLinejoin="round"
            />

            {/* Torso */}
            <path
              d="M 76 176 C 76 154 96 146 130 146 C 164 146 184 154 184 176 L 180 266 L 80 266 Z"
              fill={palette.shirtPrimary}
              stroke={outlineStroke}
              strokeWidth="2.5"
              strokeLinejoin="round"
            />
            <path
              d="M 82 178 C 82 161 98 153 122 152 L 106 264 L 84 264 Z"
              fill={palette.shirtSecondary}
            />

            {role === 'developer' ? (
              <g>
                <path
                  d="M 104 149 Q 130 172 156 149"
                  fill="none"
                  stroke={palette.shirtTrim}
                  strokeWidth="6"
                  strokeLinecap="round"
                />
                <rect x="146" y="188" width="24" height="16" rx="4" fill="#312E81" />
                <text
                  x="158"
                  y="200"
                  textAnchor="middle"
                  fill="#E0E7FF"
                  fontSize="10"
                  fontWeight="800"
                  fontFamily="var(--font-mono)"
                >
                  {'</>'}
                </text>
                <path
                  d="M 98 148 Q 130 174 162 148"
                  fill="none"
                  stroke="#334155"
                  strokeWidth="5.5"
                  strokeLinecap="round"
                />
                <rect x="91" y="144" width="12" height="20" rx="6" fill="#1E293B" stroke="#818CF8" strokeWidth="2" />
                <rect x="157" y="144" width="12" height="20" rx="6" fill="#1E293B" stroke="#818CF8" strokeWidth="2" />
              </g>
            ) : (
              <g>
                <path
                  d="M 106 148 Q 130 166 154 148"
                  fill="none"
                  stroke="#FFEDD5"
                  strokeWidth="6"
                  strokeLinecap="round"
                />
                <path d="M 80 254 L 180 254 L 180 266 L 80 266 Z" fill={palette.shirtTrim} />
              </g>
            )}

            {/* Left Connected Two-Segment Arm */}
            <g transform={`translate(82, 168) rotate(${rig.leftUpperDeg})`}>
              <rect
                x="-8.5"
                y="0"
                width="17"
                height="40"
                rx="8.5"
                fill={palette.shirtSecondary}
                stroke={outlineStroke}
                strokeWidth="2.3"
              />
              <g transform={`translate(0, 36) rotate(${rig.leftForearmDeg})`}>
                <rect
                  x="-7.5"
                  y="0"
                  width="15"
                  height="36"
                  rx="7.5"
                  fill={palette.shirtSecondary}
                  stroke={outlineStroke}
                  strokeWidth="2.2"
                />
                {role === 'user' && (
                  <rect x="-8" y="25" width="16" height="7" rx="3" fill="#0F172A" />
                )}
                <g transform="translate(0, 34)">
                  <HandShape
                    skin={palette.skin}
                    stroke={outlineStroke}
                    variant="relaxed"
                  />
                </g>
              </g>
            </g>

            {/* Right Connected Two-Segment Arm */}
            <g transform={`translate(178, 168) rotate(${rig.rightUpperDeg - energy * 6})`}>
              <rect
                x="-8.5"
                y="0"
                width="17"
                height="40"
                rx="8.5"
                fill={palette.shirtPrimary}
                stroke={outlineStroke}
                strokeWidth="2.3"
              />
              <g transform={`translate(0, 36) rotate(${rig.rightForearmDeg - energy * 5})`}>
                <rect
                  x="-7.5"
                  y="0"
                  width="15"
                  height="36"
                  rx="7.5"
                  fill={palette.shirtPrimary}
                  stroke={outlineStroke}
                  strokeWidth="2.2"
                />
                <g transform="translate(0, 34)">
                  <HandShape
                    skin={palette.skin}
                    stroke={outlineStroke}
                    variant={rightHandVariant}
                  />
                  {showPhoneProp && (
                    <g transform="translate(-8, -32) rotate(-18)">
                      <rect
                        x="0"
                        y="0"
                        width="26"
                        height="44"
                        rx="6.5"
                        fill="#0F172A"
                        stroke="#334155"
                        strokeWidth="2"
                      />
                      <rect x="3" y="4" width="20" height="36" rx="4" fill="#1E293B" />
                      <rect x="5.5" y="9" width="15" height="5.5" rx="2" fill="#38BDF8" />
                      <rect x="5.5" y="17" width="15" height="5.5" rx="2" fill="#818CF8" />
                      <rect x="7" y="28" width="12" height="4.5" rx="2" fill="#F97316" />
                    </g>
                  )}
                </g>
              </g>
            </g>
          </g>

          {/* Neck + Head Assembly */}
          <g
            transform={`translate(0, ${subtleHeadNod}) rotate(${headTiltDeg} 130 146)`}
          >
            <rect
              x="116"
              y="128"
              width="28"
              height="26"
              rx="12"
              fill={palette.skinShadow}
              stroke={outlineStroke}
              strokeWidth="2.2"
            />
            <ellipse cx="130" cy="86" rx="48" ry="48" fill={palette.hair} />
            <circle cx="84" cy="98" r="10" fill={palette.skinShadow} stroke={outlineStroke} strokeWidth="2.2" />
            <circle cx="176" cy="98" r="10" fill={palette.skinShadow} stroke={outlineStroke} strokeWidth="2.2" />
            <rect
              x="88"
              y="52"
              width="84"
              height="92"
              rx="40"
              fill={palette.skin}
              stroke={outlineStroke}
              strokeWidth="2.5"
            />
            <ellipse
              cx="104"
              cy="111"
              rx="7"
              ry="4"
              fill={palette.cheeks}
              opacity={theme.isGreenScreen ? 1 : 0.4}
            />
            <ellipse
              cx="156"
              cy="111"
              rx="7"
              ry="4"
              fill={palette.cheeks}
              opacity={theme.isGreenScreen ? 1 : 0.4}
            />
            <path
              d={
                role === 'developer'
                  ? 'M 84 82 C 84 44 114 34 142 38 C 166 41 178 60 176 84 C 164 68 144 62 118 66 C 102 69 91 75 84 82 Z'
                  : 'M 84 80 C 86 44 110 34 134 35 C 160 36 176 54 176 82 C 165 65 148 59 128 60 C 106 61 93 68 84 80 Z'
              }
              fill={palette.hair}
              stroke={outlineStroke}
              strokeWidth="2.2"
              strokeLinejoin="round"
            />
            <path
              d="M 101 83 Q 111 79 120 83"
              fill="none"
              stroke={palette.hair}
              strokeWidth="3.5"
              strokeLinecap="round"
              transform={`translate(0, ${browGeometry.leftY}) rotate(${browGeometry.leftRot} 110 82)`}
            />
            <path
              d="M 140 83 Q 149 79 159 83"
              fill="none"
              stroke={palette.hair}
              strokeWidth="3.5"
              strokeLinecap="round"
              transform={`translate(0, ${browGeometry.rightY}) rotate(${browGeometry.rightRot} 150 82)`}
            />
            {isHappySquint ? (
              <g>
                <path d="M 103 99 Q 111 91 119 99" fill="none" stroke="#0F172A" strokeWidth="3.5" strokeLinecap="round" />
                <path d="M 141 99 Q 149 91 157 99" fill="none" stroke="#0F172A" strokeWidth="3.5" strokeLinecap="round" />
              </g>
            ) : (
              <g>
                <g transform={`translate(111, 98) scale(${eyeRadiusScale}, ${eyeRadiusScale * eyeOpenScale}) translate(-111, -98)`}>
                  <circle cx="111" cy="98" r="7.2" fill="#FFFFFF" />
                  <circle cx={111 + gazeX} cy={98 + gazeY} r="4.2" fill="#0F172A" />
                  <circle cx={112.5 + gazeX} cy={96.2 + gazeY} r="1.5" fill="#FFFFFF" />
                </g>
                <g transform={`translate(149, 98) scale(${eyeRadiusScale}, ${eyeRadiusScale * eyeOpenScale}) translate(-149, -98)`}>
                  <circle cx="149" cy="98" r="7.2" fill="#FFFFFF" />
                  <circle cx={149 + gazeX} cy={98 + gazeY} r="4.2" fill="#0F172A" />
                  <circle cx={150.5 + gazeX} cy={96.2 + gazeY} r="1.5" fill="#FFFFFF" />
                </g>
              </g>
            )}
            {role === 'developer' && (
              <g>
                <circle cx="111" cy="98" r="13.5" fill="none" stroke="#CBD5E1" strokeWidth="2.8" />
                <circle cx="149" cy="98" r="13.5" fill="none" stroke="#CBD5E1" strokeWidth="2.8" />
                <line x1="124.5" y1="97" x2="135.5" y2="97" stroke="#CBD5E1" strokeWidth="2.6" />
                <line x1="97.5" y1="97" x2="88" y2="95" stroke="#CBD5E1" strokeWidth="2.4" />
                <line x1="162.5" y1="97" x2="172" y2="95" stroke="#CBD5E1" strokeWidth="2.4" />
              </g>
            )}
            <path
              d="M 130 100 L 127 112 L 132 113"
              fill="none"
              stroke={palette.skinShadow}
              strokeWidth="2.4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            {renderMouth()}
          </g>
        </g>
      </svg>

      {roleTag && (
        <div
          style={{
            padding: '4px 12px',
            borderRadius: 999,
            backgroundColor: theme.surfaceElevatedColor,
            border: `1.5px solid ${palette.ringBorder}`,
            color: theme.textPrimary,
            fontSize: 15,
            fontWeight: 700,
            letterSpacing: '0.04em',
            textTransform: 'uppercase',
          }}
        >
          {roleTag}
        </div>
      )}
    </div>
  );
}
