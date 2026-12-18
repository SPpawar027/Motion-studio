import type { VideoDefinition } from '../types/video';
import { passwordSecurityVideo } from './001-password-security';

export const VIDEO_REGISTRY: VideoDefinition[] = [passwordSecurityVideo];

export function getVideoById(id: string): VideoDefinition {
  return (
    VIDEO_REGISTRY.find((video) => video.id === id) ?? VIDEO_REGISTRY[0]
  );
}
