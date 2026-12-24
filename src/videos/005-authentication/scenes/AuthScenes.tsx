import {
  AbsoluteFill,
  Easing,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import {
  StoryCharacterSvg,
  StoryCircleBackdrop,
  StoryDatabaseSvg,
  StoryHashMachineSvg,
  StoryPassTokenSvg,
  StoryServerRackSvg,
} from '../../../components/visuals/StoryKitSvg';
import { STORY_PALETTE } from '../../../components/visuals/storyPalette';
import type { SceneRenderProps } from '../../../types/video';

function SceneFrame({
  title,
  showLabel,
  children,
}: {
  title: string;
  showLabel: boolean;
  children: React.ReactNode;
}) {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const enter = spring({
    frame,
    fps,
    config: { damping: 14, stiffness: 140, mass: 0.8 },
  });

  return (
    <AbsoluteFill
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 44,
        padding: '120px 64px',
        opacity: enter,
        transform: `scale(${(0.92 + enter * 0.08).toFixed(3)})`,
      }}
    >
      {children}
      {showLabel && (
        <div
          style={{
            padding: '14px 32px',
            borderRadius: 999,
            backgroundColor: 'rgba(26, 23, 43, 0.92)',
            border: `3px solid ${STORY_PALETTE.purpleSoft}`,
            color: '#FFFFFF',
            fontSize: 34,
            fontWeight: 800,
            textAlign: 'center',
          }}
        >
          {title}
        </div>
      )}
    </AbsoluteFill>
  );
}

/** Scene 1: User entering password on smartphone */
export function AuthScene1EnterPassword({ options }: SceneRenderProps) {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const dots = Math.min(6, Math.floor((frame / fps) * 2.4));

  return (
    <SceneFrame title="1. User Enters Password" showLabel={options.showLabels !== false}>
      <StoryCircleBackdrop radius={240}>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 22 }}>
          <div
            style={{
              padding: '14px 28px',
              borderRadius: 18,
              backgroundColor: STORY_PALETTE.cream,
              border: `4px solid ${STORY_PALETTE.ink}`,
              display: 'flex',
              gap: 12,
            }}
          >
            {[0, 1, 2, 3, 4, 5].map((i) => (
              <span
                key={i}
                style={{
                  width: 16,
                  height: 16,
                  borderRadius: '50%',
                  backgroundColor:
                    i < dots ? STORY_PALETTE.ink : 'rgba(30,27,46,0.2)',
                }}
              />
            ))}
          </div>
          <StoryCharacterSvg pose="holdingPhone" expression="happy" size={250} />
        </div>
      </StoryCircleBackdrop>
    </SceneFrame>
  );
}

/** Scene 2: Login request travelling from smartphone to server */
export function AuthScene2RequestTravel({ options }: SceneRenderProps) {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const p = interpolate(frame, [15, durationInFrames - 20], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.inOut(Easing.cubic),
  });

  return (
    <SceneFrame title="2. Request → Server" showLabel={options.showLabels !== false}>
      <StoryCircleBackdrop radius={250}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 36 }}>
          <StoryCharacterSvg pose="holdingPhone" expression="neutral" size={185} />
          <div style={{ position: 'relative', width: 170 }}>
            <div style={{ borderTop: `5px dashed ${STORY_PALETTE.purple}` }} />
            <div
              style={{
                position: 'absolute',
                top: -22,
                left: `${p * 100}%`,
                transform: 'translateX(-50%)',
                width: 36,
                height: 36,
                borderRadius: '50%',
                backgroundColor: STORY_PALETTE.yellow,
                border: `4px solid ${STORY_PALETTE.ink}`,
              }}
            />
          </div>
          <StoryServerRackSvg label="Server" width={165} />
        </div>
      </StoryCircleBackdrop>
    </SceneFrame>
  );
}

/** Scene 3: Server verifying password */
export function AuthScene3VerifyPassword({ options }: SceneRenderProps) {
  return (
    <SceneFrame title="3. Server Verifies Hash" showLabel={options.showLabels !== false}>
      <StoryCircleBackdrop radius={250}>
        <StoryHashMachineSvg outputText="MATCH ✓" />
      </StoryCircleBackdrop>
    </SceneFrame>
  );
}

