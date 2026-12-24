import type { VideoDefinition } from '../types/video';
import { passwordSecurityVideo } from './001-password-security';
import { akeleKhanaVideo } from './002-akele-khana';
import { storytellingAssetsVideo } from './003-storytelling-assets';
import { instagramPasswordVideo } from './004-instagram-password';
import { authenticationVideo } from './005-authentication';
import { rapidoOtpVideo } from './006-rapido-otp';
import { rapidoOtpHighContrastVideo } from './008-rapido-otp-hc';

export const VIDEO_REGISTRY: VideoDefinition[] = [
  passwordSecurityVideo,
  akeleKhanaVideo,
  storytellingAssetsVideo,
  instagramPasswordVideo,
  authenticationVideo,
  rapidoOtpVideo,
  rapidoOtpHighContrastVideo,
];

export function getVideoById(id: string): VideoDefinition {
  return (
    VIDEO_REGISTRY.find((video) => video.id === id) ?? VIDEO_REGISTRY[0]
  );
}
