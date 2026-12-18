import { useMemo } from 'react';
import { getClipPlayableDuration } from '../../services/audio/audioProcessing';
import type { SelectedAudioClipRef } from '../../hooks/useAudioTimeline';
import type { SceneOffset } from '../../hooks/usePlayback';
import type {
  AudioAssetRecord,
  BackgroundMusicClip,
  SoundEffectClip,
  VideoAudioProject,
  VoiceoverClip,
} from '../../types/audio';
import type { VideoOptionValue } from '../../types/video';
import { AudioClip } from './AudioClip';

export interface AudioTimelineProps {
  project: VideoAudioProject;
  assets: Record<string, AudioAssetRecord>;
  sceneOffsets: SceneOffset[];
  totalDuration: number;
  playheadPercent: number;
  selectedClip: SelectedAudioClipRef | null;
  snapToScenes: boolean;
  videoOptions: Record<string, VideoOptionValue>;
  onSelectClip: (clip: SelectedAudioClipRef | null) => void;
  onUpdateVoiceover: (clipId: string, patch: Partial<VoiceoverClip>) => void;
  onUpdateSfx: (clipId: string, patch: Partial<SoundEffectClip>) => void;
  onUpdateMusic: (patch: Partial<BackgroundMusicClip>) => void;
}

export function AudioTimeline({
  project,
  assets,
  sceneOffsets,
  totalDuration,
  playheadPercent,
  selectedClip,
  snapToScenes,
  videoOptions,
  onSelectClip,
  onUpdateVoiceover,
  onUpdateSfx,
  onUpdateMusic,
}: AudioTimelineProps) {
  const snapPoints = useMemo(() => {
    const pts = new Set<number>([0]);
    for (const off of sceneOffsets) {
      pts.add(off.startTime);
      pts.add(off.endTime);
    }
    return Array.from(pts);
  }, [sceneOffsets]);

  const visibleSfx = useMemo(() => {
    return project.sfxClips.filter((clip) => {
      if (!clip.whenOptionEquals) return true;
      return videoOptions[clip.whenOptionEquals.optionId] === clip.whenOptionEquals.value;
    });
  }, [project.sfxClips, videoOptions]);

  const musicClip = project.musicClip;
  const musicAsset = musicClip ? assets[musicClip.assetId] : undefined;

  return (
    <div className="audio-timeline-tracks">
      {/* Voiceover Track */}
      {project.tracks.voiceover.visible && (
        <div className="audio-track-row">
          <div className="audio-track-label">Voice</div>
          <div
            className="audio-track-lane"
            onClick={() => onSelectClip(null)}
          >
            {project.voiceoverClips.map((clip) => {
              const asset = assets[clip.assetId];
              return (
                <AudioClip
                  key={clip.id}
                  id={clip.id}
                  label={clip.name}
                  startTime={clip.startTime}
                  duration={getClipPlayableDuration(clip)}
                  sourceDuration={clip.sourceDuration}
                  trimStart={clip.trimStart}
                  trimEnd={clip.trimEnd}
                  totalDuration={totalDuration}
                  peaks={asset?.waveformPeaks ?? clip.waveformPeaks}
                  isSelected={
                    selectedClip?.track === 'voiceover' &&
                    selectedClip.clipId === clip.id
                  }
                  isMuted={
                    project.tracks.voiceover.muted || Boolean(clip.muted)
                  }
                  variant="voiceover"
                  snapPoints={snapPoints}
                  snapEnabled={snapToScenes}
                  onSelect={() =>
                    onSelectClip({ track: 'voiceover', clipId: clip.id })
                  }
                  onChangeTiming={(next) => onUpdateVoiceover(clip.id, next)}
                />
              );
            })}
            <div
              className="audio-lane-playhead"
              style={{ left: `${playheadPercent}%` }}
            />
          </div>
        </div>
      )}

      {/* Sound Effects Track */}
      {project.tracks.sfx.visible && (
        <div className="audio-track-row">
          <div className="audio-track-label">SFX</div>
          <div
            className="audio-track-lane"
            onClick={() => onSelectClip(null)}
          >
            {visibleSfx.map((clip) => (
              <AudioClip
                key={clip.id}
                id={clip.id}
                label={clip.name}
                startTime={clip.startTime}
                duration={getClipPlayableDuration(clip)}
                sourceDuration={clip.sourceDuration}
                trimStart={clip.trimStart}
                trimEnd={clip.trimEnd}
                totalDuration={totalDuration}
                isSelected={
                  selectedClip?.track === 'sfx' &&
                  selectedClip.clipId === clip.id
                }
                isMuted={
                  project.tracks.sfx.muted || Boolean(clip.muted)
                }
                canTrim={false}
                variant="sfx"
                snapPoints={snapPoints}
                snapEnabled={snapToScenes}
                onSelect={() => onSelectClip({ track: 'sfx', clipId: clip.id })}
                onChangeTiming={(next) =>
                  onUpdateSfx(clip.id, {
                    startTime: next.startTime,
                    sceneId: undefined,
                    sceneOffset: undefined,
                  })
                }
              />
            ))}
            <div
              className="audio-lane-playhead"
              style={{ left: `${playheadPercent}%` }}
            />
          </div>
        </div>
      )}

      {/* Background Music Track */}
      {project.tracks.music.visible && (
        <div className="audio-track-row">
          <div className="audio-track-label">Music</div>
          <div
            className="audio-track-lane"
            onClick={() => onSelectClip(null)}
          >
            {musicClip && project.musicEnabled && (
              <AudioClip
                id={musicClip.id}
                label={musicClip.name}
                startTime={musicClip.startTime}
                duration={
                  musicClip.loop
                    ? Math.max(0.5, totalDuration - musicClip.startTime)
                    : getClipPlayableDuration(musicClip)
                }
                sourceDuration={musicClip.sourceDuration}
                trimStart={musicClip.trimStart}
                trimEnd={musicClip.trimEnd}
                totalDuration={totalDuration}
                peaks={musicAsset?.waveformPeaks}
                isSelected={
                  selectedClip?.track === 'music' &&
                  selectedClip.clipId === musicClip.id
                }
                isMuted={
                  project.tracks.music.muted || Boolean(musicClip.muted)
                }
                variant="music"
                snapPoints={snapPoints}
                snapEnabled={snapToScenes}
                onSelect={() =>
                  onSelectClip({ track: 'music', clipId: musicClip.id })
                }
                onChangeTiming={(next) => onUpdateMusic(next)}
              />
            )}
            <div
              className="audio-lane-playhead"
              style={{ left: `${playheadPercent}%` }}
            />
          </div>
        </div>
      )}
    </div>
  );
}