/** Scene 4: Server generating and returning session token */
export function AuthScene4IssueToken({ options }: SceneRenderProps) {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const p = interpolate(frame, [18, durationInFrames - 20], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.inOut(Easing.cubic),
  });

  return (
    <SceneFrame title="4. Issues Digital Entry Pass" showLabel={options.showLabels !== false}>
      <StoryCircleBackdrop radius={250}>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 30 }}>
          <StoryServerRackSvg label="Auth Server" width={170} ledColor={STORY_PALETTE.green} />
          <div style={{ transform: `translateY(${((p - 0.5) * 40).toFixed(1)}px)` }}>
            <StoryPassTokenSvg label="SESSION TOKEN" />
          </div>
        </div>
      </StoryCircleBackdrop>
    </SceneFrame>
  );
}

/** Scene 5: Application securely storing the token */
export function AuthScene5StoreToken({ options }: SceneRenderProps) {
  return (
    <SceneFrame title="5. App Stores Token Securely" showLabel={options.showLabels !== false}>
      <StoryCircleBackdrop radius={250}>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 28 }}>
          <StoryPassTokenSvg label="KEYCHAIN / STORAGE" />
          <StoryDatabaseSvg label="Secure Local Vault" tone="green" width={190} />
        </div>
      </StoryCircleBackdrop>
    </SceneFrame>
  );
}

/** Scene 6: User closing and reopening the application */
export function AuthScene6ReopenApp({ options }: SceneRenderProps) {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const reopen = frame / fps > 2.0;

  return (
    <SceneFrame
      title={reopen ? '6. Reopens App (Still Logged In!)' : '6. User Closes App'}
      showLabel={options.showLabels !== false}
    >
      <StoryCircleBackdrop radius={240}>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 24 }}>
          <StoryCharacterSvg
            pose="holdingPhone"
            expression={reopen ? 'happy' : 'neutral'}
            size={235}
          />
          {reopen && <StoryPassTokenSvg label="TOKEN READY" width={230} />}
        </div>
      </StoryCircleBackdrop>
    </SceneFrame>
  );
}

/** Scene 7: Application sending token instead of password */
export function AuthScene7SendToken({ options }: SceneRenderProps) {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const p = interpolate(frame, [15, durationInFrames - 20], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.inOut(Easing.cubic),
  });

  return (
    <SceneFrame title="7. Sends Token (Not Password)" showLabel={options.showLabels !== false}>
      <StoryCircleBackdrop radius={250}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 28 }}>
          <div style={{ transform: `translateX(${(p * 36).toFixed(1)}px)` }}>
            <StoryPassTokenSvg label="BEARER PASS" width={210} />
          </div>
          <span style={{ fontSize: 44, fontWeight: 900, color: STORY_PALETTE.ink }}>→</span>
          <StoryServerRackSvg label="API Server" width={165} />
        </div>
      </StoryCircleBackdrop>
    </SceneFrame>
  );
}

/** Scene 8: Server validating token and granting access */
export function AuthScene8AccessGranted({ options }: SceneRenderProps) {
  return (
    <SceneFrame title="8. Valid Token → Access Granted" showLabel={options.showLabels !== false}>
      <StoryCircleBackdrop radius={250}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 36 }}>
          <StoryCharacterSvg pose="presenting" expression="happy" size={220} />
          <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
            <StoryServerRackSvg label="Access OK ✓" accent={STORY_PALETTE.green} width={175} />
          </div>
        </div>
      </StoryCircleBackdrop>
    </SceneFrame>
  );
}

/** Scene 9: Expired or invalid token requiring re-login */
export function AuthScene9ExpiredToken({ options }: SceneRenderProps) {
  return (
    <SceneFrame title="9. Expired Token → Login Again" showLabel={options.showLabels !== false}>
      <StoryCircleBackdrop radius={250}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 32 }}>
          <StoryCharacterSvg pose="confused" expression="worried" size={215} />
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 20 }}>
            <StoryPassTokenSvg expired width={220} />
            <StoryServerRackSvg
              label="401 Denied"
              accent={STORY_PALETTE.red}
              ledColor={STORY_PALETTE.red}
              width={150}
            />
          </div>
        </div>
      </StoryCircleBackdrop>
    </SceneFrame>
  );
}
