import type { VideoOptionDefinition, VideoPresetSfxEvent } from '../../types/video';

export const RAPIDO_OTP_HC_VIDEO_SRC = '/videos/008-rapido-otp-hc/original.mp4';
export const RAPIDO_OTP_HC_DURATION_SECONDS = 52.47;

export const rapidoOtpHighContrastConfig = {
  id: '008-rapido-otp-hc',
  number: '008',
  title: 'Rapido OTP — High Contrast (1224(2).mp4)',
  description:
    'High-contrast footage version of Reel 33 (1224(2).mp4) keeping the original 006 project untouched. Same beat-synced characters, full-screen cutaways, captions, Instagram Follow/Like CTA, and SFX.',
  tags: ['Rapido', 'OTP', 'High Contrast', 'Reel 33'],
  projectType: 'storytelling' as const,
  hasEmbeddedAudio: true,
  presetRevision: 1,
  options: [
    {
      id: 'showCaptions',
      label: 'Show Synced Captions',
      description: 'Clean 3–6 word captions synced to voiceover.',
      type: 'toggle',
      defaultValue: true,
    },
    {
      id: 'showLabels',
      label: 'Show Technical Badges',
      description: 'Show status pills above the upper-wall animation.',
      type: 'toggle',
      defaultValue: true,
    },
  ] satisfies VideoOptionDefinition[],
  presetSfx: [
    { id: 'rf-hc-otp-pop', sfxId: 'notification', sceneId: 'rapido-hc-full-reel', offsetInScene: 1.85, volume: 0.3 },
    { id: 'rf-hc-cap-in', sfxId: 'pop', sceneId: 'rapido-hc-full-reel', offsetInScene: 3.9, volume: 0.24 },
    { id: 'rf-hc-shock', sfxId: 'error', sceneId: 'rapido-hc-full-reel', offsetInScene: 6.9, volume: 0.24 },
    { id: 'rf-hc-math-whoosh', sfxId: 'whoosh', sceneId: 'rapido-hc-full-reel', offsetInScene: 9.0, volume: 0.24 },
    { id: 'rf-hc-math-pop', sfxId: 'pop', sceneId: 'rapido-hc-full-reel', offsetInScene: 13.8, volume: 0.22 },
    { id: 'rf-hc-server-in', sfxId: 'data-transfer', sceneId: 'rapido-hc-full-reel', offsetInScene: 16.4, volume: 0.24 },
    { id: 'rf-hc-uid-pop', sfxId: 'pop', sceneId: 'rapido-hc-full-reel', offsetInScene: 21.5, volume: 0.24 },
    { id: 'rf-hc-cap-type', sfxId: 'keyboard-typing', sceneId: 'rapido-hc-full-reel', offsetInScene: 24.0, duration: 1.4, volume: 0.22 },
    { id: 'rf-hc-handshake', sfxId: 'reveal', sceneId: 'rapido-hc-full-reel', offsetInScene: 27.2, volume: 0.22 },
    { id: 'rf-hc-bike-in', sfxId: 'whoosh', sceneId: 'rapido-hc-full-reel', offsetInScene: 30.5, volume: 0.26 },
    { id: 'rf-hc-ride-ok', sfxId: 'success', sceneId: 'rapido-hc-full-reel', offsetInScene: 32.1, volume: 0.28 },
    { id: 'rf-hc-lock', sfxId: 'lock', sceneId: 'rapido-hc-full-reel', offsetInScene: 34.4, volume: 0.24 },
    { id: 'rf-hc-bank-pop', sfxId: 'reveal', sceneId: 'rapido-hc-full-reel', offsetInScene: 40.3, volume: 0.24 },
    { id: 'rf-hc-cta-pop', sfxId: 'pop', sceneId: 'rapido-hc-full-reel', offsetInScene: 44.9, volume: 0.24 },
  ] satisfies VideoPresetSfxEvent[],
};
