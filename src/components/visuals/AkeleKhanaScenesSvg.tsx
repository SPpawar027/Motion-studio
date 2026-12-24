import { Easing, interpolate, useCurrentFrame, useVideoConfig } from 'remotion';

/**
 * Consistent Main Character Head + Face Helper (same look as RestaurantSceneSvg):
 * dusty-rose crew-neck shirt (#B87A84/#8E5863), dark hair (#1E1A20), light beard/mustache.
 */
function useBlink(t: number, period = 3.6, offset = 0.8) {
  const phase = (t + offset) % period;
  return phase > period - 0.16 && phase < period - 0.01
    ? Math.max(0.1, Math.abs(phase - (period - 0.085)) / 0.075)
    : 1;
}

/**
 * Scene 2 (12.2s - 24.2s): Quiet Window Reflection & Unspoken Thoughts
 */
export function ReflectionWindowSceneSvg({ localSec }: { localSec: number }) {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = localSec ?? frame / fps;
  const breath = Math.sin(t * 1.5);
  const eyeOpen = useBlink(t, 3.8, 0.5);
  const camScale = interpolate(t, [0, 12], [1.0, 1.07], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.inOut(Easing.sin),
  });
  const thoughtsVisible = interpolate(t, [7.8, 9.2, 11.4, 12.0], [0, 1, 1, 0.3], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <svg viewBox="0 0 1080 1152" width="100%" height="100%" preserveAspectRatio="xMidYMid slice" style={{ display: 'block', background: '#12131F' }}>
      <defs>
        <linearGradient id="reflSky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#131933" />
          <stop offset="55%" stopColor="#2A2E52" />
          <stop offset="100%" stopColor="#6A4D63" />
        </linearGradient>
        <radialGradient id="reflMoon" cx="72%" cy="24%" r="36%">
          <stop offset="0%" stopColor="#DCE6FF" stopOpacity="0.28" />
          <stop offset="100%" stopColor="#131933" stopOpacity="0" />
        </radialGradient>
      </defs>
      <g transform={`translate(540,576) scale(${camScale.toFixed(4)}) translate(-540,-576)`}>
        <rect width="1080" height="1152" fill="url(#reflSky)" />
        <rect width="1080" height="1152" fill="url(#reflMoon)" />
        {/* Moon */}
        <circle cx="780" cy="240" r="56" fill="#EBF0FF" opacity="0.92" />
        {/* City skyline */}
        {[
          [40, 620, 110, 532], [170, 540, 120, 612], [310, 660, 95, 492],
          [430, 570, 130, 582], [585, 610, 105, 542], [720, 520, 135, 632],
          [880, 600, 150, 552],
        ].map(([x, y, w, h], i) => (
          <rect key={i} x={x} y={y} width={w} height={h} fill={i % 2 === 0 ? '#181B2E' : '#131627'} />
        ))}
        {/* Balcony Railing */}
        <rect x="0" y="810" width="1080" height="18" fill="#2A2530" />
        {[120, 260, 400, 540, 680, 820, 960].map((x) => (
          <rect key={x} x={x} y="828" width="10" height="324" fill="#221D27" />
        ))}
        {/* Unspoken floating thought wisps (dissolve before reaching lips) */}
        <g opacity={thoughtsVisible}>
          {[
            { x: 640, y: 420, r: 16, d: 0 },
            { x: 685, y: 365, r: 22, d: 1.2 },
            { x: 750, y: 300, r: 28, d: 2.3 },
          ].map((b, i) => (
            <circle
              key={i}
              cx={b.x + Math.sin(t * 1.1 + b.d) * 10}
              cy={b.y - ((t * 10 + i * 18) % 28)}
              r={b.r}
              fill="#FFE9CC"
              opacity={0.14 + 0.08 * Math.sin(t + i)}
            />
          ))}
        </g>
        {/* Main Character standing quietly in profile-3/4 */}
        <g transform={`translate(470, ${(595 - breath * 2.6).toFixed(2)})`}>
          <path d="M-86,558 L-84,120 C-80,44 -48,18 0,18 C48,18 80,44 86,120 L88,558 Z" fill="#9E6570" />
          <path d="M-30,22 Q0,48 30,22" fill="none" stroke="#6E3E48" strokeWidth="6" />
          <rect x="-18" y="-12" width="36" height="44" rx="14" fill="#C98F6B" />
          <g transform={`translate(0, -56) rotate(${(4 + Math.sin(t * 0.7) * 1.5).toFixed(2)})`}>
            <ellipse cx="0" cy="-16" rx="64" ry="60" fill="#1C191F" />
            <ellipse cx="-56" cy="4" rx="12" ry="18" fill="#C98F6B" />
            <path d="M-54,-14 C-54,44 -32,68 2,68 C36,68 56,44 56,-14 C56,-52 32,-68 0,-68 C-32,-68 -54,-52 -54,-14 Z" fill="#DDA682" />
            <path d="M-46,20 C-40,54 -18,68 2,68 C24,68 44,54 48,20 L38,24 C32,48 16,56 2,56 C-16,56 -32,48 -36,24 Z" fill="#2A2429" opacity="0.72" />
            <path d="M-20,31 Q4,22 26,31 Q14,37 3,33 Q-8,37 -20,31 Z" fill="#241F24" />
            <path d="M-60,-18 C-62,-68 -24,-84 12,-80 C44,-76 62,-48 58,-14 C46,-36 22,-42 -2,-38 C-28,-34 -46,-32 -60,-18 Z" fill="#1E1A20" />
            <path d="M-28,-10 Q-14,-15 -2,-10" fill="none" stroke="#221D22" strokeWidth="5" strokeLinecap="round" />
            <path d="M12,-10 Q26,-15 38,-10" fill="none" stroke="#221D22" strokeWidth="5" strokeLinecap="round" />
            <ellipse cx="-14" cy="4" rx="7.5" ry={Math.max(1, 6.5 * eyeOpen)} fill="#FFF" />
            {eyeOpen > 0.3 && <circle cx="-11" cy="4" r="3.8" fill="#1E1A20" />}
            <ellipse cx="26" cy="4" rx="7.5" ry={Math.max(1, 6.5 * eyeOpen)} fill="#FFF" />
            {eyeOpen > 0.3 && <circle cx="29" cy="4" r="3.8" fill="#1E1A20" />}
            <path d="M-10,44 Q6,45 18,43" fill="none" stroke="#6E403B" strokeWidth="3.2" strokeLinecap="round" />
          </g>
        </g>
      </g>
    </svg>
  );
}

