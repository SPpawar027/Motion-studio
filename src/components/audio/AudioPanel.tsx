import {
  Clock,
  Layers,
  Mic,
  Music,
  Play,
  RefreshCw,
  Sliders,
  Sparkles,
  Square,
  Trash2,
} from 'lucide-react';
import { BUILTIN_MUSIC_LIBRARY } from '../../services/audio/sfxCatalog';
import type { SelectedAudioClipRef } from '../../hooks/useAudioTimeline';
import type { RecordedTake, RecordingScope, RecordingStatus } from '../../hooks/useVoiceRecorder';
import {
  DEFAULT_DUCKING_SETTINGS,
  DEFAULT_MASTER_MIXER,
  getClipPlayableDuration,
  type AudioMeterSnapshot,
} from '../../services/audio/audioProcessing';
import type { MicrophoneDeviceOption } from '../../services/audio/recordingService';
import type {
  AudioAssetRecord,
  AudioDuckingSettings,
  AudioTrackId,
  AudioTrackSettings,
  BackgroundMusicClip,
  MasterMixerSettings,
  SoundEffectClip,
  VideoAudioProject,
  VoiceAnalysisSummary,
  VoiceEnhancementSettings,
  VoiceoverClip,
} from '../../types/audio';
import type { VideoSceneDefinition } from '../../types/video';
import { Button } from '../ui/Button';
import { CollapsibleSection } from '../ui/CollapsibleSection';
import { Switch } from '../ui/Switch';
import { AudioMixer } from './AudioMixer';
import { AudioUploader } from './AudioUploader';
import { AudioWaveform } from './AudioWaveform';
import { SoundEffectsLibrary } from './SoundEffectsLibrary';
import { VoiceEnhancementPanel } from './VoiceEnhancementPanel';
import { VoiceRecorder } from './VoiceRecorder';

export interface AudioPanelProps {
  project: VideoAudioProject;
  assets: Record<string, AudioAssetRecord>;
  assetUrls: Record<string, string>;
  meterSnapshot: AudioMeterSnapshot;
  effectiveScenes: VideoSceneDefinition[];
  activeSceneIndex: number;
  currentPlayheadSeconds: number;
  selectedClip: SelectedAudioClipRef | null;
  // Recorder props
  recorder: {
    isSupported: boolean;
    devices: MicrophoneDeviceOption[];
    selectedDeviceId: string;
    status: RecordingStatus;
    scope: RecordingScope;
    countdown: number | null;
    micLevel: number;
    elapsedSeconds: number;
    errorMessage: string | null;
    muteStudioAudio: boolean;
    syncAnimation: boolean;
    lastTake: RecordedTake | null;
    setSelectedDeviceId: (id: string) => void;
    refreshDevices: () => void;
    setScope: (scope: RecordingScope) => void;
    setMuteStudioAudio: (val: boolean) => void;
    setSyncAnimation: (val: boolean) => void;
    startRecording: () => void;
    pauseRecording: () => void;
    resumeRecording: () => void;
    stopRecording: () => void;
    discardLastTake: () => void;
    downloadLastTake: () => void;
  };
  playingPreviewId: string | null;
  onTogglePreview: (id: string, src: string) => void;
  onUpdateMaster: (patch: Partial<MasterMixerSettings>) => void;
  onUpdateDucking: (patch: Partial<AudioDuckingSettings>) => void;
  onUpdateTrack: (trackId: AudioTrackId, patch: Partial<AudioTrackSettings>) => void;
  onToggleTrackSolo: (trackId: AudioTrackId) => void;
  onResetTrackLevel: (trackId: AudioTrackId) => void;
  onResetAllLevels: () => void;
  onSaveRecordedTake: (take: RecordedTake, matchSceneDuration: boolean) => void;
  onUploadVoiceover: (file: File) => Promise<void>;
  onReplaceVoiceover: (clipId: string, file: File) => Promise<void>;
  onUpdateVoiceover: (clipId: string, patch: Partial<VoiceoverClip>) => void;
  onDeleteVoiceover: (clipId: string) => void;
  onAnalyzeVoiceover: (
    clipId: string,
    settings: VoiceEnhancementSettings,
  ) => Promise<VoiceAnalysisSummary | null>;
  onApplyVoiceEnhancement: (
    clipId: string,
    settings: VoiceEnhancementSettings,
  ) => Promise<unknown>;
  onSetVoicePreviewMode: (clipId: string, mode: 'enhanced' | 'original') => void;
  onResetVoiceOriginal: (clipId: string) => void;
  onMatchSceneToClip: (sceneId: string, clipId: string) => void;
  onAddSfxAtPlayhead: (sfxId: string) => void;
  onUpdateSfx: (clipId: string, patch: Partial<SoundEffectClip>) => void;
  onDeleteSfx: (clipId: string) => void;
  onResetPresets: () => void;
  onUploadMusic: (file: File) => Promise<void>;
  onEnableBuiltinMusic: (trackId?: string) => void;
  onUpdateMusic: (patch: Partial<BackgroundMusicClip>) => void;
  onToggleMusicEnabled: (enabled: boolean) => void;
  onDeleteMusic: () => void;
  onSetSceneDuration: (sceneId: string, seconds: number) => void;
  onResetSceneDurations: () => void;
}

