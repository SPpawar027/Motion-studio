import type { VideoOptionDefinition, VideoPresetSfxEvent } from '../../types/video';

export const RAPIDO_OTP_VIDEO_SRC = '/videos/006-rapido-otp/original.mp4';
export const RAPIDO_OTP_DURATION_SECONDS = 52.6;

export const rapidoOtpConfig = {
  id: '006-rapido-otp',
  number: '006',
  title: 'Rapido OTP (1224.mp4)',
  description:
    'Complete Reel 33 combining real footage (1224.mp4) with beat-synced moving characters, 10,000 OTP counter, server request packets, SQL DB verification, arriving scooter, synced captions, and SFX.',
  tags: ['Rapido', 'OTP', 'Real Video', 'Reel 33'],
  projectType: 'storytelling' as const,
  hasEmbeddedAudio: true,
  presetRevision: 4,
  options: [
    {
      id: 'showCaptions',
      label: 'Show Synced Captions',
      description: 'Clean 3–6 word captions synced to 1224.mp4 voiceover.',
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
    // Exact voiceover-synced SFX
    { id: 'rf-otp-pop', sfxId: 'notification', sceneId: 'rapido-full-reel', offsetInScene: 1.85, volume: 0.3 },
    { id: 'rf-cap-in', sfxId: 'pop', sceneId: 'rapido-full-reel', offsetInScene: 3.9, volume: 0.24 },
    { id: 'rf-shock', sfxId: 'error', sceneId: 'rapido-full-reel', offsetInScene: 6.9, volume: 0.24 },
    { id: 'rf-math-whoosh', sfxId: 'whoosh', sceneId: 'rapido-full-reel', offsetInScene: 9.0, volume: 0.24 },
    { id: 'rf-math-pop', sfxId: 'pop', sceneId: 'rapido-full-reel', offsetInScene: 13.8, volume: 0.22 },
    { id: 'rf-server-in', sfxId: 'data-transfer', sceneId: 'rapido-full-reel', offsetInScene: 16.4, volume: 0.24 },
    { id: 'rf-uid-pop', sfxId: 'pop', sceneId: 'rapido-full-reel', offsetInScene: 21.5, volume: 0.24 },
    { id: 'rf-cap-type', sfxId: 'keyboard-typing', sceneId: 'rapido-full-reel', offsetInScene: 24.0, duration: 1.4, volume: 0.22 },
    { id: 'rf-handshake', sfxId: 'reveal', sceneId: 'rapido-full-reel', offsetInScene: 27.2, volume: 0.22 },
    { id: 'rf-bike-in', sfxId: 'whoosh', sceneId: 'rapido-full-reel', offsetInScene: 30.5, volume: 0.26 },
    { id: 'rf-ride-ok', sfxId: 'success', sceneId: 'rapido-full-reel', offsetInScene: 32.1, volume: 0.28 },
    { id: 'rf-lock', sfxId: 'lock', sceneId: 'rapido-full-reel', offsetInScene: 34.4, volume: 0.24 },
    { id: 'rf-bank-pop', sfxId: 'reveal', sceneId: 'rapido-full-reel', offsetInScene: 40.3, volume: 0.24 },
    { id: 'rf-cta-pop', sfxId: 'pop', sceneId: 'rapido-full-reel', offsetInScene: 44.9, volume: 0.24 },

    // Standalone showcase scenes
    { id: 'r1-enter-a', sfxId: 'pop', sceneId: 'rapido-1-same-otp-hook', offsetInScene: 0.15, volume: 0.45 },
    { id: 'r1-otp-notif', sfxId: 'notification', sceneId: 'rapido-1-same-otp-hook', offsetInScene: 1.4, volume: 0.65 },
    { id: 'r2-transfer-a', sfxId: 'data-transfer', sceneId: 'rapido-2-server-request', offsetInScene: 0.9, volume: 0.55 },
    { id: 'r3-match', sfxId: 'success', sceneId: 'rapido-3-db-verify', offsetInScene: 2.5, volume: 0.65 },
    { id: 'r4-bike-whoosh', sfxId: 'whoosh', sceneId: 'rapido-4-rider-arrives', offsetInScene: 0.2, volume: 0.6 },
    { id: 'r4-success', sfxId: 'success', sceneId: 'rapido-4-rider-arrives', offsetInScene: 3.3, volume: 0.7 },
  ] satisfies VideoPresetSfxEvent[],
};
