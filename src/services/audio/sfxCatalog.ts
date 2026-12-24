import type { SoundEffectDefinition } from '../../types/audio';

export const SOUND_EFFECTS_LIBRARY: SoundEffectDefinition[] = [
  {
    id: 'mouse-click',
    name: 'Mouse Click',
    category: 'UI',
    src: '/audio/sound-effects/mouse-click.wav',
    durationSeconds: 0.065,
    description: 'Crisp desktop mouse click transient.',
  },
  {
    id: 'button-tap',
    name: 'Button Tap',
    category: 'UI',
    src: '/audio/sound-effects/button-tap.wav',
    durationSeconds: 0.075,
    description: 'Soft mobile UI button tap.',
  },
  {
    id: 'keyboard-typing',
    name: 'Keyboard Typing',
    category: 'UI',
    src: '/audio/sound-effects/keyboard-typing.wav',
    durationSeconds: 1.2,
    description: 'Soft mechanical typing cadence.',
  },
  {
    id: 'whoosh',
    name: 'Whoosh',
    category: 'Motion',
    src: '/audio/sound-effects/whoosh.wav',
    durationSeconds: 0.42,
    description: 'Smooth air sweep for moving packets.',
  },
  {
    id: 'pop',
    name: 'Pop',
    category: 'UI',
    src: '/audio/sound-effects/pop.wav',
    durationSeconds: 0.11,
    description: 'Clean bubble pop for card entrances.',
  },
  {
    id: 'data-transfer',
    name: 'Data Transfer',
    category: 'Motion',
    src: '/audio/sound-effects/data-transfer.wav',
    durationSeconds: 0.38,
    description: 'Digital pulse shimmer for encrypted payloads.',
  },
  {
    id: 'notification',
    name: 'Notification',
    category: 'Status',
    src: '/audio/sound-effects/notification.wav',
    durationSeconds: 0.34,
    description: 'Two-note glass alert chime.',
  },
  {
    id: 'success',
    name: 'Success',
    category: 'Status',
    src: '/audio/sound-effects/success.wav',
    durationSeconds: 0.48,
    description: 'Warm major-triad verification chime.',
  },
  {
    id: 'error',
    name: 'Error',
    category: 'Status',
    src: '/audio/sound-effects/error.wav',
    durationSeconds: 0.36,
    description: 'Muted double alert for failures or warnings.',
  },
  {
    id: 'transition',
    name: 'Transition',
    category: 'Motion',
    src: '/audio/sound-effects/transition.wav',
    durationSeconds: 0.46,
    description: 'Soft swell between scenes.',
  },
  {
    id: 'lock',
    name: 'Lock',
    category: 'Security',
    src: '/audio/sound-effects/lock.wav',
    durationSeconds: 0.18,
    description: 'Crisp security latch lock.',
  },
  {
    id: 'unlock',
    name: 'Unlock',
    category: 'Security',
    src: '/audio/sound-effects/unlock.wav',
    durationSeconds: 0.19,
    description: 'Bright security latch unlock.',
  },
  {
    id: 'reveal',
    name: 'Reveal',
    category: 'Motion',
    src: '/audio/sound-effects/reveal.wav',
    durationSeconds: 0.52,
    description: 'Airy harmonic reveal chord.',
  },
  {
    id: 'hashing-process',
    name: 'Hashing Process',
    category: 'Security',
    src: '/audio/sound-effects/hashing-process.wav',
    durationSeconds: 2.2,
    description: 'Subtle digital computation pulse during hashing.',
  },
];

export interface BuiltinMusicTrack {
  id: string;
  name: string;
  mood: string;
  src: string;
  durationSeconds: number;
}

export const BUILTIN_MUSIC_LIBRARY: BuiltinMusicTrack[] = [
  {
    id: 'builtin-tech-pulse',
    name: 'Tech Pulse',
    mood: 'Modern explainer',
    src: '/audio/music/tech-pulse-loop.wav',
    durationSeconds: 12.0,
  },
  {
    id: 'builtin-lofi-focus',
    name: 'Lo-Fi Focus',
    mood: 'Calm & minimal',
    src: '/audio/music/lofi-focus-loop.wav',
    durationSeconds: 12.0,
  },
  {
    id: 'builtin-soft-piano',
    name: 'Soft Piano',
    mood: 'Emotional story',
    src: '/audio/music/soft-piano-loop.wav',
    durationSeconds: 16.0,
  },
  {
    id: 'builtin-ambient-tech',
    name: 'Ambient Tech Loop',
    mood: 'Subtle pad',
    src: '/audio/music/ambient-tech-loop.wav',
    durationSeconds: 8.0,
  },
];

export const BUILTIN_MUSIC_TRACK = BUILTIN_MUSIC_LIBRARY[0];

export function getSfxById(id: string): SoundEffectDefinition | undefined {
  return SOUND_EFFECTS_LIBRARY.find((item) => item.id === id);
}
