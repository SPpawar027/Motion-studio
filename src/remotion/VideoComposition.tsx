import type { CSSProperties } from 'react';
import { Audio } from '@remotion/media';
import { AbsoluteFill, Sequence, useVideoConfig } from 'remotion';
import {
  computeClipFrameVolume,
  resolveEffectiveScenes,
} from '../services/audio/audioProcessing';
import type { ResolvedCompositionAudioClip } from '../types/audio';
import type {
  AspectRatioId,
  BackgroundSettings,
  VideoOptionValue,
} from '../types/video';
import { ASPECT_RATIOS, resolveCanvasTheme } from '../utils/canvasTheme';
import { getVideoById } from '../videos/registry';

export type VideoCompositionProps = {
  videoId: string;
  sceneIds?: string[];
  sceneDurations?: Record<string, number>;
  aspectRatioId: AspectRatioId;
  background: BackgroundSettings;
  options: Record<string, VideoOptionValue>;
  audioClips?: ResolvedCompositionAudioClip[];
  muteAudio?: boolean;
};

const COMPOSITION_ROOT_VARS = {
  '--font-sans':
    "Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
  '--font-mono':
    "'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace",
} as CSSProperties;

export function VideoComposition({
  videoId,
  sceneIds,
  sceneDurations,
  aspectRatioId,
  background,
  options,
  audioClips = [],
  muteAudio = false,
}: VideoCompositionProps) {
  const { fps, width } = useVideoConfig();
  const video = getVideoById(videoId);
  const aspectSpec = ASPECT_RATIOS[aspectRatioId];
  const theme = resolveCanvasTheme(background);

  const effectiveAllScenes = resolveEffectiveScenes(
    video.scenes,
    sceneDurations ?? {},
  );

  const scenesToRender =
    sceneIds && sceneIds.length > 0
      ? effectiveAllScenes.filter((scene) => sceneIds.includes(scene.id))
      : effectiveAllScenes;

  const activeScenes =
    scenesToRender.length > 0 ? scenesToRender : effectiveAllScenes;

  const scale = width / aspectSpec.width;

  const offsets = activeScenes.reduce<number[]>((acc, _scene, index) => {
    const start =
      index === 0
        ? 0
        : acc[index - 1] +
          Math.round(activeScenes[index - 1].duration * fps);
    acc.push(start);
    return acc;
  }, []);

  const voiceoverIntervals = audioClips
    .filter((c) => c.track === 'voiceover')
    .map((c) => ({ start: c.startTime, end: c.startTime + c.duration }));

  // Anti-clipping headroom when multiple audio tracks play simultaneously
  const activeTrackCount = new Set(audioClips.map((c) => c.track)).size;
  const antiClippingScale =
    activeTrackCount >= 3 ? 0.8 : activeTrackCount === 2 ? 0.88 : 0.94;

  return (
    <AbsoluteFill
      style={{
        ...COMPOSITION_ROOT_VARS,
        backgroundColor: theme.isTransparent
          ? 'transparent'
          : theme.backgroundColor,
        color: theme.textPrimary,
        fontFamily: 'var(--font-sans)',
        overflow: 'hidden',
        ...(theme.isGreenScreen
          ? {
              backdropFilter: 'none',
              mixBlendMode: 'normal',
            }
          : {}),
      }}
    >
      {/* Target resolution scaling wrapper (1:1 at 1080p, crisp vector scale at 720p/4K) */}
      <div
        style={{
          width: aspectSpec.width,
          height: aspectSpec.height,
          transform: scale === 1 ? undefined : `scale(${scale})`,
          transformOrigin: 'top left',
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        {/* Subtle studio background dot grid (disabled in transparent and green-screen modes) */}
        {!theme.isGreenScreen && !theme.isTransparent && (
          <div
            style={{
              position: 'absolute',
              inset: 0,
              backgroundImage: `radial-gradient(${theme.gridColor} 2px, transparent 2px)`,
              backgroundSize: '44px 44px',
              pointerEvents: 'none',
            }}
          />
        )}

        {activeScenes.map((scene, index) => {
          const from = offsets[index];
          const durationInFrames = Math.max(1, Math.round(scene.duration * fps));
          const SceneComponent = scene.component;

          return (
            <Sequence
              key={scene.id}
              from={from}
              durationInFrames={durationInFrames}
              name={scene.title}
            >
              <AbsoluteFill>
                <SceneComponent
                  aspectRatio={aspectSpec}
                  theme={theme}
                  options={options}
                />
              </AbsoluteFill>
            </Sequence>
          );
        })}
      </div>

      {/* Synchronized Remotion Audio Tracks */}
      {!muteAudio &&
        audioClips.map((clip) => {
          const from = Math.max(0, Math.round(clip.startTime * fps));
          const durationInFrames = Math.max(1, Math.round(clip.duration * fps));
          const trimBefore = Math.max(0, Math.round(clip.trimStart * fps));

          return (
            <Sequence
              key={clip.id}
              from={from}
              durationInFrames={durationInFrames}
              name={`Audio: ${clip.track}`}
            >
              <Audio
                src={clip.src}
                trimBefore={trimBefore}
                loop={clip.loop}
                volume={(localFrame) =>
                  computeClipFrameVolume({
                    localFrame,
                    globalFrame: from + localFrame,
                    fps,
                    durationInFrames,
                    baseVolume: clip.volume,
                    fadeInSeconds: clip.fadeIn,
                    fadeOutSeconds: clip.fadeOut,
                    duckDuringVoiceover: clip.duckDuringVoiceover,
                    duckAmount: clip.duckAmount,
                    voiceoverIntervals,
                    antiClippingScale,
                  })
                }
              />
            </Sequence>
          );
        })}
    </AbsoluteFill>
  );
}
