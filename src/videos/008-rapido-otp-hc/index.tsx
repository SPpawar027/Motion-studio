import type { VideoDefinition } from '../../types/video';
import {
  RAPIDO_OTP_HC_DURATION_SECONDS,
  rapidoOtpHighContrastConfig,
} from './config';
import { FullRapidoOtpHighContrastScene } from './scenes/FullRapidoOtpHighContrastScene';

export const rapidoOtpHighContrastVideo: VideoDefinition = {
  ...rapidoOtpHighContrastConfig,
  scenes: [
    {
      id: 'rapido-hc-full-reel',
      title: 'Full Reel — High Contrast (52.5s)',
      subtitle: '1224(2).mp4 + moving characters + overlays + captions + SFX',
      duration: RAPIDO_OTP_HC_DURATION_SECONDS,
      component: FullRapidoOtpHighContrastScene,
    },
  ],
};