/**
 * Scene 3 (24.2s - 30.8s): Laughing with Friends at Warm Cafe Table
 */
export function FriendsCafeSceneSvg({ localSec }: { localSec: number }) {
  const laughBounce = Math.abs(Math.sin(localSec * 5.2)) * 8;
  const friendNod = Math.sin(localSec * 4.4) * 5;
  const eyeOpen = useBlink(localSec, 3.2, 0.2);

  return (
    <svg viewBox="0 0 1080 1152" width="100%" height="100%" preserveAspectRatio="xMidYMid slice" style={{ display: 'block', background: '#211819' }}>
      <defs>
        <radialGradient id="cafeWarm" cx="50%" cy="35%" r="60%">
          <stop offset="0%" stopColor="#FFD38E" stopOpacity="0.32" />
          <stop offset="100%" stopColor="#211819" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="1080" height="1152" fill="#271D1F" />
      <rect width="1080" height="1152" fill="url(#cafeWarm)" />
      {/* String lights across top */}
      <path d="M0,180 Q540,260 1080,175" fill="none" stroke="#4D3A32" strokeWidth="4" />
      {[110, 260, 420, 580, 740, 900].map((x, i) => (
        <circle key={i} cx={x} cy={205 + Math.sin(i * 0.6) * 28} r="13" fill="#FFE0A3" opacity={0.75 + 0.2 * Math.sin(localSec * 2 + i)} />
      ))}

      {/* Left Friend (mustard shirt) */}
      <g transform={`translate(250, ${(640 - laughBounce * 0.7).toFixed(1)})`}>
        <path d="M-74,260 C-72,95 -52,24 0,24 C52,24 72,95 74,260 Z" fill="#C98A3E" />
        <g transform={`translate(0, -54) rotate(${friendNod.toFixed(1)})`}>
          <ellipse cx="0" cy="-14" rx="56" ry="54" fill="#1E1818" />
          <path d="M-50,-10 C-50,42 -30,62 0,62 C30,62 50,42 50,-10 C50,-46 28,-60 0,-60 C-28,-60 -50,-46 -50,-10 Z" fill="#D59A72" />
          <path d="M-26,4 Q-16,-4 -6,4" fill="none" stroke="#1E1818" strokeWidth="4.5" strokeLinecap="round" />
          <path d="M6,4 Q16,-4 26,4" fill="none" stroke="#1E1818" strokeWidth="4.5" strokeLinecap="round" />
          <path d="M-18,30 Q0,52 18,30 Z" fill="#632F2B" />
        </g>
      </g>

      {/* Right Friend (sage/slate blue shirt — no green for chroma safety!) */}
      <g transform={`translate(830, ${(640 - laughBounce * 0.6).toFixed(1)})`}>
        <path d="M-74,260 C-72,95 -52,24 0,24 C52,24 72,95 74,260 Z" fill="#4E6B8A" />
        <g transform={`translate(0, -54) rotate(${(-friendNod).toFixed(1)})`}>
          <ellipse cx="0" cy="-14" rx="56" ry="54" fill="#1C191F" />
          <path d="M-50,-10 C-50,42 -30,62 0,62 C30,62 50,42 50,-10 C50,-46 28,-60 0,-60 C-28,-60 -50,-46 -50,-10 Z" fill="#C98F6A" />
          <path d="M-26,4 Q-16,-4 -6,4" fill="none" stroke="#1E1818" strokeWidth="4.5" strokeLinecap="round" />
          <path d="M6,4 Q16,-4 26,4" fill="none" stroke="#1E1818" strokeWidth="4.5" strokeLinecap="round" />
          <path d="M-16,32 Q0,50 16,32 Z" fill="#5D2C28" />
        </g>
      </g>

      {/* Main Character (center, smiling gently — slightly quieter than friends) */}
      <g transform={`translate(540, ${(620 - laughBounce * 0.45).toFixed(1)})`}>
        <path d="M-84,290 C-82,102 -60,24 0,24 C60,24 82,102 84,290 Z" fill="#A66B75" />
        <g transform={`translate(0, -58) rotate(${(Math.sin(localSec * 2.5) * 2).toFixed(1)})`}>
          <ellipse cx="0" cy="-16" rx="62" ry="58" fill="#1C191F" />
          <path d="M-54,-14 C-54,44 -32,68 0,68 C32,68 54,44 54,-14 C54,-52 32,-68 0,-68 C-32,-68 -54,-52 -54,-14 Z" fill="#DDA682" />
          <path d="M-46,20 C-40,54 -18,68 0,68 C18,68 40,54 46,20 L36,24 C30,48 16,56 0,56 C-16,56 -30,48 -36,24 Z" fill="#2A2429" opacity="0.72" />
          <path d="M-24,31 Q0,20 24,31 Q12,37 0,33 Q-12,37 -24,31 Z" fill="#241F24" />
          <path d="M-60,-18 C-62,-68 -24,-84 12,-80 C44,-76 62,-48 58,-14 C46,-36 22,-42 -2,-38 C-28,-34 -46,-32 -60,-18 Z" fill="#1E1A20" />
          <ellipse cx="-20" cy="4" rx="7.5" ry={Math.max(1, 6.5 * eyeOpen)} fill="#FFF" />
          {eyeOpen > 0.3 && <circle cx="-20" cy="4" r="3.8" fill="#1E1A20" />}
          <ellipse cx="20" cy="4" rx="7.5" ry={Math.max(1, 6.5 * eyeOpen)} fill="#FFF" />
          {eyeOpen > 0.3 && <circle cx="20" cy="4" r="3.8" fill="#1E1A20" />}
          <path d="M-16,40 Q0,54 16,40" fill="none" stroke="#6E403B" strokeWidth="4" strokeLinecap="round" />
        </g>
      </g>

      {/* Cafe Table + 3 Chai Cups */}
      <path d="M80,820 L1000,820 L1050,910 L30,910 Z" fill="#6E4831" stroke="#8C6046" strokeWidth="3" />
      <rect x="30" y="910" width="1020" height="242" fill="#2E1E16" />
      {[290, 540, 790].map((cx, i) => (
        <g key={i} transform={`translate(${cx}, 802)`}>
          <rect x="-22" y="-12" width="44" height="44" rx="8" fill="#F2EAE0" />
          <ellipse cx="0" cy="-12" rx="22" ry="6" fill="#C98A54" />
        </g>
      ))}
    </svg>
  );
}

