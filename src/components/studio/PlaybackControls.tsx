import { useCallback, useEffect, useRef, useState } from 'react';
import type {
  PointerEvent as ReactPointerEvent,
  TouchEvent as ReactTouchEvent,
} from 'react';
import {
  ChevronDown,
  ChevronUp,
  Magnet,
  Mic,
  Pause,
  Play,
  Redo2,
  Repeat,
  RotateCcw,
  SkipBack,
  SkipForward,
  SlidersHorizontal,
  Square,
  Undo2,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import type { SelectedAudioClipRef } from '../../hooks/useAudioTimeline';
import type { SceneOffset } from '../../hooks/usePlayback';
import type { RecordingStatus } from '../../hooks/useVoiceRecorder';
import type {
  AudioAssetRecord,
  BackgroundMusicClip,
  SoundEffectClip,
  VideoAudioProject,
  VoiceoverClip,
} from '../../types/audio';
import type {
  PlaybackSpeed,
  VideoOptionValue,
  VideoSceneDefinition,
} from '../../types/video';
import { AudioTimeline } from '../audio/AudioTimeline';
import { Button } from '../ui/Button';
import { Tooltip } from '../ui/Tooltip';

export interface PlaybackControlsProps {
  isPlaying: boolean;
  globalTime: number;
  totalDuration: number;
  sceneIndex: number;
  scenes: VideoSceneDefinition[];
  sceneOffsets: SceneOffset[];
  playbackSpeed: PlaybackSpeed;
  loop: boolean;
  audioProject: VideoAudioProject;
  audioAssets: Record<string, AudioAssetRecord>;
  selectedAudioClip: SelectedAudioClipRef | null;
  snapToScenes: boolean;
  canUndoAudio: boolean;
  canRedoAudio: boolean;
  recordingStatus: RecordingStatus;
  recordingCountdown: number | null;
  recordingElapsedSeconds: number;
  videoOptions: Record<string, VideoOptionValue>;
  isMobileLayout: boolean;
  isSmallMobile: boolean;
  audioTracksCollapsed: boolean;
  onToggleAudioTracksCollapsed: () => void;
  onTogglePlay: () => void;
  onQuickRecordVoice: () => void;
  onRestart: () => void;
  onPrevScene: () => void;
  onNextScene: () => void;
  onSeekGlobal: (seconds: number) => void;
  onPlaybackSpeedChange: (speed: PlaybackSpeed) => void;
  onLoopChange: (loop: boolean) => void;
  onSelectAudioClip: (clip: SelectedAudioClipRef | null) => void;
  onUpdateVoiceover: (clipId: string, patch: Partial<VoiceoverClip>) => void;
  onUpdateSfx: (clipId: string, patch: Partial<SoundEffectClip>) => void;
  onUpdateMusic: (patch: Partial<BackgroundMusicClip>) => void;
  onToggleSnap: () => void;
  onUndoAudio: () => void;
  onRedoAudio: () => void;
}

const SPEED_OPTIONS: PlaybackSpeed[] = [0.5, 1, 1.5, 2];
const TIMELINE_ZOOMS = [1, 1.5, 2, 3] as const;

function formatTime(seconds: number): string {
  const safe = Math.max(0, seconds);
  const mins = Math.floor(safe / 60);
  const secs = Math.floor(safe % 60);
  const tenths = Math.floor((safe * 10) % 10);
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}.${tenths}`;
}

function clampZoom(z: number): number {
  return Math.min(3, Math.max(1, Number(z.toFixed(2))));
}

export function PlaybackControls({
  isPlaying,
  globalTime,
  totalDuration,
  sceneIndex,
  scenes,
  sceneOffsets,
  playbackSpeed,
  loop,
  audioProject,
  audioAssets,
  selectedAudioClip,
  snapToScenes,
  canUndoAudio,
  canRedoAudio,
  recordingStatus,
  recordingCountdown,
  recordingElapsedSeconds,
  videoOptions,
  isMobileLayout,
  isSmallMobile,
  audioTracksCollapsed,
  onToggleAudioTracksCollapsed,
  onTogglePlay,
  onQuickRecordVoice,
  onRestart,
  onPrevScene,
  onNextScene,
  onSeekGlobal,
  onPlaybackSpeedChange,
  onLoopChange,
  onSelectAudioClip,
  onUpdateVoiceover,
  onUpdateSfx,
  onUpdateMusic,
  onToggleSnap,
  onUndoAudio,
  onRedoAudio,
}: PlaybackControlsProps) {
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);
  const draggingRef = useRef<boolean>(false);
  const pinchStartDistRef = useRef<number | null>(null);
  const pinchStartZoomRef = useRef<number>(1);

  const [timelineZoom, setTimelineZoom] = useState<number>(1);
  const [mobileExtrasOpen, setMobileExtrasOpen] = useState<boolean>(false);

  const seekFromClientX = useCallback(
    (clientX: number) => {
      const el = trackRef.current;
      if (!el || totalDuration <= 0) return;
      const rect = el.getBoundingClientRect();
      const ratio = Math.min(
        1,
        Math.max(0, (clientX - rect.left) / Math.max(1, rect.width)),
      );
      onSeekGlobal(ratio * totalDuration);
    },
    [onSeekGlobal, totalDuration],
  );

  const handlePointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    draggingRef.current = true;
    e.currentTarget.setPointerCapture(e.pointerId);
    seekFromClientX(e.clientX);
  };

  const handlePointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;
    seekFromClientX(e.clientX);
  };

  const handlePointerUp = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;
    draggingRef.current = false;
    e.currentTarget.releasePointerCapture(e.pointerId);
  };

  // Two-finger pinch-to-zoom on timeline scroll viewport
  const handleTouchStart = (e: ReactTouchEvent<HTMLDivElement>) => {
    if (e.touches.length === 2) {
      const dx = e.touches[0].clientX - e.touches[1].clientX;
      const dy = e.touches[0].clientY - e.touches[1].clientY;
      pinchStartDistRef.current = Math.hypot(dx, dy);
      pinchStartZoomRef.current = timelineZoom;
    }
  };

  const handleTouchMove = (e: ReactTouchEvent<HTMLDivElement>) => {
    if (e.touches.length === 2 && pinchStartDistRef.current !== null) {
      const dx = e.touches[0].clientX - e.touches[1].clientX;
      const dy = e.touches[0].clientY - e.touches[1].clientY;
      const dist = Math.hypot(dx, dy);
      if (pinchStartDistRef.current > 10) {
        const ratio = dist / pinchStartDistRef.current;
        setTimelineZoom(clampZoom(pinchStartZoomRef.current * ratio));
      }
    }
  };

  const handleTouchEnd = () => {
    pinchStartDistRef.current = null;
  };

  const playheadPercent =
    totalDuration > 0 ? Math.min(100, (globalTime / totalDuration) * 100) : 0;

  // Keep playhead in view during zoomed playback
  useEffect(() => {
    if (!isPlaying || timelineZoom <= 1) return;
    const container = scrollContainerRef.current;
    const track = trackRef.current;
    if (!container || !track) return;

    const labelWidth = isMobileLayout ? 46 : 52;
    const playheadX =
      labelWidth + (track.clientWidth * playheadPercent) / 100;
    const leftEdge = container.scrollLeft + labelWidth + 24;
    const rightEdge = container.scrollLeft + container.clientWidth - 28;

    if (playheadX < leftEdge || playheadX > rightEdge) {
      container.scrollLeft = Math.max(
        0,
        playheadX - container.clientWidth * 0.45,
      );
    }
  }, [isPlaying, timelineZoom, playheadPercent, isMobileLayout]);

  const visibleAudioTrackCount =
    (audioProject.tracks.voiceover.visible ? 1 : 0) +
    (audioProject.tracks.sfx.visible ? 1 : 0) +
    (audioProject.tracks.music.visible ? 1 : 0);

  const isRecLive =
    recordingStatus === 'recording' || recordingStatus === 'paused';
  const isRecCountdown =
    recordingStatus === 'countdown' && recordingCountdown !== null;

  return (
    <footer className={`studio-timeline ${isMobileLayout ? 'is-mobile' : ''}`}>
      {/* Timeline Lane Toggle Header (Compact on Mobile / Clean on Desktop) */}
      <div className="studio-timeline-topbar">
        <div className="studio-timecode">
          <span className="studio-timecode-current">
            {formatTime(globalTime)}
          </span>
          <span className="studio-timecode-total">
            / {formatTime(totalDuration)}
          </span>
        </div>

        <div className="studio-timeline-top-actions">
          {visibleAudioTrackCount > 0 && (
            <button
              type="button"
              className="timeline-collapse-btn"
              onClick={onToggleAudioTracksCollapsed}
              aria-expanded={!audioTracksCollapsed}
            >
              {audioTracksCollapsed ? (
                <ChevronUp size={13} />
              ) : (
                <ChevronDown size={13} />
              )}
              <span>
                {audioTracksCollapsed
                  ? isSmallMobile
                    ? `Audio (${visibleAudioTrackCount})`
                    : `Show Audio (${visibleAudioTrackCount})`
                  : isSmallMobile
                    ? 'Audio'
                    : 'Audio Tracks'}
              </span>
            </button>
          )}

          {isMobileLayout && (
            <div className="timeline-zoom-stepper">
              <button
                type="button"
                className="timeline-zoom-step-btn"
                aria-label="Zoom out timeline"
                disabled={timelineZoom <= 1}
                onClick={() => setTimelineZoom((z) => clampZoom(z - 0.5))}
              >
                <ZoomOut size={14} />
              </button>
              <span className="timeline-zoom-val">{timelineZoom}x</span>
              <button
                type="button"
                className="timeline-zoom-step-btn"
                aria-label="Zoom in timeline"
                disabled={timelineZoom >= 3}
                onClick={() => setTimelineZoom((z) => clampZoom(z + 0.5))}
              >
                <ZoomIn size={14} />
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Horizontally Scrollable Multi-Track Timeline */}
      <div
        ref={scrollContainerRef}
        className="studio-timeline-scroll"
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
      >
        <div
          className="studio-timeline-inner"
          style={{ width: `${timelineZoom * 100}%` }}
        >
          {/* Video Scenes Track */}
          <div className="audio-track-row">
            <div className="audio-track-label">Scenes</div>
            <div
              ref={trackRef}
              role="slider"
              aria-label="Video timeline"
              aria-valuemin={0}
              aria-valuemax={totalDuration}
              aria-valuenow={Number(globalTime.toFixed(2))}
              tabIndex={0}
              className="studio-timeline-track"
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
            >
              <div className="studio-timeline-segments">
                {scenes.map((scene, idx) => {
                  const offset = sceneOffsets[idx];
                  const widthPct =
                    totalDuration > 0 && offset
                      ? (offset.duration / totalDuration) * 100
                      : 0;
                  const isCurrent = idx === sceneIndex;
                  return (
                    <div
                      key={scene.id}
                      className={`studio-timeline-segment ${
                        isCurrent ? 'is-current' : ''
                      }`}
                      style={{ width: `${widthPct}%` }}
                    >
                      <span className="studio-timeline-seg-title">
                        {idx + 1}. {scene.title}
                      </span>
                      <span className="studio-timeline-seg-dur">
                        {scene.duration}s
                      </span>
                    </div>
                  );
                })}
              </div>

              <div
                className="studio-timeline-fill"
                style={{ width: `${playheadPercent}%` }}
              />

              <div
                className="studio-timeline-playhead"
                style={{ left: `${playheadPercent}%` }}
              />
            </div>
          </div>

          {/* Synchronized Audio Tracks (Collapsible) */}
          {!audioTracksCollapsed && visibleAudioTrackCount > 0 && (
            <AudioTimeline
              project={audioProject}
              assets={audioAssets}
              sceneOffsets={sceneOffsets}
              totalDuration={totalDuration}
              playheadPercent={playheadPercent}
              selectedClip={selectedAudioClip}
              snapToScenes={snapToScenes}
              videoOptions={videoOptions}
              onSelectClip={onSelectAudioClip}
              onUpdateVoiceover={onUpdateVoiceover}
              onUpdateSfx={onUpdateSfx}
              onUpdateMusic={onUpdateMusic}
            />
          )}
        </div>
      </div>

      {/* Transport Bar (Adaptive Desktop vs Touch Mobile) */}
      <div className={`studio-transport ${isMobileLayout ? 'is-mobile' : ''}`}>
        {!isMobileLayout && (
          <div className="studio-transport-left-info">
            <span className="studio-transport-scene-meta">
              Scene {sceneIndex + 1}/{scenes.length} · {scenes[sceneIndex]?.title}
            </span>
          </div>
        )}

        <div className="studio-transport-center">
          <Tooltip
            label={
              isRecLive
                ? 'Stop Voice Recording'
                : 'Record Voiceover (3s Countdown)'
            }
          >
            <Button
              variant={
                isRecLive || recordingStatus === 'countdown'
                  ? 'primary'
                  : 'secondary'
              }
              size={isMobileLayout ? 'icon' : 'sm'}
              className={isMobileLayout ? 'touch-icon-btn' : undefined}
              aria-label={
                isRecLive ? 'Stop Voice Recording' : 'Record Voiceover'
              }
              onClick={onQuickRecordVoice}
              style={
                recordingStatus === 'recording'
                  ? { backgroundColor: 'var(--danger)', color: '#FFFFFF' }
                  : undefined
              }
            >
              {isRecLive ? (
                <>
                  <Square size={13} />
                  {!isMobileLayout && (
                    <span>Stop ({formatTime(recordingElapsedSeconds)})</span>
                  )}
                </>
              ) : isRecCountdown ? (
                <>
                  <Mic size={15} />
                  {!isMobileLayout && (
                    <span>Starting {recordingCountdown}s...</span>
                  )}
                </>
              ) : (
                <>
                  <Mic size={isMobileLayout ? 16 : 13} color="var(--accent)" />
                  {!isMobileLayout && <span>Record Voice</span>}
                </>
              )}
            </Button>
          </Tooltip>

          {!isMobileLayout && (
            <Tooltip label="Restart (R)">
              <Button
                variant="ghost"
                size="icon"
                aria-label="Restart video"
                onClick={onRestart}
              >
                <RotateCcw size={15} />
              </Button>
            </Tooltip>
          )}

          <Tooltip label="Previous Scene (Left Arrow)">
            <Button
              variant="ghost"
              size="icon"
              className={isMobileLayout ? 'touch-icon-btn' : undefined}
              aria-label="Previous scene"
              disabled={sceneIndex === 0}
              onClick={onPrevScene}
            >
              <SkipBack size={isMobileLayout ? 17 : 15} />
            </Button>
          </Tooltip>

          <button
            type="button"
            className="studio-play-circle"
            aria-label={isPlaying ? 'Pause (Space)' : 'Play (Space)'}
            onClick={onTogglePlay}
          >
            {isPlaying ? (
              <Pause size={isMobileLayout ? 18 : 16} />
            ) : (
              <Play size={isMobileLayout ? 18 : 16} />
            )}
          </button>

          <Tooltip label="Next Scene (Right Arrow)">
            <Button
              variant="ghost"
              size="icon"
              className={isMobileLayout ? 'touch-icon-btn' : undefined}
              aria-label="Next scene"
              disabled={sceneIndex >= scenes.length - 1}
              onClick={onNextScene}
            >
              <SkipForward size={isMobileLayout ? 17 : 15} />
            </Button>
          </Tooltip>

          {isMobileLayout && (
            <Button
              variant={mobileExtrasOpen ? 'secondary' : 'ghost'}
              size="icon"
              className="touch-icon-btn"
              aria-label="Toggle extra playback controls"
              aria-expanded={mobileExtrasOpen}
              onClick={() => setMobileExtrasOpen((prev) => !prev)}
            >
              <SlidersHorizontal size={16} />
            </Button>
          )}
        </div>

        {/* Desktop Right Transport OR Expandable Mobile Controls Tray */}
        {(!isMobileLayout || mobileExtrasOpen) && (
          <div
            className={`studio-transport-right ${
              isMobileLayout ? 'is-mobile-tray' : ''
            }`}
          >
            {isMobileLayout && (
              <Button
                variant="ghost"
                size="icon"
                className="touch-icon-btn"
                aria-label="Restart video"
                onClick={onRestart}
              >
                <RotateCcw size={15} />
              </Button>
            )}

            <Tooltip label="Undo Audio Edit">
              <Button
                variant="ghost"
                size="icon"
                className={isMobileLayout ? 'touch-icon-btn' : undefined}
                aria-label="Undo audio edit"
                disabled={!canUndoAudio}
                onClick={onUndoAudio}
              >
                <Undo2 size={14} />
              </Button>
            </Tooltip>

            <Tooltip label="Redo Audio Edit">
              <Button
                variant="ghost"
                size="icon"
                className={isMobileLayout ? 'touch-icon-btn' : undefined}
                aria-label="Redo audio edit"
                disabled={!canRedoAudio}
                onClick={onRedoAudio}
              >
                <Redo2 size={14} />
              </Button>
            </Tooltip>

            <Tooltip label="Snap Clips to Scene Boundaries">
              <Button
                variant={snapToScenes ? 'secondary' : 'ghost'}
                size="icon"
                className={isMobileLayout ? 'touch-icon-btn' : undefined}
                aria-label="Snap to scene boundaries"
                aria-pressed={snapToScenes}
                onClick={onToggleSnap}
                style={
                  snapToScenes
                    ? {
                        borderColor: 'var(--accent)',
                        backgroundColor: 'var(--accent-soft)',
                        color: 'var(--text-primary)',
                      }
                    : undefined
                }
              >
                <Magnet size={13} />
              </Button>
            </Tooltip>

            <select
              aria-label="Playback speed"
              value={playbackSpeed}
              onChange={(e) =>
                onPlaybackSpeedChange(Number(e.target.value) as PlaybackSpeed)
              }
              className="studio-select"
            >
              {SPEED_OPTIONS.map((spd) => (
                <option key={spd} value={spd}>
                  {spd}x
                </option>
              ))}
            </select>

            {!isMobileLayout && (
              <Tooltip label="Timeline Zoom">
                <div
                  style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}
                >
                  <ZoomIn size={13} color="var(--text-secondary)" />
                  <select
                    aria-label="Timeline zoom"
                    value={timelineZoom}
                    onChange={(e) => setTimelineZoom(Number(e.target.value))}
                    className="studio-select"
                  >
                    {TIMELINE_ZOOMS.map((z) => (
                      <option key={z} value={z}>
                        {z}x
                      </option>
                    ))}
                  </select>
                </div>
              </Tooltip>
            )}

            <Tooltip label="Toggle Loop">
              <Button
                variant={loop ? 'secondary' : 'ghost'}
                size="sm"
                aria-label="Toggle Loop"
                aria-pressed={loop}
                onClick={() => onLoopChange(!loop)}
                style={
                  loop
                    ? {
                        borderColor: 'var(--accent)',
                        backgroundColor: 'var(--accent-soft)',
                        color: 'var(--text-primary)',
                      }
                    : undefined
                }
              >
                <Repeat size={13} />
                <span>Loop</span>
              </Button>
            </Tooltip>
          </div>
        )}
      </div>
    </footer>
  );
}
