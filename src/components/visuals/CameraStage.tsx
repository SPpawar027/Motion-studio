import type { ReactNode } from 'react';

export interface CameraStageProps {
  zoom?: number;
  panX?: number;
  panY?: number;
  rotateDeg?: number;
  origin?: string;
  children: ReactNode;
}

/**
 * Deterministic Remotion camera transform container for smooth push-ins,
 * pans, and micro-shake beats across scenes without touching canvas fills.
 */
export function CameraStage({
  zoom = 1,
  panX = 0,
  panY = 0,
  rotateDeg = 0,
  origin = '50% 50%',
  children,
}: CameraStageProps) {
  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        transform: `translate3d(${panX}px, ${panY}px, 0) scale(${zoom}) rotate(${rotateDeg}deg)`,
        transformOrigin: origin,
        willChange: 'transform',
      }}
    >
      {children}
    </div>
  );
}