/**
 * Scene 4 (30.8s - 37.2s): Late-Night Work & Articulated Typing Hands
 */
export function DeskWorkSceneSvg({ localSec }: { localSec: number }) {
  const fingerBobL = Math.sin(localSec * 14) * 4;
  const fingerBobR = Math.cos(localSec * 16) * 4;
  const eyeOpen = useBlink(localSec, 4.0, 1.1);
  const clockDeg = localSec * 6;

  return (
    <svg viewBox="0 0 1080 1152" width="100%" height="100%" preserveAspectRatio="xMidYMid slice" style={{ display: 'block', background: '#121521' }}>
      <rect width="1080" height="1152" fill="#171B2B" />
      {/* Wall clock */}
      <g transform="translate(820, 260)">
        <circle r="68" fill="#24293D" stroke="#4D5570" strokeWidth="8" />
        <line x1="0" y1="0" x2="0" y2="-40" stroke="#E2E8F0" strokeWidth="5" strokeLinecap="round" transform={`rotate(${clockDeg})`} />
        <line x1="0" y1="0" x2="26" y2="10" stroke="#F8B862" strokeWidth="6" strokeLinecap="round" />
      </g>
      {/* Laptop Screen Glow */}
      <ellipse cx="540" cy="690" rx="420" ry="260" fill="#6AA8FF" opacity={0.14 + 0.03 * Math.sin(localSec * 4)} />
      {/* Character Leaning Focused at Desk */}
      <g transform="translate(540, 560)">
        <path d="M-86,250 C-84,96 -58,24 0,24 C58,24 84,96 86,250 Z" fill="#9E6570" />
        <g transform="translate(0, -56) rotate(4)">
          <ellipse cx="0" cy="-16" rx="62" ry="58" fill="#1C191F" />
          <path d="M-54,-14 C-54,44 -32,68 0,68 C32,68 54,44 54,-14 C54,-52 32,-68 0,-68 C-32,-68 -54,-52 -54,-14 Z" fill="#DDA682" />
          <path d="M-46,20 C-40,54 -18,68 0,68 C18,68 40,54 46,20 L36,24 C30,48 16,56 0,56 C-16,56 -30,48 -36,24 Z" fill="#2A2429" opacity="0.72" />
          <path d="M-60,-18 C-62,-68 -24,-84 12,-80 C44,-76 62,-48 58,-14 C46,-36 22,-42 -2,-38 C-28,-34 -46,-32 -60,-18 Z" fill="#1E1A20" />
          <ellipse cx="-20" cy="6" rx="7.5" ry={Math.max(1, 6.2 * eyeOpen)} fill="#FFF" />
          {eyeOpen > 0.3 && <circle cx="-20" cy="8" r="3.8" fill="#1E1A20" />}
          <ellipse cx="20" cy="6" rx="7.5" ry={Math.max(1, 6.2 * eyeOpen)} fill="#FFF" />
          {eyeOpen > 0.3 && <circle cx="20" cy="8" r="3.8" fill="#1E1A20" />}
          <path d="M-12,44 L12,44" stroke="#6E403B" strokeWidth="3.2" strokeLinecap="round" />
        </g>
        {/* Typing hands over laptop base */}
        <circle cx="-46" cy={240 + fingerBobL} r="17" fill="#D59D77" />
        <circle cx="46" cy={240 + fingerBobR} r="17" fill="#D59D77" />
      </g>
      {/* Desk + Laptop Back facing camera */}
      <rect x="0" y="810" width="1080" height="342" fill="#2C2220" />
      <rect x="330" y="695" width="420" height="122" rx="12" fill="#3B4256" stroke="#5D6782" strokeWidth="4" />
      <circle cx="540" cy="756" r="14" fill="#6F7A99" opacity="0.65" />
    </svg>
  );
}

