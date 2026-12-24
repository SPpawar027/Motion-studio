import type { VideoDefinition } from '../../types/video';
import {
  AKELE_KHANA_DURATION_SECONDS,
  akeleKhanaConfig,
} from './config';
import { AkeleKhanaScene } from './scenes/AkeleKhanaScene';
import { FullStoryScene } from './scenes/FullStoryScene';
import { OpeningRestaurantScene } from './scenes/OpeningRestaurantScene';

export const akeleKhanaVideo: VideoDefinition = {
  ...akeleKhanaConfig,
  scenes: [
    {
      id: 'akele-khana-full-animated',
      title: 'Full Animated Story (61.9s)',
      subtitle: 'Dynamic split-screen · 7 animated beats + speaker',
      duration: AKELE_KHANA_DURATION_SECONDS,
      component: FullStoryScene,
    },
    {
      id: 'opening-restaurant-test',
      title: '1. Restaurant (0–12.2s Test)',
      subtitle: 'Opening dynamic hybrid restaurant scene',
      duration: 12.2,
      component: OpeningRestaurantScene,
    },
    {
      id: 'akele-khana-main',
      title: 'Original Speaker Footage (61.9s)',
      subtitle: 'Unedited speaker footage + color grade',
      duration: AKELE_KHANA_DURATION_SECONDS,
      component: AkeleKhanaScene,
    },
  ],
};
