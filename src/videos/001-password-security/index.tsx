import type { VideoDefinition } from '../../types/video';
import { passwordSecurityConfig } from './config';
import { HashingScene } from './scenes/HashingScene';
import { LoginScene } from './scenes/LoginScene';
import { PlainTextScene } from './scenes/PlainTextScene';
import { SignupScene } from './scenes/SignupScene';

export const passwordSecurityVideo: VideoDefinition = {
  ...passwordSecurityConfig,
  scenes: [
    {
      id: 'account-creation',
      title: 'Account Creation',
      subtitle: 'Alex creates account with Hello@123',
      duration: 9.95,
      component: SignupScene,
    },
    {
      id: 'insecure-storage',
      title: 'Insecure Storage',
      subtitle: 'Progressive plaintext DB exposure & dev reaction',
      duration: 8.4,
      component: PlainTextScene,
    },
    {
      id: 'secure-hashing',
      title: 'Secure Storage',
      subtitle: 'One-way hash stored & locked away',
      duration: 10.0,
      component: HashingScene,
    },
    {
      id: 'login-verification',
      title: 'Login Verification',
      subtitle: 'Re-hash & verify without decryption',
      duration: 21.15,
      component: LoginScene,
    },
  ],
};