/**
 * Scene 5 (34.31s - 43.20s): Hiding Silence Behind Smartphone Glow
 * Word-synced: "फोन की स्क्रीन" @ 35.54s (local 1.23s), "खामोशी" @ 38.77s (local 4.46s)
 */
export function PhoneNightSceneSvg({ localSec }: { localSec: number }) {
  const thumbScroll = Math.sin(localSec * 2.4) * 16;
  const feedShift = -((localSec * 18) % 90);
  const eyeOpen = useBlink(localSec, 3.6, 0.5);
  const breath = Math.sin(localSec * 1.45) * 2.4;
  const screenGlow = 0.28 + 0.05 * Math.sin(localSec * 2.8);
  const headDrop = interpolate(localSec, [0, 8.9], [0, 4.5], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.inOut(Easing.sin),
  });

  return (
    <svg viewBox="0 0 1080 1152" width="100%" height="100%" preserveAspectRatio="xMidYMid slice" style={{ display: 'block', background: '#0E111B' }}>
      <defs>
        <linearGradient id="bedWallGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#141928" />
          <stop offset="65%" stopColor="#1E2030" />
          <stop offset="100%" stopColor="#14141F" />
        </linearGradient>
        <radialGradient id="phoneFaceGlow" cx="50%" cy="66%" r="44%">
          <stop offset="0%" stopColor="#93C5FD" stopOpacity={screenGlow} />
          <stop offset="55%" stopColor="#60A5FA" stopOpacity="0.09" />
          <stop offset="100%" stopColor="#0E111B" stopOpacity="0" />
        </radialGradient>
        <clipPath id="phoneScreenClip">
          <rect x="-50" y="-82" width="100" height="164" rx="12" />
        </clipPath>
      </defs>

      {/* Quiet Bedroom Corner Environment */}
      <rect width="1080" height="1152" fill="url(#bedWallGrad)" />
      {/* Subtle Night Window on Left */}
      <g transform="translate(76, 150)" opacity="0.8">
        <rect width="230" height="340" rx="10" fill="#17203A" stroke="#2D3145" strokeWidth="10" />
        <line x1="115" y1="0" x2="115" y2="340" stroke="#2D3145" strokeWidth="7" />
        <line x1="0" y1="170" x2="230" y2="170" stroke="#2D3145" strokeWidth="7" />
        <circle cx="165" cy="82" r="22" fill="#DCE8FF" opacity="0.55" />
      </g>
      {/* Subtle Framed Wall Art on Right */}
      <rect x="780" y="210" width="160" height="200" rx="6" fill="#191B29" stroke="#303247" strokeWidth="8" />
      <circle cx="860" cy="290" r="26" fill="#465170" opacity="0.45" />
      {/* Headboard / Couch Back */}
      <rect x="110" y="650" width="860" height="502" rx="34" fill="#1E1D2B" stroke="#2F2E42" strokeWidth="4" />

      {/* Screen Bounce Light */}
      <rect width="1080" height="1152" fill="url(#phoneFaceGlow)" />

      {/* Main Character (Same Anatomy as RestaurantSceneSvg) */}
      <g transform={`translate(540, ${(595 - breath).toFixed(2)})`}>
        {/* Torso */}
        <path d="M-112,560 L-106,118 C-98,42 -62,18 0,18 C62,18 98,42 106,118 L112,560 Z" fill="#9A626D" />
        <path d="M-34,20 Q0,52 34,20" fill="none" stroke="#6B3E47" strokeWidth="6" strokeLinecap="round" />

        {/* Neck */}
        <rect x="-22" y="-16" width="44" height="48" rx="16" fill="#C98F6B" />

        {/* Articulated Head Looking Down at Phone */}
        <g transform={`translate(0, -68) rotate(${headDrop.toFixed(2)})`}>
          <ellipse cx="0" cy="-16" rx="66" ry="62" fill="#1B171E" />
          <ellipse cx="-60" cy="6" rx="12" ry="18" fill="#C98F6B" />
          <ellipse cx="60" cy="6" rx="12" ry="18" fill="#C98F6B" />
          <path d="M-57,-14 C-57,46 -34,72 0,72 C34,72 57,46 57,-14 C57,-54 34,-70 0,-70 C-34,-70 -57,-54 -57,-14 Z" fill="#D8A17E" />
          {/* Soft blue bounce highlight on chin/lower cheeks */}
          <path d="M-40,34 Q0,74 40,34 Q0,58 -40,34 Z" fill="#B8DCFF" opacity="0.22" />
          {/* Beard & Mustache */}
          <path d="M-49,20 C-44,56 -22,72 0,72 C22,72 44,56 49,20 L38,26 C32,50 16,58 0,58 C-16,58 -32,50 -38,26 Z" fill="#272127" opacity="0.72" />
          <path d="M-24,33 Q0,22 24,33 Q12,39 0,35 Q-12,39 -24,33 Z" fill="#221D23" />
          {/* Hair top */}
          <path d="M-63,-18 C-65,-70 -24,-86 14,-82 C48,-78 65,-48 61,-14 C48,-36 22,-44 -2,-40 C-28,-36 -48,-34 -63,-18 Z" fill="#1D1920" />
          {/* Soft Eyebrows */}
          <path d="M-36,-6 Q-22,-12 -10,-7" fill="none" stroke="#221D22" strokeWidth="5" strokeLinecap="round" />
          <path d="M10,-7 Q22,-12 36,-6" fill="none" stroke="#221D22" strokeWidth="5" strokeLinecap="round" />
          {/* Eyes Looking Down at Phone Screen */}
          <g transform="translate(-22, 8)">
            <ellipse cx="0" cy="0" rx="8.5" ry={Math.max(1, 6.8 * eyeOpen)} fill="#FFFFFF" />
            {eyeOpen > 0.3 && <circle cx="0" cy="3.2" r="4.1" fill="#1E1A20" />}
          </g>
          <g transform="translate(22, 8)">
            <ellipse cx="0" cy="0" rx="8.5" ry={Math.max(1, 6.8 * eyeOpen)} fill="#FFFFFF" />
            {eyeOpen > 0.3 && <circle cx="0" cy="3.2" r="4.1" fill="#1E1A20" />}
          </g>
          {/* Nose */}
          <path d="M-2,6 L3,25 L-5,27" fill="none" stroke="#B07958" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
          {/* Quiet Neutral Mouth */}
          <path d="M-12,45 Q0,44 12,45" fill="none" stroke="#6E403B" strokeWidth="3.2" strokeLinecap="round" />
        </g>

        {/* Left & Right Forearms Holding Smartphone Naturally */}
        <g transform="translate(-94, 118) rotate(-28)">
          <rect x="-18" y="0" width="36" height="128" rx="18" fill="#8C5863" />
          <g transform="translate(0, 120) rotate(-42)">
            <rect x="-16" y="0" width="32" height="118" rx="16" fill="#C98F6B" />
          </g>
        </g>
        <g transform="translate(94, 118) rotate(28)">
          <rect x="-18" y="0" width="36" height="128" rx="18" fill="#8C5863" />
          <g transform="translate(0, 120) rotate(42)">
            <rect x="-16" y="0" width="32" height="118" rx="16" fill="#C98F6B" />
          </g>
        </g>

        {/* Detailed Smartphone with Scrolling Feed Glow */}
        <g transform="translate(0, 212)">
          <rect x="-58" y="-92" width="116" height="184" rx="20" fill="#182133" stroke="#93C5FD" strokeWidth="4" />
          <g clipPath="url(#phoneScreenClip)">
            <rect x="-50" y="-82" width="100" height="164" fill="#1F2F4C" />
            <g transform={`translate(0, ${feedShift.toFixed(1)})`}>
              {[0, 1, 2, 3, 4].map((row) => (
                <g key={row} transform={`translate(-38, ${row * 56 - 20})`}>
                  <rect width="76" height="10" rx="4" fill="#BFDBFE" opacity="0.52" />
                  <rect y="16" width="54" height="8" rx="4" fill="#93C5FD" opacity="0.32" />
                  <rect y="30" width="76" height="16" rx="5" fill="#60A5FA" opacity="0.18" />
                </g>
              ))}
            </g>
          </g>
          {/* Left Gripping Fingers */}
          <ellipse cx="-58" cy="14" rx="12" ry="18" fill="#D59D77" />
          <ellipse cx="-58" cy="40" rx="11" ry="15" fill="#C98F6B" />
          {/* Right Hand + Scrolling Thumb */}
          <ellipse cx="58" cy="26" rx="13" ry="20" fill="#D59D77" />
          <ellipse
            cx="32"
            cy={18 + thumbScroll}
            rx="16"
            ry="11"
            fill="#DDA682"
            transform={`rotate(-28 32 ${(18 + thumbScroll).toFixed(1)})`}
          />
        </g>
      </g>
    </svg>
  );
}

