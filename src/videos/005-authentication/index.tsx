import type { VideoDefinition } from '../../types/video';
import { authenticationConfig } from './config';
import {
  AuthScene1EnterPassword,
  AuthScene2RequestTravel,
  AuthScene3VerifyPassword,
  AuthScene4IssueToken,
  AuthScene5StoreToken,
  AuthScene6ReopenApp,
  AuthScene7SendToken,
  AuthScene8AccessGranted,
  AuthScene9ExpiredToken,
} from './scenes/AuthScenes';

export const authenticationVideo: VideoDefinition = {
  ...authenticationConfig,
  scenes: [
    {
      id: 'auth-1-enter-password',
      title: '1. Enter Password',
      subtitle: 'User typing password on smartphone (4.0s)',
      duration: 4.0,
      component: AuthScene1EnterPassword,
    },
    {
      id: 'auth-2-request-travel',
      title: '2. Request → Server',
      subtitle: 'Animated login packet travelling to server (4.0s)',
      duration: 4.0,
      component: AuthScene2RequestTravel,
    },
    {
      id: 'auth-3-verify-password',
      title: '3. Verify Password',
      subtitle: 'Hashing machine verifying password (4.5s)',
      duration: 4.5,
      component: AuthScene3VerifyPassword,
    },
    {
      id: 'auth-4-issue-token',
      title: '4. Issue Session Token',
      subtitle: 'Server returning digital entry pass (4.5s)',
      duration: 4.5,
      component: AuthScene4IssueToken,
    },
    {
      id: 'auth-5-store-token',
      title: '5. Securely Store Token',
      subtitle: 'App saving token in secure vault (4.0s)',
      duration: 4.0,
      component: AuthScene5StoreToken,
    },
    {
      id: 'auth-6-reopen-app',
      title: '6. Close & Reopen App',
      subtitle: 'Still authenticated via stored token (4.0s)',
      duration: 4.0,
      component: AuthScene6ReopenApp,
    },
    {
      id: 'auth-7-send-token',
      title: '7. Send Token (No Password)',
      subtitle: 'App sends bearer pass instead of password (4.0s)',
      duration: 4.0,
      component: AuthScene7SendToken,
    },
    {
      id: 'auth-8-access-granted',
      title: '8. Access Granted',
      subtitle: 'Server validates token & grants access (4.5s)',
      duration: 4.5,
      component: AuthScene8AccessGranted,
    },
    {
      id: 'auth-9-expired-token',
      title: '9. Expired / Invalid Token',
      subtitle: '401 denied requiring session renewal (4.5s)',
      duration: 4.5,
      component: AuthScene9ExpiredToken,
    },
  ],
};
