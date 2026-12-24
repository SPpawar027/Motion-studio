import type { VideoDefinition } from '../../types/video';
import { RAPIDO_OTP_DURATION_SECONDS, rapidoOtpConfig } from './config';
import { FullRapidoOtpScene } from './scenes/FullRapidoOtpScene';
import {
  RapidoScene1SameOtpHook,
  RapidoScene2ServerRequest,
  RapidoScene3DbVerify,
  RapidoScene4RiderArrives,
  RapidoScene5CastShowcase,
} from './scenes/RapidoCharacterScenes';

export const rapidoOtpVideo: VideoDefinition = {
  ...rapidoOtpConfig,
  scenes: [
    {
      id: 'rapido-full-reel',
      title: 'Full Reel (52.6s)',
      subtitle: '1224.mp4 + moving characters + SQL + captions + SFX',
      duration: RAPIDO_OTP_DURATION_SECONDS,
      component: FullRapidoOtpScene,
    },
    {
      id: 'rapido-1-same-otp-hook',
      title: '1. Same OTP Hook',
      subtitle: 'Standalone: User & Friend get 4821 (5.0s)',
      duration: 5.0,
      component: RapidoScene1SameOtpHook,
    },
    {
      id: 'rapido-2-server-request',
      title: '2. Server Request',
      subtitle: 'Standalone: API packets to server (5.0s)',
      duration: 5.0,
      component: RapidoScene2ServerRequest,
    },
    {
      id: 'rapido-3-db-verify',
      title: '3. DB Verify Query',
      subtitle: 'Standalone: SQL query verification (5.5s)',
      duration: 5.5,
      component: RapidoScene3DbVerify,
    },
    {
      id: 'rapido-4-rider-arrives',
      title: '4. Captain Arrives',
      subtitle: 'Standalone: Scooter arrives & verifies (5.5s)',
      duration: 5.5,
      component: RapidoScene4RiderArrives,
    },
    {
      id: 'rapido-5-cast-showcase',
      title: '5. Animated Cast',
      subtitle: 'Standalone: All 3 characters together (4.5s)',
      duration: 4.5,
      component: RapidoScene5CastShowcase,
    },
  ],
};
