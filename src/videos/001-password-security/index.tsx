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
      subtitle: 'User enters email & Hello@123',
      duration: 5,
      component: SignupScene,
    },
    {
      id: 'insecure-storage',
      title: 'Insecure Storage',
      subtitle: 'Plaintext saved in database',
      duration: 6,
      component: PlainTextScene,
    },
    {
      id: 'secure-hashing',
      title: 'Secure Storage',
      subtitle: 'One-way hash stored instead',
      duration: 8,
      component: HashingScene,
    },
    {
      id: 'login-verification',
      title: 'Login Verification',
      subtitle: 'Compare hashes without decrypting',
      duration: 6,
      component: LoginScene,
    },
  ],
};
