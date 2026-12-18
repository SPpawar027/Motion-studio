import type {
  AspectRatioId,
  AspectRatioSpec,
  BackgroundSettings,
  CanvasTheme,
} from '../types/video';

export const STUDIO_FPS = 60;

export const ASPECT_RATIOS: Record<AspectRatioId, AspectRatioSpec> = {
  '9:16': {
    id: '9:16',
    label: '9:16',
    platform: 'Instagram Reels',
    width: 1080,
    height: 1920,
  },
  '16:9': {
    id: '16:9',
    label: '16:9',
    platform: 'YouTube',
    width: 1920,
    height: 1080,
  },
  '1:1': {
    id: '1:1',
    label: '1:1',
    platform: 'Square',
    width: 1080,
    height: 1080,
  },
};

export const BACKGROUND_PRESETS = [
  { id: 'dark' as const, label: 'Dark Cinematic', swatch: '#090D16' },
  { id: 'white' as const, label: 'Studio White', swatch: '#FFFFFF' },
  { id: 'transparent' as const, label: 'Transparent', swatch: 'checkerboard' },
  { id: 'green' as const, label: 'Green Screen', swatch: '#00FF00' },
  { id: 'custom' as const, label: 'Custom Color', swatch: '#1E1B4B' },
];

function parseHexColor(hex: string): [number, number, number] | null {
  const cleaned = hex.trim().replace('#', '');
  if (!/^[0-9a-fA-F]{6}$/.test(cleaned)) return null;
  const r = parseInt(cleaned.slice(0, 2), 16);
  const g = parseInt(cleaned.slice(2, 4), 16);
  const b = parseInt(cleaned.slice(4, 6), 16);
  return [r, g, b];
}

function isColorLight(hex: string): boolean {
  const rgb = parseHexColor(hex);
  if (!rgb) return false;
  const [r, g, b] = rgb.map((v) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  });
  const luminance = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  return luminance > 0.45;
}

