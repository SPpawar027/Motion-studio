import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Player, type PlayerRef } from '@remotion/player';
import { Expand, Maximize2, Minimize2 } from 'lucide-react';
import { motion } from 'motion/react';
import { VideoComposition } from '../../remotion/VideoComposition';
import type {
  ResolvedCompositionAudioClip,
  VoiceoverSegmentMapEntry,
} from '../../types/audio';
import type {
  AspectRatioSpec,
  BackgroundSettings,
  CanvasTheme,
  CaptionSettings,
  PlaybackSpeed,
  VideoOptionValue,
  VideoSceneDefinition,
} from '../../types/video';
import { STUDIO_FPS } from '../../utils/canvasTheme';
import { Button } from '../ui/Button';
import { Tooltip } from '../ui/Tooltip';

export interface PreviewCanvasProps {
  videoId: string;
  scene: VideoSceneDefinition;
  sceneIndex: number;
  totalScenes: number;
  totalFrames: number;
  initialFrame: number;
  playbackSpeed: PlaybackSpeed;
  loop: boolean;
  aspectRatio: AspectRatioSpec;
  background: BackgroundSettings;
  theme: CanvasTheme;
  showSafeArea: boolean;
  videoOptions: Record<string, VideoOptionValue>;
  sceneDurations: Record<string, number>;
  audioClips: ResolvedCompositionAudioClip[];
  muteAudio: boolean;
  limiterEnabled?: boolean;
  captionSettings?: CaptionSettings;
  voiceSegmentMap?: VoiceoverSegmentMapEntry[];
  isRecordingMode: boolean;
  countdownValue: number | null;
  isCompactViewport?: boolean;
  setPlayerRef: (instance: PlayerRef | null) => void;
}

