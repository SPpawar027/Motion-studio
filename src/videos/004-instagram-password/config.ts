import type {
  VideoOptionDefinition,
  VideoPresetSfxEvent,
} from '../../types/video';

export const INSTAGRAM_PASSWORD_VIDEO_SRC =
  '/videos/004-instagram-password/original.mp4';
export const INSTAGRAM_PASSWORD_DURATION_SECONDS = 75.93;

export const instagramPasswordConfig = {
  id: '004-instagram-password',
  number: '004',
  title: 'Instagram Password (1220.mp4)',
  description:
    'Character-driven technical reel combining 4K recorded footage with kinetic typography, illustrated hashing machine, HTTPS flow, and short-phrase captions.',
  tags: ['Instagram', 'Security', 'Real Video'],
  projectType: 'storytelling' as const,
  hasEmbeddedAudio: true,
  presetRevision: 2,
  options: [
    {
      id: 'showCaptions',
      label: 'Show Short-Phrase Captions',
      description: 'Clean 3–6 word captions with keyword highlights (no heavy box).',
      type: 'toggle',
      defaultValue: true,
    },
  ] satisfies VideoOptionDefinition[],
  presetSfx: [
    { id: 'ig-pop-hook', sfxId: 'pop', sceneId: 'ig-full-reel', offsetInScene: 0.15, volume: 0.25 },
    { id: 'ig-type-signup', sfxId: 'keyboard-typing', sceneId: 'ig-full-reel', offsetInScene: 3.1, duration: 2.2, volume: 0.22 },
    { id: 'ig-click-signup', sfxId: 'mouse-click', sceneId: 'ig-full-reel', offsetInScene: 6.85, volume: 0.28 },
    { id: 'ig-whoosh-https', sfxId: 'whoosh', sceneId: 'ig-full-reel', offsetInScene: 7.45, volume: 0.22 },
    { id: 'ig-reveal-depends', sfxId: 'reveal', sceneId: 'ig-full-reel', offsetInScene: 16.5, volume: 0.2 },
    { id: 'ig-warn-db', sfxId: 'error', sceneId: 'ig-full-reel', offsetInScene: 21.8, volume: 0.2 },
    { id: 'ig-hash-run', sfxId: 'hashing-process', sceneId: 'ig-full-reel', offsetInScene: 30.0, duration: 3.4, volume: 0.22 },
    { id: 'ig-lock-db', sfxId: 'lock', sceneId: 'ig-full-reel', offsetInScene: 36.2, volume: 0.25 },
    { id: 'ig-match-ok', sfxId: 'success', sceneId: 'ig-full-reel', offsetInScene: 54.4, volume: 0.28 },
    { id: 'ig-pop-reset', sfxId: 'pop', sceneId: 'ig-full-reel', offsetInScene: 60.2, volume: 0.22 },
    { id: 'ig-pop-outro', sfxId: 'pop', sceneId: 'ig-full-reel', offsetInScene: 71.4, volume: 0.2 },
  ] satisfies VideoPresetSfxEvent[],
};