export function resolveCanvasTheme(
  background: BackgroundSettings,
): CanvasTheme {
  if (background.mode === 'transparent') {
    // True alpha transparency: no canvas background fill or grid.
    // Foreground cards preserve shadows & crisp edges for overlaying on footage.
    return {
      mode: 'transparent',
      isGreenScreen: false,
      isTransparent: true,
      isLightBackground: false,
      backgroundColor: 'transparent',
      surfaceColor: 'rgba(15, 23, 42, 0.96)',
      surfaceElevatedColor: 'rgba(30, 41, 59, 0.98)',
      surfaceBorderColor: 'rgba(148, 163, 184, 0.35)',
      textPrimary: '#F8FAFC',
      textSecondary: '#E2E8F0',
      textMuted: '#94A3B8',
      textShadow: '0 3px 16px rgba(2, 6, 23, 0.78)',
      accentPrimary: '#60A5FA',
      accentSecondary: '#A78BFA',
      accentBg: '#172554',
      accentBorder: '#3B82F6',
      dangerColor: '#F87171',
      dangerBg: '#3B0D12',
      dangerBorder: '#EF4444',
      successColor: '#60A5FA',
      successBg: '#172554',
      successBorder: '#3B82F6',
      warningColor: '#FBBF24',
      warningBg: '#3B2305',
      gridColor: 'transparent',
      shadow: '0 22px 54px rgba(2, 6, 23, 0.55)',
    };
  }

  if (background.mode === 'green') {
    // Pure #00FF00 Chroma Key safe palette:
    // - Fully opaque surfaces & pure white (#FFFFFF) primary text
    // - Zero green foreground hues, zero shadows/blurs, zero textures
    return {
      mode: 'green',
      isGreenScreen: true,
      isTransparent: false,
      isLightBackground: false,
      backgroundColor: '#00FF00',
      surfaceColor: '#0B1120',
      surfaceElevatedColor: '#162033',
      surfaceBorderColor: '#334155',
      textPrimary: '#FFFFFF',
      textSecondary: '#FFFFFF',
      textMuted: '#CBD5E1',
      textShadow: 'none',
      accentPrimary: '#3B82F6',
      accentSecondary: '#8B5CF6',
      accentBg: '#172554',
      accentBorder: '#3B82F6',
      dangerColor: '#F87171',
      dangerBg: '#450A0A',
      dangerBorder: '#EF4444',
      successColor: '#60A5FA',
      successBg: '#172554',
      successBorder: '#3B82F6',
      warningColor: '#FBBF24',
      warningBg: '#451A03',
      gridColor: 'transparent',
      shadow: 'none',
    };
  }

  if (background.mode === 'white') {
    return {
      mode: 'white',
      isGreenScreen: false,
      isTransparent: false,
      isLightBackground: true,
      backgroundColor: '#FFFFFF',
      surfaceColor: '#F8FAFC',
      surfaceElevatedColor: '#FFFFFF',
      surfaceBorderColor: '#CBD5E1',
      textPrimary: '#0F172A',
      textSecondary: '#334155',
      textMuted: '#64748B',
      textShadow: 'none',
      accentPrimary: '#2563EB',
      accentSecondary: '#7C3AED',
      accentBg: '#EFF6FF',
      accentBorder: '#93C5FD',
      dangerColor: '#DC2626',
      dangerBg: '#FEF2F2',
      dangerBorder: '#FCA5A5',
      successColor: '#2563EB',
      successBg: '#EFF6FF',
      successBorder: '#93C5FD',
      warningColor: '#D97706',
      warningBg: '#FFFBEB',
      gridColor: 'rgba(15, 23, 42, 0.06)',
      shadow: '0 24px 60px rgba(15, 23, 42, 0.09)',
    };
  }

  if (background.mode === 'custom') {
    const validHex = parseHexColor(background.customColor)
      ? background.customColor
      : '#1E1B4B';
    const light = isColorLight(validHex);

    if (light) {
      return {
        mode: 'custom',
        isGreenScreen: false,
        isTransparent: false,
        isLightBackground: true,
        backgroundColor: validHex,
        surfaceColor: '#FFFFFF',
        surfaceElevatedColor: '#F8FAFC',
        surfaceBorderColor: '#CBD5E1',
        textPrimary: '#0F172A',
        textSecondary: '#334155',
        textMuted: '#64748B',
        textShadow: 'none',
        accentPrimary: '#2563EB',
        accentSecondary: '#7C3AED',
        accentBg: '#EFF6FF',
        accentBorder: '#93C5FD',
        dangerColor: '#DC2626',
        dangerBg: '#FEF2F2',
        dangerBorder: '#FCA5A5',
        successColor: '#2563EB',
        successBg: '#EFF6FF',
        successBorder: '#93C5FD',
        warningColor: '#D97706',
        warningBg: '#FFFBEB',
        gridColor: 'rgba(15, 23, 42, 0.06)',
        shadow: '0 20px 50px rgba(15, 23, 42, 0.12)',
      };
    }

    return {
      mode: 'custom',
      isGreenScreen: false,
      isTransparent: false,
      isLightBackground: false,
      backgroundColor: validHex,
      surfaceColor: '#111827',
      surfaceElevatedColor: '#1F2937',
      surfaceBorderColor: '#374151',
      textPrimary: '#F8FAFC',
      textSecondary: '#CBD5E1',
      textMuted: '#94A3B8',
      textShadow: 'none',
      accentPrimary: '#60A5FA',
      accentSecondary: '#A78BFA',
      accentBg: '#172554',
      accentBorder: '#3B82F6',
      dangerColor: '#F87171',
      dangerBg: '#450A0A',
      dangerBorder: '#EF4444',
      successColor: '#60A5FA',
      successBg: '#172554',
      successBorder: '#3B82F6',
      warningColor: '#FBBF24',
      warningBg: '#451A03',
      gridColor: 'rgba(248, 250, 252, 0.06)',
      shadow: '0 24px 64px rgba(0, 0, 0, 0.45)',
    };
  }

  // Default: Dark cinematic
  return {
    mode: 'dark',
    isGreenScreen: false,
    isTransparent: false,
    isLightBackground: false,
    backgroundColor: '#090D16',
    surfaceColor: '#111827',
    surfaceElevatedColor: '#1E293B',
    surfaceBorderColor: '#2D3A4F',
    textPrimary: '#F8FAFC',
    textSecondary: '#CBD5E1',
    textMuted: '#8B9BB4',
    textShadow: 'none',
    accentPrimary: '#60A5FA',
    accentSecondary: '#A78BFA',
    accentBg: '#172554',
    accentBorder: '#3B82F6',
    dangerColor: '#F87171',
    dangerBg: '#3B0D12',
    dangerBorder: '#EF4444',
    successColor: '#60A5FA',
    successBg: '#172554',
    successBorder: '#3B82F6',
    warningColor: '#FBBF24',
    warningBg: '#3B2305',
    gridColor: 'rgba(148, 163, 184, 0.06)',
    shadow: '0 28px 70px rgba(0, 0, 0, 0.55)',
  };
}
