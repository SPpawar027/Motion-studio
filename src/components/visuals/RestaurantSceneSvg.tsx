import { Easing, interpolate, useCurrentFrame, useVideoConfig } from 'remotion';

export interface RestaurantSceneSvgProps {
  /** Optional scene-relative seconds; defaults to current Remotion frame time. */
  timeSec?: number;
}

/**
 * Reusable frame-based 2D animated restaurant environment + articulated eating character.
 * Uses pure deterministic SVG transforms (no CSS keyframes, no static images).
 *
 * Designed for the upper 60% of a 1080x1920 hybrid frame (viewBox 1080 x 1152).
 */
export function RestaurantSceneSvg({ timeSec }: RestaurantSceneSvgProps) {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const t = timeSec ?? frame / fps;
  const durSec = durationInFrames / fps;
  const norm = Math.max(0, Math.min(1, t / Math.max(0.1, durSec)));

  // Gentle cinematic camera push-in (1.0 -> 1.09)
  const camScale = interpolate(norm, [0, 1], [1.0, 1.09], {
    easing: Easing.inOut(Easing.sin),
  });
  const camY = interpolate(norm, [0, 1], [0, -18], {
    easing: Easing.inOut(Easing.sin),
  });

  // Natural breathing (slow calm inhale/exhale cycle ~3.8s)
  const breath = Math.sin(t * 1.65);
  const chestLift = breath * 2.8;
  const shoulderLift = breath * 1.6;

  // Natural blinking (~3.6s cadence, 160ms closed)
  const blinkPhase = (t + 0.9) % 3.6;
  const eyeOpen =
    blinkPhase > 3.42 && blinkPhase < 3.58
      ? Math.max(0.12, Math.abs(blinkPhase - 3.5) / 0.08)
      : 1;

  // Subtle head tilt & gaze choreography tied to approved transcript:
  // 0.0-2.7s: looking calmly down at table
  // 2.7-7.2s: gentle glance toward the empty chair on right, serene peaceful smile
  // 7.2-12.2s: returns warmly to meal, begins calm unhurried eating cycle
  const glanceRight =
    t >= 2.7 && t <= 7.4
      ? interpolate(t, [2.7, 3.6, 6.2, 7.4], [0, 1, 1, 0], {
          easing: Easing.inOut(Easing.sin),
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        })
      : 0;

  const headTiltDeg = -2 + glanceRight * 6.5 + Math.sin(t * 0.9) * 1.2;
  const pupilX = glanceRight * 3.8;
  const pupilY = 1.6 - glanceRight * 0.9;

  // Real eating cycle (right arm picks spoon from plate, lifts to mouth, pauses, lowers)
  // Beat 1: gentle stir around 1.2-2.6s; Beat 2: quiet pause 2.7-7.0s; Beat 3: calm bite 7.4-11.8s
  const bitePhase =
    t >= 7.2
      ? Math.sin(Math.min(Math.PI, ((t - 7.2) / 3.8) * Math.PI))
      : t >= 0.8 && t <= 2.9
        ? Math.sin(((t - 0.8) / 2.1) * Math.PI) * 0.42
        : 0;
  const upperArmDeg = interpolate(bitePhase, [0, 1], [14, -36]);
  const forearmDeg = interpolate(bitePhase, [0, 1], [-18, -74]);
  const headNodEat = bitePhase * 4.5;

  // Subtle pendant lamp breathing sway
  const lampSway = Math.sin(t * 0.75) * 1.1;
  const lampGlow = 0.24 + 0.04 * Math.sin(t * 1.4);

  // Subtle serene smile (deepens gently during 3.2-7.2s "ajeeb-sa sukoon")
  const smileDepth = 5 + glanceRight * 3.5;

  // Animated steam wisps above hot plate
  const steamOffset = (offset: number) => {
    const c = (t * 0.35 + offset) % 1;
    return {
      y: -c * 64,
      x: Math.sin(c * Math.PI * 2 + offset * 4) * 10,
      opacity: Math.sin(c * Math.PI) * 0.42,
    };
  };

  return (
    <svg
      viewBox="0 0 1080 1152"
      width="100%"
      height="100%"
      preserveAspectRatio="xMidYMid slice"
      style={{ display: 'block', background: '#141118' }}
    >
      <defs>
        <linearGradient id="restWallGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#1B1823" />
          <stop offset="55%" stopColor="#2A222B" />
          <stop offset="100%" stopColor="#1F1920" />
        </linearGradient>
        <linearGradient id="windowSkyGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#1C2847" />
          <stop offset="60%" stopColor="#354268" />
          <stop offset="100%" stopColor="#825E67" />
        </linearGradient>
        <radialGradient id="amberLampPool" cx="50%" cy="22%" r="58%">
          <stop offset="0%" stopColor="#FFD28A" stopOpacity={lampGlow} />
          <stop offset="55%" stopColor="#F5A65B" stopOpacity="0.09" />
          <stop offset="100%" stopColor="#141118" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="tableTopGrad" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#5C3B28" />
          <stop offset="50%" stopColor="#7A5037" />
          <stop offset="100%" stopColor="#563624" />
        </linearGradient>
        <linearGradient id="floorGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#1C161D" />
          <stop offset="100%" stopColor="#100C11" />
        </linearGradient>
        <linearGradient id="shirtGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#B87A84" />
          <stop offset="100%" stopColor="#8E5863" />
        </linearGradient>
      </defs>

      <g
        transform={`translate(540, 576) scale(${camScale.toFixed(4)}) translate(-540, ${(-576 + camY).toFixed(2)})`}
      >
        {/* Background Wall & Floor */}
        <rect x="0" y="0" width="1080" height="860" fill="url(#restWallGrad)" />
        <rect x="0" y="860" width="1080" height="292" fill="url(#floorGrad)" />
        {/* Wooden Wainscoting */}
        <rect x="0" y="690" width="1080" height="170" fill="#231A1F" />
        <line x1="0" y1="690" x2="1080" y2="690" stroke="#3D2E31" strokeWidth="4" />

        {/* Evening Window (left background) */}
        <g transform="translate(86, 170)">
          <rect x="0" y="0" width="310" height="440" rx="14" fill="url(#windowSkyGrad)" stroke="#3D3136" strokeWidth="14" />
          {/* Distant evening city silhouettes */}
          <rect x="18" y="310" width="54" height="122" fill="#1D2238" />
          <rect x="82" y="270" width="66" height="162" fill="#191D30" />
          <rect x="160" y="295" width="48" height="137" fill="#1F243B" />
          <rect x="220" y="255" width="70" height="177" fill="#181C2E" />
          {/* Tiny warm city lights */}
          {[
            [36, 338], [52, 360], [104, 298], [122, 326], [100, 355],
            [176, 320], [238, 286], [262, 314], [244, 344],
          ].map(([lx, ly], idx) => (
            <rect
              key={idx}
              x={lx}
              y={ly}
              width="8"
              height="10"
              rx="1"
              fill="#FFD592"
              opacity={0.45 + 0.25 * Math.sin(t * 0.9 + idx * 1.7)}
            />
          ))}
          {/* Window panes */}
          <line x1="155" y1="0" x2="155" y2="440" stroke="#3D3136" strokeWidth="10" />
          <line x1="0" y1="220" x2="310" y2="220" stroke="#3D3136" strokeWidth="10" />
          {/* Soft curtains */}
          <path d="M-12,-10 Q32,180 6,456 L-28,456 L-28,-10 Z" fill="#4B3E44" opacity="0.88" />
          <path d="M322,-10 Q278,180 304,456 L338,456 L338,-10 Z" fill="#4B3E44" opacity="0.88" />
        </g>

        {/* Warm framed wall print on right */}
        <g transform="translate(768, 250)">
          <rect x="0" y="0" width="160" height="205" rx="6" fill="#211B22" stroke="#4D3A39" strokeWidth="10" />
          <rect x="20" y="22" width="120" height="161" fill="#322830" />
          <circle cx="80" cy="84" r="28" fill="#8C6258" opacity="0.65" />
          <path d="M24,160 Q78,118 136,154 L136,182 L24,182 Z" fill="#48383E" />
        </g>

        {/* Ambient Lamp Light Pool */}
        <ellipse cx="540" cy="480" rx="520" ry="440" fill="url(#amberLampPool)" />

        {/* Hanging Pendant Lamp (gently swaying) */}
        <g transform={`translate(540, 0) rotate(${lampSway.toFixed(2)})`}>
          <line x1="0" y1="0" x2="0" y2="188" stroke="#18141A" strokeWidth="5" />
          <path d="M-76,242 Q0,162 76,242 Z" fill="#3B2E32" stroke="#6E5245" strokeWidth="3" />
          <ellipse cx="0" cy="242" rx="76" ry="14" fill="#FFD185" opacity="0.92" />
          <circle cx="0" cy="248" r="18" fill="#FFF2D6" />
        </g>

        {/* Empty Chair on RIGHT (prominent for "bagal mein khali kursiyan") */}
        <g transform="translate(720, 610)">
          <rect x="34" y="0" width="14" height="285" rx="5" fill="#422B1E" />
          <rect x="136" y="0" width="14" height="285" rx="5" fill="#3A2519" />
          <rect x="40" y="34" width="102" height="24" rx="4" fill="#593A28" />
          <rect x="40" y="84" width="102" height="22" rx="4" fill="#4D3222" />
          <path d="M6,162 L156,162 L168,184 L-4,184 Z" fill="#63412D" />
          <rect x="4" y="182" width="14" height="190" rx="4" fill="#3A2519" />
          <rect x="148" y="182" width="14" height="190" rx="4" fill="#321F15" />
        </g>

        {/* Subtle Second Empty Chair silhouette on far LEFT */}
        <g transform="translate(152, 640)" opacity="0.72">
          <rect x="14" y="0" width="14" height="250" rx="5" fill="#322118" />
          <rect x="110" y="0" width="14" height="250" rx="5" fill="#2A1B13" />
          <rect x="20" y="32" width="96" height="22" rx="4" fill="#432C20" />
          <path d="M0,152 L132,152 L140,170 L-8,170 Z" fill="#4A3022" />
        </g>

        {/* Main Character Back Chair */}
        <g transform="translate(362, 576)">
          <rect x="0" y="0" width="18" height="330" rx="6" fill="#3E281C" />
          <rect x="172" y="0" width="18" height="330" rx="6" fill="#342117" />
          <rect x="12" y="32" width="166" height="34" rx="6" fill="#563726" />
          <rect x="12" y="96" width="166" height="28" rx="6" fill="#4D3122" />
        </g>

        {/* Articulated Seated Character */}
        <g transform={`translate(458, ${(615 - chestLift).toFixed(2)})`}>
          {/* Torso */}
          <path
            d="M-86,188 C-84,82 -62,24 0,24 C62,24 84,82 86,188 Z"
            fill="url(#shirtGrad)"
          />
          {/* Subtle shoulder shadow & collar */}
          <path
            d="M-32,26 Q0,54 32,26"
            fill="none"
            stroke="#6C3E47"
            strokeWidth="6"
            strokeLinecap="round"
          />

          {/* Left Arm resting calmly near table */}
          <g transform={`translate(-66, ${(58 - shoulderLift).toFixed(2)}) rotate(-12)`}>
            <rect x="-18" y="0" width="36" height="96" rx="18" fill="#A66B75" />
            <g transform="translate(0, 88) rotate(32)">
              <rect x="-15" y="0" width="30" height="92" rx="15" fill="#D59D77" />
              <circle cx="0" cy="96" r="16" fill="#D59D77" />
            </g>
          </g>

          {/* Neck + Articulated Head */}
          <rect x="-20" y="-12" width="40" height="44" rx="14" fill="#C98F6B" />
          <g
            transform={`translate(0, -58) rotate(${(headTiltDeg + headNodEat).toFixed(2)})`}
          >
            {/* Hair back */}
            <ellipse cx="0" cy="-18" rx="64" ry="60" fill="#1C191F" />
            {/* Ears */}
            <ellipse cx="-58" cy="4" rx="12" ry="18" fill="#C98F6B" />
            <ellipse cx="58" cy="4" rx="12" ry="18" fill="#C98F6B" />
            {/* Face */}
            <path
              d="M-55,-14 C-55,44 -34,68 0,68 C34,68 55,44 55,-14 C55,-52 32,-68 0,-68 C-32,-68 -55,-52 -55,-14 Z"
              fill="#DDA682"
            />
            {/* Soft Beard & Mustache */}
            <path
              d="M-48,18 C-44,54 -22,68 0,68 C22,68 44,54 48,18 L38,24 C34,48 18,56 0,56 C-18,56 -34,48 -38,24 Z"
              fill="#2A2429"
              opacity="0.72"
            />
            <path
              d="M-24,31 Q0,20 24,31 Q12,37 0,33 Q-12,37 -24,31 Z"
              fill="#241F24"
            />
            {/* Hair top */}
            <path
              d="M-60,-18 C-62,-68 -24,-84 12,-80 C44,-76 62,-48 58,-14 C46,-36 22,-42 -2,-38 C-28,-34 -46,-32 -60,-18 Z"
              fill="#1E1A20"
            />
            {/* Eyebrows */}
            <path
              d="M-36,-10 Q-22,-16 -10,-11"
              fill="none"
              stroke="#221D22"
              strokeWidth="5"
              strokeLinecap="round"
            />
            <path
              d="M10,-11 Q22,-16 36,-10"
              fill="none"
              stroke="#221D22"
              strokeWidth="5"
              strokeLinecap="round"
            />
            {/* Blinking Eyes + Gaze toward empty chair */}
            <g transform="translate(-22, 4)">
              <ellipse cx="0" cy="0" rx="8" ry={Math.max(1, 7 * eyeOpen)} fill="#FFFFFF" />
              {eyeOpen > 0.3 && (
                <circle cx={pupilX} cy={pupilY} r="4.2" fill="#1E1A20" />
              )}
            </g>
            <g transform="translate(22, 4)">
              <ellipse cx="0" cy="0" rx="8" ry={Math.max(1, 7 * eyeOpen)} fill="#FFFFFF" />
              {eyeOpen > 0.3 && (
                <circle cx={pupilX} cy={pupilY} r="4.2" fill="#1E1A20" />
              )}
            </g>
            {/* Subtle Nose */}
            <path
              d="M-2,2 L4,22 L-5,24"
              fill="none"
              stroke="#B57E5D"
              strokeWidth="3.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            {/* Calm Peaceful Mouth */}
            <path
              d={`M-13,43 Q0,${(43 + smileDepth).toFixed(1)} 13,43`}
              fill="none"
              stroke="#6E403B"
              strokeWidth="3.5"
              strokeLinecap="round"
            />
          </g>

          {/* Right Arm + Articulated Forearm + Hand Holding Spoon (Eating Motion!) */}
          <g
            transform={`translate(66, ${(60 - shoulderLift).toFixed(2)}) rotate(${upperArmDeg.toFixed(2)})`}
          >
            <rect x="-18" y="0" width="36" height="94" rx="18" fill="#9E636D" />
            <g transform={`translate(0, 86) rotate(${forearmDeg.toFixed(2)})`}>
              <rect x="-15" y="0" width="30" height="90" rx="15" fill="#D59D77" />
              {/* Hand + Spoon */}
              <g transform="translate(0, 88)">
                <circle cx="0" cy="0" r="16" fill="#D59D77" />
                {/* Steel Spoon */}
                <line x1="-6" y1="-2" x2="-62" y2="-22" stroke="#D2D6DC" strokeWidth="5.5" strokeLinecap="round" />
                <ellipse cx="-68" cy="-24" rx="13" ry="7" fill="#E3E7ED" transform="rotate(20 -68 -24)" />
              </g>
            </g>
          </g>
        </g>

        {/* Wooden Restaurant Table Foreground */}
        <g>
          {/* Table Shadow */}
          <rect x="148" y="838" width="784" height="314" fill="#100C10" opacity="0.55" />
          {/* Table Legs */}
          <rect x="210" y="835" width="32" height="317" fill="#3B2418" />
          <rect x="838" y="835" width="32" height="317" fill="#331E14" />
          {/* Table Surface */}
          <path
            d="M150,762 L930,762 L990,858 L90,858 Z"
            fill="url(#tableTopGrad)"
            stroke="#8B5F44"
            strokeWidth="3"
          />
          <rect x="90" y="858" width="900" height="24" fill="#462B1D" />

          {/* Hot Ceramic Plate with Dal, Roti & Rice */}
          <g transform="translate(495, 796)">
            <ellipse cx="0" cy="6" rx="96" ry="26" fill="#2A1B14" opacity="0.45" />
            <ellipse cx="0" cy="0" rx="92" ry="24" fill="#F2EDE6" stroke="#D4C9BC" strokeWidth="4" />
            {/* Rice */}
            <ellipse cx="-26" cy="-4" rx="34" ry="12" fill="#FFFDF8" />
            {/* Dal */}
            <ellipse cx="28" cy="-2" rx="28" ry="11" fill="#E09B2D" />
            {/* Roti */}
            <ellipse cx="-4" cy="4" rx="24" ry="9" fill="#C9975F" />
          </g>

          {/* Animated Rising Steam above food */}
          {[0, 0.33, 0.66].map((phase, idx) => {
            const st = steamOffset(phase);
            return (
              <path
                key={idx}
                d={`M${475 + idx * 20 + st.x},${776 + st.y} Q${468 + idx * 20 + st.x},${754 + st.y} ${480 + idx * 20 + st.x},${734 + st.y}`}
                fill="none"
                stroke="#FFF5E4"
                strokeWidth="5"
                strokeLinecap="round"
                opacity={st.opacity}
              />
            );
          })}

          {/* Steel Water Glass */}
          <g transform="translate(652, 742)">
            <path d="M-18,0 L18,0 L14,56 L-14,56 Z" fill="#B8C1CC" stroke="#E4E9F0" strokeWidth="2" />
            <ellipse cx="0" cy="0" rx="18" ry="5" fill="#DFE5ED" />
          </g>

          {/* Small Salt/Tissue holder on empty side */}
          <rect x="760" y="772" width="44" height="24" rx="4" fill="#EFE7DC" />
        </g>

        {/* Warm Ambient Dust Motes */}
        {[
          [320, 310], [430, 260], [590, 290], [670, 380], [480, 420], [540, 340],
        ].map(([dx, dy], i) => (
          <circle
            key={i}
            cx={dx + Math.sin(t * 0.7 + i * 2) * 14}
            cy={dy - ((t * 9 + i * 25) % 45)}
            r={2.5 + (i % 2)}
            fill="#FFE2A8"
            opacity={0.22 + 0.16 * Math.sin(t * 1.4 + i)}
          />
        ))}
      </g>
    </svg>
  );
}
