import type { VideoDefinition } from '../../types/video';
import {
  INSTAGRAM_PASSWORD_DURATION_SECONDS,
  instagramPasswordConfig,
} from './config';
import { FullInstagramPasswordScene } from './scenes/FullInstagramPasswordScene';
import { OpeningHookScene } from './scenes/OpeningHookScene';

export const instagramPasswordVideo: VideoDefinition = {
  ...instagramPasswordConfig,
  scenes: [
    {
      id: 'ig-full-reel',
      title: 'Full Reel (75.9s)',
      subtitle: 'All 8 beats synced to 4K footage + audio',
      duration: INSTAGRAM_PASSWORD_DURATION_SECONDS,
      component: FullInstagramPasswordScene,
    },
    {
      id: 'ig-opening-phase3',
      title: '1. Hook + Signup → Server (11.1s Test)',
      subtitle: '4K footage + floating upper-wall animation',
      duration: 11.14,
      component: OpeningHookScene,
    },
  ],
};