export function AudioPanel({
  project,
  assets,
  assetUrls,
  meterSnapshot,
  effectiveScenes,
  activeSceneIndex,
  selectedClip,
  recorder,
  playingPreviewId,
  onTogglePreview,
  onUpdateMaster,
  onUpdateDucking,
  onUpdateTrack,
  onToggleTrackSolo,
  onResetTrackLevel,
  onResetAllLevels,
  onSaveRecordedTake,
  onUploadVoiceover,
  onReplaceVoiceover,
  onUpdateVoiceover,
  onDeleteVoiceover,
  onAnalyzeVoiceover,
  onApplyVoiceEnhancement,
  onSetVoicePreviewMode,
  onResetVoiceOriginal,
  onMatchSceneToClip,
  onAddSfxAtPlayhead,
  onUpdateSfx,
  onDeleteSfx,
  onResetPresets,
  onUploadMusic,
  onEnableBuiltinMusic,
  onUpdateMusic,
  onToggleMusicEnabled,
  onDeleteMusic,
  onSetSceneDuration,
  onResetSceneDurations,
}: AudioPanelProps) {
  const activeScene = effectiveScenes[activeSceneIndex] ?? effectiveScenes[0];

  const selectedVoiceClip =
    selectedClip?.track === 'voiceover'
      ? project.voiceoverClips.find((c) => c.id === selectedClip.clipId) ?? null
      : null;

  const enhanceTargetVoiceClip =
    selectedVoiceClip ?? project.voiceoverClips[0] ?? null;

  const selectedSfxClip =
    selectedClip?.track === 'sfx'
      ? project.sfxClips.find((c) => c.id === selectedClip.clipId) ?? null
      : null;

  const hasDurationOverrides =
    Object.keys(project.sceneDurationOverrides).length > 0;

  return (
    <div className="audio-panel">
      {/* 3-Level Track Mixer */}
      <CollapsibleSection title="Audio Mixer" icon={<Sliders size={13} />}>
        <AudioMixer
          master={project.master ?? DEFAULT_MASTER_MIXER}
          ducking={project.ducking ?? DEFAULT_DUCKING_SETTINGS}
          tracks={project.tracks}
          meters={meterSnapshot}
          voiceoverClips={project.voiceoverClips}
          sfxClips={project.sfxClips}
          musicClip={project.musicClip}
          musicEnabled={project.musicEnabled}
          playingPreviewId={playingPreviewId}
          onUpdateMaster={onUpdateMaster}
          onUpdateDucking={onUpdateDucking}
          onUpdateTrack={onUpdateTrack}
          onToggleTrackSolo={onToggleTrackSolo}
          onResetTrackLevel={onResetTrackLevel}
          onResetAllLevels={onResetAllLevels}
          onUpdateVoiceover={onUpdateVoiceover}
          onUpdateSfx={onUpdateSfx}
          onDeleteSfx={onDeleteSfx}
          onUpdateMusic={onUpdateMusic}
          onTogglePreview={onTogglePreview}
        />
      </CollapsibleSection>

      {/* Non-Destructive Voiceover Enhancement */}
      {enhanceTargetVoiceClip && (
        <CollapsibleSection
          title="Voice Enhancement"
          icon={<Sparkles size={13} />}
          summary={
            enhanceTargetVoiceClip.enhancementEnabled ? 'Enhanced' : 'Original'
          }
        >
          <VoiceEnhancementPanel
            key={enhanceTargetVoiceClip.id}
            clip={enhanceTargetVoiceClip}
            clipPreviewUrl={
              enhanceTargetVoiceClip.staticSrc ??
              assetUrls[enhanceTargetVoiceClip.assetId]
            }
            originalPreviewUrl={
              enhanceTargetVoiceClip.originalStaticSrc ??
              (enhanceTargetVoiceClip.originalAssetId
                ? assetUrls[enhanceTargetVoiceClip.originalAssetId]
                : undefined)
            }
            playingPreviewId={playingPreviewId}
            onTogglePreview={onTogglePreview}
            onAnalyze={onAnalyzeVoiceover}
            onApply={onApplyVoiceEnhancement}
            onSetPreviewMode={onSetVoicePreviewMode}
            onResetOriginal={onResetVoiceOriginal}
          />
        </CollapsibleSection>
      )}

      {/* Direct Voice Recording */}
      <CollapsibleSection title="Record Voiceover" icon={<Mic size={13} />}>
        <VoiceRecorder
          isSupported={recorder.isSupported}
          devices={recorder.devices}
          selectedDeviceId={recorder.selectedDeviceId}
          status={recorder.status}
          scope={recorder.scope}
          countdown={recorder.countdown}
          micLevel={recorder.micLevel}
          elapsedSeconds={recorder.elapsedSeconds}
          errorMessage={recorder.errorMessage}
          muteStudioAudio={recorder.muteStudioAudio}
          syncAnimation={recorder.syncAnimation}
          lastTake={recorder.lastTake}
          previewPlayingId={playingPreviewId}
          onSelectDevice={recorder.setSelectedDeviceId}
          onRefreshDevices={recorder.refreshDevices}
          onScopeChange={recorder.setScope}
          onMuteStudioChange={recorder.setMuteStudioAudio}
          onSyncAnimationChange={recorder.setSyncAnimation}
          onStart={recorder.startRecording}
          onPause={recorder.pauseRecording}
          onResume={recorder.resumeRecording}
          onStop={recorder.stopRecording}
          onDiscard={recorder.discardLastTake}
          onDownload={recorder.downloadLastTake}
          onTogglePreview={onTogglePreview}
          onSaveTake={onSaveRecordedTake}
        />
      </CollapsibleSection>

      {/* Upload Voiceover & Uploaded Clips */}
      <CollapsibleSection
        title="Voiceover Clips"
        icon={<Layers size={13} />}
        summary={String(project.voiceoverClips.length)}
      >
        <AudioUploader
          label="Upload Voice Recording"
          onUploadFile={onUploadVoiceover}
        />

        {project.voiceoverClips.length > 0 && (
          <div className="audio-clip-cards">
            {project.voiceoverClips.map((clip) => {
              const asset = assets[clip.assetId];
              const playable = getClipPlayableDuration(clip);
              const isSelected = selectedVoiceClip?.id === clip.id;
              return (
                <div
                  key={clip.id}
                  className={`audio-clip-inspector ${
                    isSelected ? 'is-selected' : ''
                  }`}
                >
                  <div className="audio-take-head">
                    <span className="audio-take-title" title={clip.name}>
                      {clip.name}
                    </span>
                    <span className="audio-mono">{playable.toFixed(1)}s</span>
                  </div>

                  {(asset?.waveformPeaks ?? clip.waveformPeaks) && (
                    <AudioWaveform
                      peaks={asset?.waveformPeaks ?? clip.waveformPeaks ?? []}
                      height={26}
                      trimStartRatio={
                        clip.trimStart / Math.max(0.1, clip.sourceDuration)
                      }
                      trimEndRatio={
                        clip.trimEnd / Math.max(0.1, clip.sourceDuration)
                      }
                    />
                  )}

                  <div className="audio-mini-grid">
                    <label>
                      <span>Start (s)</span>
                      <input
                        type="number"
                        min={0}
                        step={0.1}
                        value={Number(clip.startTime.toFixed(2))}
                        onChange={(e) =>
                          onUpdateVoiceover(clip.id, {
                            startTime: Math.max(0, Number(e.target.value)),
                          })
                        }
                      />
                    </label>
                    <label>
                      <span>Trim In (s)</span>
                      <input
                        type="number"
                        min={0}
                        max={Math.max(0, clip.sourceDuration - clip.trimEnd - 0.1)}
                        step={0.1}
                        value={Number(clip.trimStart.toFixed(2))}
                        onChange={(e) =>
                          onUpdateVoiceover(clip.id, {
                            trimStart: Math.max(0, Number(e.target.value)),
                          })
                        }
                      />
                    </label>
                    <label>
                      <span>Trim Out (s)</span>
                      <input
                        type="number"
                        min={0}
                        max={Math.max(0, clip.sourceDuration - clip.trimStart - 0.1)}
                        step={0.1}
                        value={Number(clip.trimEnd.toFixed(2))}
                        onChange={(e) =>
                          onUpdateVoiceover(clip.id, {
                            trimEnd: Math.max(0, Number(e.target.value)),
                          })
                        }
                      />
                    </label>
                    <label>
                      <span>Volume</span>
                      <input
                        type="number"
                        min={0}
                        max={1}
                        step={0.05}
                        value={Number(clip.volume.toFixed(2))}
                        onChange={(e) =>
                          onUpdateVoiceover(clip.id, {
                            volume: Math.max(0, Math.min(1, Number(e.target.value))),
                          })
                        }
                      />
                    </label>
                    <label>
                      <span>Fade In (s)</span>
                      <input
                        type="number"
                        min={0}
                        max={3}
                        step={0.05}
                        value={Number(clip.fadeIn.toFixed(2))}
                        onChange={(e) =>
                          onUpdateVoiceover(clip.id, {
                            fadeIn: Math.max(0, Number(e.target.value)),
                          })
                        }
                      />
                    </label>
                    <label>
                      <span>Fade Out (s)</span>
                      <input
                        type="number"
                        min={0}
                        max={3}
                        step={0.05}
                        value={Number(clip.fadeOut.toFixed(2))}
                        onChange={(e) =>
                          onUpdateVoiceover(clip.id, {
                            fadeOut: Math.max(0, Number(e.target.value)),
                          })
                        }
                      />
                    </label>
                  </div>

                  <div className="audio-clip-footer-btns">
                    {activeScene && !clip.isPreset && (
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={() =>
                          onMatchSceneToClip(activeScene.id, clip.id)
                        }
                        style={{ flex: 1 }}
                      >
                        Match {activeScene.title}
                      </Button>
                    )}

                    <AudioUploader
                      label="Replace"
                      acceptNote=""
                      onUploadFile={(file) => onReplaceVoiceover(clip.id, file)}
                    />

                    <Button
                      variant="ghost"
                      size="icon"
                      aria-label={`Delete ${clip.name}`}
                      onClick={() => onDeleteVoiceover(clip.id)}
                    >
                      <Trash2 size={13} />
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </CollapsibleSection>

      {/* Selected SFX Inspector (when an SFX clip is selected) */}
      {selectedSfxClip && (
        <CollapsibleSection
          title={`Selected SFX · ${selectedSfxClip.name}`}
          icon={<Sparkles size={13} />}
        >
          <div className="audio-mini-grid">
            <label>
              <span>Start (s)</span>
              <input
                type="number"
                min={0}
                step={0.05}
                value={Number(selectedSfxClip.startTime.toFixed(2))}
                onChange={(e) =>
                  onUpdateSfx(selectedSfxClip.id, {
                    startTime: Math.max(0, Number(e.target.value)),
                  })
                }
              />
            </label>
            <label>
              <span>Volume</span>
              <input
                type="number"
                min={0}
                max={1}
                step={0.05}
                value={Number(selectedSfxClip.volume.toFixed(2))}
                onChange={(e) =>
                  onUpdateSfx(selectedSfxClip.id, {
                    volume: Math.max(0, Math.min(1, Number(e.target.value))),
                  })
                }
              />
            </label>
          </div>
          <Button
            variant="secondary"
            size="sm"
            onClick={() => onDeleteSfx(selectedSfxClip.id)}
          >
            <Trash2 size={12} />
            <span>Remove SFX Clip</span>
          </Button>
        </CollapsibleSection>
      )}

      {/* Sound Effects Library */}
      <CollapsibleSection
        title="Sound Effects Library"
        icon={<Sparkles size={13} />}
        defaultOpen={false}
      >
        <SoundEffectsLibrary
          playingId={playingPreviewId}
          onPreview={onTogglePreview}
          onAddAtPlayhead={onAddSfxAtPlayhead}
          onResetPresets={onResetPresets}
        />
      </CollapsibleSection>

      {/* Background Music */}
      <CollapsibleSection
        title="Background Music"
        icon={<Music size={13} />}
        summary={project.musicEnabled ? 'On' : 'Off'}
        defaultOpen={false}
      >
        <div className="studio-field-row">
          <span className="studio-field-label">Enable Background Music</span>
          <Switch
            ariaLabel="Enable background music"
            checked={project.musicEnabled}
            onChange={(checked) => {
              if (checked && !project.musicClip) {
                onEnableBuiltinMusic();
              } else {
                onToggleMusicEnabled(checked);
              }
            }}
          />
        </div>

        <AudioUploader
          label="Upload Background Music"
          onUploadFile={onUploadMusic}
        />

        <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginTop: 4 }}>
          <span className="studio-field-label" style={{ fontSize: 11.5 }}>
            Built-in Music Tracks (loops &amp; exports with video)
          </span>
          {BUILTIN_MUSIC_LIBRARY.map((track) => {
            const isSelected = project.musicClip?.assetId === track.id;
            const isPrev = playingPreviewId === `bgm-${track.id}`;
            return (
              <div
                key={track.id}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 8,
                  padding: '7px 9px',
                  borderRadius: 8,
                  border: isSelected
                    ? '1px solid var(--accent)'
                    : '1px solid var(--border)',
                  background: isSelected
                    ? 'rgba(139,92,246,0.08)'
                    : 'var(--bg-secondary)',
                }}
              >
                <button
                  type="button"
                  onClick={() => onTogglePreview(`bgm-${track.id}`, track.src)}
                  aria-label={`${isPrev ? 'Stop' : 'Preview'} ${track.name}`}
                  className="mixer-clip-mini-btn"
                  style={{ flexShrink: 0 }}
                >
                  {isPrev ? <Square size={10} /> : <Play size={10} />}
                </button>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div
                    style={{
                      fontSize: 12,
                      fontWeight: 600,
                      color: 'var(--text-primary)',
                      whiteSpace: 'nowrap',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                    }}
                  >
                    {track.name}
                  </div>
                  <div style={{ fontSize: 10.5, color: 'var(--text-secondary)' }}>
                    {track.mood} · {track.durationSeconds}s loop
                  </div>
                </div>
                <Button
                  variant={isSelected ? 'primary' : 'secondary'}
                  size="sm"
                  onClick={() => onEnableBuiltinMusic(track.id)}
                  style={{ padding: '4px 10px', fontSize: 11 }}
                >
                  {isSelected ? 'Active' : 'Use'}
                </Button>
              </div>
            );
          })}
        </div>

        {project.musicClip && (
          <div className="audio-clip-inspector">
            <div className="audio-take-head">
              <span className="audio-take-title" title={project.musicClip.name}>
                {project.musicClip.name}
              </span>
              <Button
                variant="ghost"
                size="icon"
                aria-label="Remove background music"
                onClick={onDeleteMusic}
              >
                <Trash2 size={12} />
              </Button>
            </div>

            <div className="studio-field-row">
              <span className="studio-field-label">Loop Track</span>
              <Switch
                ariaLabel="Loop background music"
                checked={project.musicClip.loop}
                onChange={(loop) => onUpdateMusic({ loop })}
              />
            </div>

            <div className="studio-field-row">
              <span className="studio-field-label">Duck during Voiceover</span>
              <Switch
                ariaLabel="Lower music volume during voiceover"
                checked={project.musicClip.duckDuringVoiceover}
                onChange={(duckDuringVoiceover) =>
                  onUpdateMusic({ duckDuringVoiceover })
                }
              />
            </div>

            <div className="audio-mini-grid">
              <label>
                <span>Volume</span>
                <input
                  type="number"
                  min={0}
                  max={1}
                  step={0.05}
                  value={Number(project.musicClip.volume.toFixed(2))}
                  onChange={(e) =>
                    onUpdateMusic({
                      volume: Math.max(0, Math.min(1, Number(e.target.value))),
                    })
                  }
                />
              </label>
              <label>
                <span>Fade In (s)</span>
                <input
                  type="number"
                  min={0}
                  max={5}
                  step={0.1}
                  value={Number(project.musicClip.fadeIn.toFixed(2))}
                  onChange={(e) =>
                    onUpdateMusic({ fadeIn: Math.max(0, Number(e.target.value)) })
                  }
                />
              </label>
              <label>
                <span>Fade Out (s)</span>
                <input
                  type="number"
                  min={0}
                  max={5}
                  step={0.1}
                  value={Number(project.musicClip.fadeOut.toFixed(2))}
                  onChange={(e) =>
                    onUpdateMusic({
                      fadeOut: Math.max(0, Number(e.target.value)),
                    })
                  }
                />
              </label>
              <label>
                <span>Trim In (s)</span>
                <input
                  type="number"
                  min={0}
                  max={Math.max(0, project.musicClip.sourceDuration - 0.5)}
                  step={0.1}
                  value={Number(project.musicClip.trimStart.toFixed(2))}
                  onChange={(e) =>
                    onUpdateMusic({
                      trimStart: Math.max(0, Number(e.target.value)),
                    })
                  }
                />
              </label>
            </div>
          </div>
        )}
      </CollapsibleSection>

      {/* Voice-First Scene Duration Adjustment */}
      <CollapsibleSection
        title="Scene Timing (Voice-First)"
        icon={<Clock size={13} />}
        defaultOpen={false}
      >
        <p className="studio-note">
          Adjust scene durations to match narration without editing source code.
        </p>

        <div className="audio-scene-durations">
          {effectiveScenes.map((scene, idx) => (
            <div key={scene.id} className="audio-scene-dur-row">
              <span className="audio-scene-dur-name">
                {idx + 1}. {scene.title}
              </span>
              <input
                type="number"
                min={1}
                max={120}
                step={0.5}
                aria-label={`${scene.title} duration in seconds`}
                value={scene.duration}
                onChange={(e) =>
                  onSetSceneDuration(
                    scene.id,
                    Math.max(1, Number(e.target.value)),
                  )
                }
                className="audio-dur-input"
              />
              <span className="audio-mono">s</span>
            </div>
          ))}
        </div>

        {hasDurationOverrides && (
          <Button
            variant="ghost"
            size="sm"
            onClick={onResetSceneDurations}
            style={{ width: '100%' }}
          >
            <RefreshCw size={12} />
            <span>Reset Scene Durations</span>
          </Button>
        )}
      </CollapsibleSection>
    </div>
  );
}