/**
 * Scene 6 (43.20s - 48.20s): Emotional Close-up & Unhidden Tear
 * Word-synced: "आँसू" @ 45.59s (local 2.39s) -> tear forms gently right at 2.1s and traces down cheek!
 */
export function EmotionalCloseupSceneSvg({ localSec }: { localSec: number }) {
  const breath = Math.sin(localSec * 1.4) * 2.2;
  const eyeOpen = useBlink(localSec, 4.4, 1.2);
  const tearForm = interpolate(localSec, [2.05, 2.5], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.cubic),
  });
  const tearSlide = interpolate(localSec, [2.4, 4.85], [0, 86], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.inOut(Easing.sin),
  });

  return (
    <svg viewBox="0 0 1080 1152" width="100%" height="100%" preserveAspectRatio="xMidYMid slice" style={{ display: 'block', background: '#111018' }}>
      <defs>
        <linearGradient id="emoBg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#1B1622" />
          <stop offset="55%" stopColor="#14131E" />
          <stop offset="100%" stopColor="#1F1921" />
        </linearGradient>
        <radialGradient id="emoKeyLight" cx="35%" cy="40%" r="52%">
          <stop offset="0%" stopColor="#F3BE92" stopOpacity="0.22" />
          <stop offset="100%" stopColor="#14131E" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="emoBlueRim" cx="78%" cy="38%" r="44%">
          <stop offset="0%" stopColor="#93C5FD" stopOpacity="0.16" />
          <stop offset="100%" stopColor="#14131E" stopOpacity="0" />
        </radialGradient>
      </defs>

      <rect width="1080" height="1152" fill="url(#emoBg)" />
      <rect width="1080" height="1152" fill="url(#emoKeyLight)" />
      <rect width="1080" height="1152" fill="url(#emoBlueRim)" />

      {/* Proper Cinematic Head & Shoulders Close-Up */}
      <g transform={`translate(540, ${(640 - breath).toFixed(2)})`}>
        {/* Shoulders & Dusty-Rose Collar */}
        <path d="M-310,520 C-290,260 -190,150 0,150 C190,150 290,260 310,520 Z" fill="#9A626D" />
        <path d="M-88,158 Q0,230 88,158" fill="none" stroke="#683B44" strokeWidth="14" strokeLinecap="round" />

        {/* Neck */}
        <rect x="-56" y="42" width="112" height="132" rx="42" fill="#C98F6B" />
        <path d="M-52,98 Q0,136 52,98" fill="#A9704F" opacity="0.35" />

        {/* Ears */}
        <ellipse cx="-146" cy="-58" rx="28" ry="44" fill="#C98F6B" />
        <ellipse cx="146" cy="-58" rx="28" ry="44" fill="#C18663" />

        {/* Hair Back */}
        <ellipse cx="0" cy="-120" rx="164" ry="156" fill="#1A161E" />

        {/* Face */}
        <path
          d="M-138,-108 C-138,44 -82,118 0,118 C82,118 138,44 138,-108 C138,-212 80,-252 0,-252 C-80,-252 -138,-212 -138,-108 Z"
          fill="#DDA682"
        />

        {/* Subtle Cheek Warmth / Rim Shadow */}
        <path
          d="M84,-196 C126,-156 138,-80 132,-12 C122,56 76,108 16,116 C64,96 102,42 108,-36 C114,-108 102,-160 84,-196 Z"
          fill="#93C5FD"
          opacity="0.12"
        />

        {/* Beard & Mustache */}
        <path
          d="M-118,-18 C-108,76 -54,118 0,118 C54,118 108,76 118,-18 L92,0 C78,62 42,84 0,84 C-42,84 -78,62 -92,0 Z"
          fill="#272127"
          opacity="0.72"
        />
        <path
          d="M-58,18 Q0,-6 58,18 Q28,32 0,22 Q-28,32 -58,18 Z"
          fill="#221D23"
        />

        {/* Hair Top */}
        <path
          d="M-156,-120 C-162,-254 -62,-298 38,-288 C122,-278 166,-198 156,-106 C126,-162 58,-180 -6,-170 C-78,-160 -126,-152 -156,-120 Z"
          fill="#1B171F"
        />

        {/* Soft Expressive Eyebrows */}
        <path d="M-88,-88 Q-54,-114 -24,-94" fill="none" stroke="#221D22" strokeWidth="11" strokeLinecap="round" />
        <path d="M24,-94 Q54,-114 88,-88" fill="none" stroke="#221D22" strokeWidth="11" strokeLinecap="round" />

        {/* Expressive Glistening Eyes */}
        <g transform="translate(-54, -52)">
          <ellipse cx="0" cy="0" rx="22" ry={Math.max(2, 18 * eyeOpen)} fill="#FFFFFF" />
          {eyeOpen > 0.3 && (
            <>
              <circle cx="0" cy="1" r="11.5" fill="#1E1A20" />
              <circle cx="-4" cy="-3" r="3.6" fill="#FFFFFF" opacity="0.92" />
            </>
          )}
        </g>
        <g transform="translate(54, -52)">
          <ellipse cx="0" cy="0" rx="22" ry={Math.max(2, 18 * eyeOpen)} fill="#FFFFFF" />
          {eyeOpen > 0.3 && (
            <>
              <circle cx="0" cy="1" r="11.5" fill="#1E1A20" />
              <circle cx="-4" cy="-3" r="3.6" fill="#FFFFFF" opacity="0.92" />
            </>
          )}
        </g>

        {/* Natural Nose */}
        <path
          d="M-6,-42 L8,4 L-12,10"
          fill="none"
          stroke="#B27A58"
          strokeWidth="6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Vulnerable Soft Mouth */}
        <path d="M-28,48 Q0,40 28,48" fill="none" stroke="#6E403B" strokeWidth="6" strokeLinecap="round" />

        {/* Animated Glistening Tear Trail + Drop (Synced to "आँसू" @ 45.59s) */}
        {tearForm > 0.01 && (
          <g>
            {/* Subtle wet sheen line along cheek */}
            <path
              d={`M64,-34 Q68,${(-34 + tearSlide * 0.5).toFixed(1)} 64,${(-34 + tearSlide).toFixed(1)}`}
              fill="none"
              stroke="#DCEEFF"
              strokeWidth="4"
              strokeLinecap="round"
              opacity={tearForm * 0.42}
            />
            {/* Tear drop */}
            <g transform={`translate(64, ${(-32 + tearSlide).toFixed(1)}) scale(${tearForm.toFixed(3)})`}>
              <path
                d="M0,-14 C-8,-2 -10,6 0,14 C10,6 8,-2 0,-14 Z"
                fill="#D4ECFF"
                opacity="0.9"
              />
              <circle cx="-2.5" cy="4" r="2.6" fill="#FFFFFF" opacity="0.95" />
            </g>
          </g>
        )}
      </g>
    </svg>
  );
}