export function PreviewCanvas({
  videoId,
  scene,
  sceneIndex,
  totalScenes,
  totalFrames,
  initialFrame,
  playbackSpeed,
  loop,
  aspectRatio,
  background,
  theme,
  showSafeArea,
  videoOptions,
  sceneDurations,
  audioClips,
  muteAudio,
  limiterEnabled = true,
  captionSettings,
  voiceSegmentMap,
  isRecordingMode,
  countdownValue,
  isCompactViewport = false,
  setPlayerRef,
}: PreviewCanvasProps) {
  const stageRef = useRef<HTMLElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [bounds, setBounds] = useState<{ width: number; height: number }>({
    width: 800,
    height: 600,
  });
  const [zoomMultiplier, setZoomMultiplier] = useState<number>(1);
  const [isStageFullscreen, setIsStageFullscreen] = useState<boolean>(false);

  useEffect(() => {
    const node = containerRef.current;
    if (!node) return;

    const updateSize = () => {
      setBounds({
        width: node.clientWidth,
        height: node.clientHeight,
      });
    };

    updateSize();
    const observer = new ResizeObserver(updateSize);
    observer.observe(node);
    return () => observer.disconnect();
  }, [isRecordingMode]);

  useEffect(() => {
    const onFsChange = () => {
      setIsStageFullscreen(document.fullscreenElement === stageRef.current);
    };
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  const handleToggleFullscreen = useCallback(() => {
    const el = stageRef.current;
    if (!el) return;
    if (document.fullscreenElement === el) {
      document.exitFullscreen().catch(() => {});
    } else {
      el.requestFullscreen?.().catch(() => {});
    }
  }, []);

  const padding = isRecordingMode ? 0 : isCompactViewport ? 10 : 22;
  const availWidth = Math.max(80, bounds.width - padding * 2);
  const availHeight = Math.max(80, bounds.height - padding * 2);
  const fitScale = Math.min(
    availWidth / aspectRatio.width,
    availHeight / aspectRatio.height,
  );
  const activeScale = isRecordingMode ? fitScale : fitScale * zoomMultiplier;

  const inputProps = useMemo(
    () => ({
      videoId,
      sceneDurations,
      aspectRatioId: aspectRatio.id,
      background,
      options: videoOptions,
      audioClips,
      muteAudio,
      limiterEnabled,
      captionSettings,
      voiceSegmentMap,
    }),
    [
      videoId,
      sceneDurations,
      aspectRatio.id,
      background,
      videoOptions,
      audioClips,
      muteAudio,
      limiterEnabled,
      captionSettings,
      voiceSegmentMap,
    ],
  );

  return (
    <main
      ref={stageRef}
      className={`studio-stage ${isRecordingMode ? 'is-recording' : ''}`}
      style={
        isRecordingMode
          ? {
              backgroundColor: theme.isGreenScreen
                ? '#00FF00'
                : theme.mode === 'white'
                  ? '#FFFFFF'
                  : '#000000',
            }
          : undefined
      }
    >
      {/* Compact Stage Info Toolbar (hidden in Recording Mode) */}
      {!isRecordingMode && (
        <div className="studio-stage-toolbar">
          <div className="studio-stage-info">
            <span className="studio-stage-mono">{aspectRatio.label}</span>
            <span className="studio-stage-divider" />
            <span className="studio-stage-mono">
              {aspectRatio.width}×{aspectRatio.height}
            </span>
            {!isCompactViewport && (
              <>
                <span className="studio-stage-divider" />
                <span className="studio-stage-mono">
                  {Math.round(activeScale * 100)}%
                </span>
                <span className="studio-stage-divider" />
                <span className="studio-stage-scene-label">
                  {sceneIndex + 1}/{totalScenes} · {scene.title}
                </span>
              </>
            )}
          </div>

          <div className="studio-stage-controls">
            <Tooltip label="Fit Canvas to Screen" placement="bottom">
              <Button
                variant={zoomMultiplier === 1 ? 'secondary' : 'ghost'}
                size="sm"
                onClick={() => setZoomMultiplier(1)}
              >
                <Maximize2 size={12} />
                <span>Fit</span>
              </Button>
            </Tooltip>

            <Tooltip
              label={
                isStageFullscreen ? 'Exit Fullscreen' : 'Fullscreen Preview'
              }
              placement="bottom"
            >
              <Button
                variant="ghost"
                size="icon"
                aria-label={
                  isStageFullscreen ? 'Exit Fullscreen' : 'Fullscreen Preview'
                }
                onClick={handleToggleFullscreen}
              >
                {isStageFullscreen ? (
                  <Minimize2 size={14} />
                ) : (
                  <Expand size={14} />
                )}
              </Button>
            </Tooltip>
          </div>
        </div>
      )}

      {/* Viewport Scaling Wrapper */}
      <div ref={containerRef} className="studio-canvas-viewport">
        <div
          className={`studio-canvas-frame ${
            !isRecordingMode && theme.isTransparent ? 'studio-checkerboard' : ''
          }`}
          style={{
            width: aspectRatio.width * activeScale,
            height: aspectRatio.height * activeScale,
            flexShrink: 0,
          }}
        >
          {/* Remotion Player renders the exact VideoComposition used during export */}
          <Player
            key={videoId}
            ref={setPlayerRef}
            component={VideoComposition}
            inputProps={inputProps}
            durationInFrames={totalFrames}
            fps={STUDIO_FPS}
            compositionWidth={aspectRatio.width}
            compositionHeight={aspectRatio.height}
            initialFrame={initialFrame}
            playbackRate={playbackSpeed}
            loop={loop}
            controls={false}
            clickToPlay={false}
            spaceKeyToPlayOrPause={false}
            doubleClickToFullscreen={false}
            allowFullscreen={false}
            acknowledgeRemotionLicense
            style={{
              width: '100%',
              height: '100%',
              backgroundColor: 'transparent',
            }}
          />

          {/* Instagram Reels Safe-Area Guide (Studio Preview Only) */}
          {!isRecordingMode &&
            showSafeArea &&
            aspectRatio.id === '9:16' && (
              <div
                className="studio-safe-area-overlay"
                style={{
                  width: aspectRatio.width,
                  height: aspectRatio.height,
                  transform: `scale(${activeScale})`,
                  transformOrigin: 'top left',
                }}
              >
                <div className="studio-safe-top">Reels Top Safe Zone</div>
                <div className="studio-safe-right">Icons</div>
                <div className="studio-safe-bottom">Captions Safe Zone</div>
              </div>
            )}

          {/* Recording Countdown Overlay (unmounts completely before playback) */}
          {isRecordingMode && countdownValue !== null && (
            <motion.div
              key={countdownValue}
              initial={{ scale: 0.78, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.2 }}
              style={{
                position: 'absolute',
                inset: 0,
                backgroundColor: theme.isGreenScreen
                  ? '#00FF00'
                  : 'rgba(0, 0, 0, 0.78)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                zIndex: 50,
              }}
            >
              <div
                style={{
                  width: 92,
                  height: 92,
                  borderRadius: '50%',
                  backgroundColor: '#0D0D0D',
                  border: '2px solid #8B5CF6',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: 40,
                  fontWeight: 700,
                  color: '#FFFFFF',
                  fontVariantNumeric: 'tabular-nums',
                }}
              >
                {countdownValue}
              </div>
            </motion.div>
          )}
        </div>
      </div>
    </main>
  );
}
