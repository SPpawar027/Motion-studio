import { useCallback, useRef, useState } from 'react';
import type { PointerEvent as ReactPointerEvent } from 'react';
import {
  Magnet,
  Mic,
  Pause,
  Play,
  Redo2,
  Repeat,
  RotateCcw,
  SkipBack,
  SkipForward,
  Square,
  Undo2,
  ZoomIn,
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
const TIMELINE_ZOOMS = [1, 1.5, 2] as const;

function formatTime(seconds: number): string {
  const safe = Math.max(0, seconds);
  const mins = Math.floor(safe / 60);
  const secs = Math.floor(safe % 60);
  const tenths = Math.floor((safe * 10) % 10);
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}.${tenths}`;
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
  const trackRef = useRef<HTMLDivElement | null>(null);
  const draggingRef = useRef<boolean>(false);
  const [timelineZoom, setTimelineZoom] = useState<number>(1);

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

  const playheadPercent =
    totalDuration > 0 ? Math.min(100, (globalTime / totalDuration) * 100) : 0;

  const hasVisibleAudioTracks =
    audioProject.tracks.voiceover.visible ||
    audioProject.tracks.sfx.visible ||
    audioProject.tracks.music.visible;

  return (
    <footer className="studio-timeline">
      {/* Multi-Track Scrollable Timeline */}
      <div className="studio-timeline-scroll">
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

          {/* Synchronized Audio Tracks */}
          {hasVisibleAudioTracks && (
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

      {/* Transport & Audio Edit Toolbar */}
      <div className="studio-transport">
        <div className="studio-timecode">
          <span className="studio-timecode-current">
            {formatTime(globalTime)}
          </span>
          <span className="studio-timecode-total">
            / {formatTime(totalDuration)}
          </span>
        </div>

        <div className="studio-transport-center">
          <Tooltip
            label={
              recordingStatus === 'recording' || recordingStatus === 'paused'
                ? 'Stop Voice Recording'
                : 'Record Voiceover (3s Countdown)'
            }
          >
            <Button
              variant={
                recordingStatus === 'recording' ||
                recordingStatus === 'countdown'
                  ? 'primary'
                  : 'secondary'
              }
              size="sm"
              onClick={onQuickRecordVoice}
              style={
                recordingStatus === 'recording'
                  ? { backgroundColor: 'var(--danger)', color: '#FFFFFF' }
                  : undefined
              }
            >
              {recordingStatus === 'recording' ||
              recordingStatus === 'paused' ? (
                <>
                  <Square size={11} />
                  <span>
                    Stop ({formatTime(recordingElapsedSeconds)})
                  </span>
                </>
              ) : recordingStatus === 'countdown' &&
                recordingCountdown !== null ? (
                <>
                  <Mic size={13} />
                  <span>Starting {recordingCountdown}s...</span>
                </>
              ) : (
                <>
                  <Mic size={13} color="var(--accent)" />
                  <span>Record Voice</span>
                </>
              )}
            </Button>
          </Tooltip>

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

          <Tooltip label="Previous Scene (Left Arrow)">
            <Button
              variant="ghost"
              size="icon"
              aria-label="Previous scene"
              disabled={sceneIndex === 0}
              onClick={onPrevScene}
            >
              <SkipBack size={15} />
            </Button>
          </Tooltip>

          <button
            type="button"
            className="studio-play-circle"
            aria-label={isPlaying ? 'Pause (Space)' : 'Play (Space)'}
            onClick={onTogglePlay}
          >
            {isPlaying ? <Pause size={16} /> : <Play size={16} />}
          </button>

          <Tooltip label="Next Scene (Right Arrow)">
            <Button
              variant="ghost"
              size="icon"
              aria-label="Next scene"
              disabled={sceneIndex >= scenes.length - 1}
              onClick={onNextScene}
            >
              <SkipForward size={15} />
            </Button>
          </Tooltip>
        </div>

        <div className="studio-transport-right">
          <Tooltip label="Undo Audio Edit">
            <Button
              variant="ghost"
              size="icon"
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

          <Tooltip label="Timeline Zoom">
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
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
      </div>
    </footer>
  );
}
