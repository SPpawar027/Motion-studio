import { useEffect, useState } from 'react';

export type ViewportTier =
  | 'xs' // 320-374px (small mobile)
  | 'sm' // 375-639px (mobile)
  | 'md' // 640-767px (large mobile)
  | 'tablet' // 768-1023px (tablet portrait / landscape)
  | 'laptop' // 1024-1279px (laptop)
  | 'desktop' // 1280-1535px (desktop)
  | 'ultrawide'; // >= 1536px (large desktop & ultrawide)

export interface ViewportMetrics {
  width: number;
  height: number;
  tier: ViewportTier;
  isMobile: boolean; // < 768px
  isSmallMobile: boolean; // < 375px
  isTablet: boolean; // 768-1023px
  isTabletPortrait: boolean;
  isTabletLandscape: boolean;
  isCompactLaptop: boolean; // 1024-1199px
  isDesktop: boolean; // >= 1024px
  isUltrawide: boolean; // >= 1536px
  isTouchOverlayLayout: boolean; // < 1024px uses overlay drawers/sheets
}

function computeTier(width: number): ViewportTier {
  if (width < 375) return 'xs';
  if (width < 640) return 'sm';
  if (width < 768) return 'md';
  if (width < 1024) return 'tablet';
  if (width < 1280) return 'laptop';
  if (width < 1536) return 'desktop';
  return 'ultrawide';
}

function readViewport(): ViewportMetrics {
  const width =
    typeof window !== 'undefined'
      ? Math.round(window.visualViewport?.width ?? window.innerWidth)
      : 1440;
  const height =
    typeof window !== 'undefined'
      ? Math.round(window.visualViewport?.height ?? window.innerHeight)
      : 900;
  const tier = computeTier(width);
  const isMobile = width < 768;
  const isTablet = width >= 768 && width < 1024;
  const isPortrait = height > width;

  return {
    width,
    height,
    tier,
    isMobile,
    isSmallMobile: width < 375,
    isTablet,
    isTabletPortrait: isTablet && isPortrait,
    isTabletLandscape: isTablet && !isPortrait,
    isCompactLaptop: width >= 1024 && width < 1200,
    isDesktop: width >= 1024,
    isUltrawide: width >= 1536,
    isTouchOverlayLayout: width < 1024,
  };
}

/**
 * Tracks browser and visualViewport dimensions across mobile/tablet/desktop
 * transitions and soft keyboard openings without interrupting studio state.
 */
export function useViewport(): ViewportMetrics {
  const [metrics, setMetrics] = useState<ViewportMetrics>(() => readViewport());

  useEffect(() => {
    const update = () => {
      const next = readViewport();
      setMetrics((prev) =>
        prev.width === next.width && prev.height === next.height ? prev : next,
      );
    };

    window.addEventListener('resize', update, { passive: true });
    window.addEventListener('orientationchange', update, { passive: true });
    window.visualViewport?.addEventListener('resize', update);

    return () => {
      window.removeEventListener('resize', update);
      window.removeEventListener('orientationchange', update);
      window.visualViewport?.removeEventListener('resize', update);
    };
  }, []);

  return metrics;
}
