import type { VideoDefinition } from '../../types/video';
import { storytellingAssetsConfig } from './config';
import {
  BalconyDuskScene,
  ComingHomeScene,
  EmptyChairScene,
  PeacefulMealScene,
  PhoneGlowScene,
  SinglePlateScene,
} from './scenes/IllustratedBrollScenes';
import {
  CreatorLowerThirdOverlay,
  OpeningTitleOverlay,
} from './scenes/OverlayScenes';

export const storytellingAssetsVideo: VideoDefinition = {
  ...storytellingAssetsConfig,
  title: 'Akele Khana — B-Roll Pack',
  description:
    'Character-driven 2D illustrated animated short-film B-roll clips for Akele Khana, ready to export individually as 1080×1920 @ 30 FPS MP4 and layer in CapCut.',
  tags: ['Animated B-Roll', 'Short Film', 'CapCut'],
  projectType: 'storytelling',
  scenes: [
    {
      id: 'broll-coming-home',
      title: '1. Coming Home Alone',
      subtitle: 'Wide establishing shot · doorway & table for one (5.0s)',
      duration: 5.0,
      component: ComingHomeScene,
    },
    {
      id: 'broll-single-plate',
      title: '2. Serving a Single Plate',
      subtitle: 'Medium shot · steel dabba, dal-roti, steaming meal (5.5s)',
      duration: 5.5,
      component: SinglePlateScene,
    },
    {
      id: 'broll-empty-chair',
      title: '3. The Empty Chair',
      subtitle: 'Over-the-shoulder · moonlit empty chair across table (6.0s)',
      duration: 6.0,
      component: EmptyChairScene,
    },
    {
      id: 'broll-phone-glow',
      title: '4. Quiet Pause & Phone Glow',
      subtitle: 'Close-up · soft blue screen glow in silent kitchen (5.0s)',
      duration: 5.0,
      component: PhoneGlowScene,
    },
    {
      id: 'broll-balcony-dusk',
      title: '5. Balcony at Dusk (Chai)',
      subtitle: 'Contrast shot · evening city lights & quiet strength (5.5s)',
      duration: 5.5,
      component: BalconyDuskScene,
    },
    {
      id: 'broll-peaceful-meal',
      title: '6. Eating Peacefully (Outro)',
      subtitle: 'Warm golden acceptance & gentle closing fade (5.0s)',
      duration: 5.0,
      component: PeacefulMealScene,
    },
    {
      id: 'overlay-opening-title',
      title: 'Overlay · Opening Title',
      subtitle: 'Transparent/green-screen title card for CapCut (4.0s)',
      duration: 4.0,
      component: OpeningTitleOverlay,
    },
    {
      id: 'overlay-lower-third',
      title: 'Overlay · Creator Lower-Third',
      subtitle: 'Minimal @_aksnama_ handle badge (3.5s)',
      duration: 3.5,
      component: CreatorLowerThirdOverlay,
    },
  ],
};
