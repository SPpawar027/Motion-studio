import type { VideoOptionDefinition, VideoPresetSfxEvent } from '../../types/video';

export const passwordSecurityConfig = {
  id: '001-password-security',
  number: '001',
  title: 'Can Developers See Your Password?',
  description:
    'Visual story explaining plaintext storage risks, one-way password hashing, and hash-based login verification.',
  tags: ['Security', 'Hashing', 'Authentication'],
  options: [
    {
      id: 'loginOutcome',
      label: 'Scene 4 · Login Demo',
      description: 'Switch between valid password match and wrong-password failure.',
      type: 'select',
      defaultValue: 'success',
      sceneIds: ['login-verification'],
      choices: [
        { value: 'success', label: 'Correct Password (Hello@123)' },
        { value: 'failure', label: 'Wrong Password (WrongPass!)' },
      ],
    },
  ] satisfies VideoOptionDefinition[],
  presetSfx: [
    // Scene 1: Account Creation (typing email, typing Hello@123, clicking Sign Up, created)
    {
      id: 'preset-s1-type-email',
      sfxId: 'keyboard-typing',
      sceneId: 'account-creation',
      offsetInScene: 0.55,
      duration: 1.15,
      volume: 0.55,
    },
    {
      id: 'preset-s1-type-password',
      sfxId: 'keyboard-typing',
      sceneId: 'account-creation',
      offsetInScene: 1.9,
      duration: 1.2,
      volume: 0.65,
    },
    {
      id: 'preset-s1-click-signup',
      sfxId: 'mouse-click',
      sceneId: 'account-creation',
      offsetInScene: 3.85,
      volume: 0.8,
    },
    {
      id: 'preset-s1-account-created',
      sfxId: 'pop',
      sceneId: 'account-creation',
      offsetInScene: 4.15,
      volume: 0.65,
    },

    // Scene 2: Insecure Storage (whoosh packets & warning alert)
    {
      id: 'preset-s2-packet-1',
      sfxId: 'whoosh',
      sceneId: 'insecure-storage',
      offsetInScene: 0.55,
      volume: 0.65,
    },
    {
      id: 'preset-s2-packet-2',
      sfxId: 'whoosh',
      sceneId: 'insecure-storage',
      offsetInScene: 2.55,
      volume: 0.65,
    },
    {
      id: 'preset-s2-warning',
      sfxId: 'error',
      sceneId: 'insecure-storage',
      offsetInScene: 4.0,
      volume: 0.72,
    },

    // Scene 3: Secure Hashing (whoosh -> hashing process -> data transfer -> lock)
    {
      id: 'preset-s3-packet-in',
      sfxId: 'whoosh',
      sceneId: 'secure-hashing',
      offsetInScene: 0.45,
      volume: 0.62,
    },
    {
      id: 'preset-s3-hashing',
      sfxId: 'hashing-process',
      sceneId: 'secure-hashing',
      offsetInScene: 1.7,
      duration: 2.2,
      volume: 0.48,
    },
    {
      id: 'preset-s3-packet-hash',
      sfxId: 'data-transfer',
      sceneId: 'secure-hashing',
      offsetInScene: 4.2,
      volume: 0.65,
    },
    {
      id: 'preset-s3-db-lock',
      sfxId: 'lock',
      sceneId: 'secure-hashing',
      offsetInScene: 5.5,
      volume: 0.75,
    },

    // Scene 4: Login Verification (typing, whoosh, hash check, success/error outcome)
    {
      id: 'preset-s4-type-login',
      sfxId: 'keyboard-typing',
      sceneId: 'login-verification',
      offsetInScene: 0.3,
      duration: 1.0,
      volume: 0.6,
    },
    {
      id: 'preset-s4-packet',
      sfxId: 'whoosh',
      sceneId: 'login-verification',
      offsetInScene: 1.4,
      volume: 0.62,
    },
    {
      id: 'preset-s4-hash',
      sfxId: 'hashing-process',
      sceneId: 'login-verification',
      offsetInScene: 2.4,
      duration: 1.1,
      volume: 0.42,
    },
    {
      id: 'preset-s4-success',
      sfxId: 'success',
      sceneId: 'login-verification',
      offsetInScene: 4.55,
      volume: 0.8,
      whenOptionEquals: { optionId: 'loginOutcome', value: 'success' },
    },
    {
      id: 'preset-s4-failure',
      sfxId: 'error',
      sceneId: 'login-verification',
      offsetInScene: 4.55,
      volume: 0.78,
      whenOptionEquals: { optionId: 'loginOutcome', value: 'failure' },
    },
  ] satisfies VideoPresetSfxEvent[],
};
