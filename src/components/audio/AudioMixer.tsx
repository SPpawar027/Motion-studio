import {
  ChevronDown,
  ChevronUp,
  Eye,
  EyeOff,
  Play,
  RotateCcw,
  ShieldCheck,
  Sliders,
  Square,
  Trash2,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { useState } from 'react';
import type { AudioMeterSnapshot } from '../../services/audio/audioProcessing';
import type {
  AudioDuckingSettings,
  AudioTrackId,
  AudioTrackSettings,
  BackgroundMusicClip,
  MasterMixerSettings,
  SoundEffectClip,
  VoiceoverClip,
} from '../../types/audio';
import { Button } from '../ui/Button';
import { Switch } from '../ui/Switch';
import { Tooltip } from '../ui/Tooltip';

export interface AudioMixerProps {
  master: MasterMixerSettings;
  ducking: AudioDuckingSettings;
  tracks: Record<AudioTrackId, AudioTrackSettings>;
  meters: AudioMeterSnapshot;
  voiceoverClips: VoiceoverClip[];
  sfxClips: SoundEffectClip[];
  musicClip: BackgroundMusicClip | null;
  musicEnabled: boolean;
  playingPreviewId: string | null;
  onUpdateMaster: (patch: Partial<MasterMixerSettings>) => void;
  onUpdateDucking: (patch: Partial<AudioDuckingSettings>) => void;
  onUpdateTrack: (
    trackId: AudioTrackId,
    patch: Partial<AudioTrackSettings>,
  ) => void;
  onToggleTrackSolo: (trackId: AudioTrackId) => void;
  onResetTrackLevel: (trackId: AudioTrackId) => void;
  onResetAllLevels: () => void;
  onUpdateVoiceover: (clipId: string, patch: Partial<VoiceoverClip>) => void;
  onUpdateSfx: (clipId: string, patch: Partial<SoundEffectClip>) => void;
  onDeleteSfx: (clipId: string) => void;
  onUpdateMusic: (patch: Partial<BackgroundMusicClip>) => void;
  onTogglePreview: (id: string, src: string) => void;
}

const TRACK_LABELS: { id: AudioTrackId; label: string; defaultPct: string }[] = [
  { id: 'voiceover', label: 'Voiceover', defaultPct: '100%' },
  { id: 'sfx', label: 'Sound Effects', defaultPct: '30%' },
  { id: 'music', label: 'Background Music', defaultPct: '10%' },
];

function LevelMeterBar({
  level,
  clipping = false,
}: {
  level: number;
  clipping?: boolean;
}) {
  const pct = Math.min(100, Math.round(level * 100));
  return (
    <div className="audio-meter-bar" aria-hidden="true">
      <div
        className={`audio-meter-bar-fill ${clipping ? 'is-clipping' : ''}`}
        style={{ width: `${pct}%` }}
      />
    </div>
  );
}

export function AudioMixer({
  master,
  ducking,
  tracks,
  meters,
  voiceoverClips,
  sfxClips,
  musicClip,
  musicEnabled,
  playingPreviewId,
  onUpdateMaster,
  onUpdateDucking,
  onUpdateTrack,
  onToggleTrackSolo,
  onResetTrackLevel,
  onResetAllLevels,
  onUpdateVoiceover,
  onUpdateSfx,
  onDeleteSfx,
  onUpdateMusic,
  onTogglePreview,
}: AudioMixerProps) {
  const [showDucking, setShowDucking] = useState(false);
  const [showClipLevels, setShowClipLevels] = useState(false);
  const [clipFilter, setClipFilter] = useState<'sfx' | 'voiceover' | 'music'>('sfx');

  const masterPct = Math.round(master.volume * 100);
  const anySolo = Object.values(tracks).some((t) => Boolean(t.solo));

  return (
    <div className="audio-mixer-list">
      {/* Level 1: Master Bus Controls */}
      <div className="mixer-master-card">
        <div className="audio-mixer-head">
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <span className="audio-mixer-name" style={{ fontWeight: 700 }}>
              Master Output
            </span>
            {meters.isClipping && (
              <span className="mixer-clip-badge">CLIP</span>
            )}
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <span className="audio-mono">
              {master.muted ? 'Muted' : `${masterPct}%`}
            </span>
            <Tooltip label="Reset All Audio Levels">
              <Button
                variant="ghost"
                size="icon"
                aria-label="Reset all audio levels"
                onClick={onResetAllLevels}
              >
                <RotateCcw size={12} />
              </Button>
            </Tooltip>
          </div>
        </div>

        <div className="audio-mixer-controls">
          <Button
            variant={master.muted ? 'secondary' : 'ghost'}
            size="icon"
            aria-label={master.muted ? 'Unmute Master' : 'Mute Master'}
            onClick={() => onUpdateMaster({ muted: !master.muted })}
          >
            {master.muted ? (
              <VolumeX size={14} color="var(--danger)" />
            ) : (
              <Volume2 size={14} />
            )}
          </Button>
          <input
            type="range"
            min={0}
            max={1.2}
            step={0.01}
            aria-label="Master output volume"
            value={master.volume}
            onChange={(e) =>
              onUpdateMaster({ volume: Number(e.target.value), muted: false })
            }
            className="audio-slider"
          />
        </div>

        <LevelMeterBar level={meters.master} clipping={meters.isClipping} />

        <div className="studio-field-row" style={{ marginTop: 2 }}>
          <span
            className="studio-field-label"
            style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}
          >
            <ShieldCheck size={12} color="var(--accent)" />
            Master Limiter (Anti-Clip)
          </span>
          <Switch
            ariaLabel="Master safety limiter"
            checked={master.limiterEnabled}
            onChange={(limiterEnabled) => onUpdateMaster({ limiterEnabled })}
          />
        </div>
      </div>

      {/* Level 2: Track Channels */}
      {TRACK_LABELS.map((item) => {
        const track = tracks[item.id];
        const pct = Math.round(track.volume * 100);
        const dimmedBySolo = anySolo && !track.solo;
        return (
          <div
            key={item.id}
            className="audio-mixer-row"
            style={{ opacity: dimmedBySolo ? 0.55 : 1 }}
          >
            <div className="audio-mixer-head">
              <span className="audio-mixer-name">
                {item.label}{' '}
                <span className="audio-mono" style={{ fontSize: 10 }}>
                  (def {item.defaultPct})
                </span>
              </span>
              <span className="audio-mono">
                {track.muted ? 'Muted' : `${pct}%`}
              </span>
            </div>

            <div className="audio-mixer-controls">
              <Tooltip label={track.muted ? 'Unmute Track' : 'Mute Track'}>
                <Button
                  variant={track.muted ? 'secondary' : 'ghost'}
                  size="icon"
                  aria-label={`${track.muted ? 'Unmute' : 'Mute'} ${item.label}`}
                  onClick={() =>
                    onUpdateTrack(item.id, { muted: !track.muted })
                  }
                >
                  {track.muted ? (
                    <VolumeX size={13} color="var(--danger)" />
                  ) : (
                    <Volume2 size={13} />
                  )}
                </Button>
              </Tooltip>

              <Tooltip label={track.solo ? 'Unsolo Track' : 'Solo Track'}>
                <button
                  type="button"
                  aria-label={`Solo ${item.label}`}
                  aria-pressed={Boolean(track.solo)}
                  className={`mixer-solo-btn ${track.solo ? 'is-active' : ''}`}
                  onClick={() => onToggleTrackSolo(item.id)}
                >
                  S
                </button>
              </Tooltip>

              <input
                type="range"
                min={0}
                max={1}
                step={0.01}
                aria-label={`${item.label} volume`}
                value={track.volume}
                onChange={(e) =>
                  onUpdateTrack(item.id, {
                    volume: Number(e.target.value),
                    muted: false,
                  })
                }
                className="audio-slider"
              />

              <Tooltip label={`Reset ${item.label} to ${item.defaultPct}`}>
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label={`Reset ${item.label}`}
                  onClick={() => onResetTrackLevel(item.id)}
                >
                  <RotateCcw size={12} />
                </Button>
              </Tooltip>

              <Tooltip
                label={track.visible ? 'Hide Track in Timeline' : 'Show Track'}
              >
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label={`Toggle ${item.label} timeline visibility`}
                  onClick={() =>
                    onUpdateTrack(item.id, { visible: !track.visible })
                  }
                >
                  {track.visible ? <Eye size={13} /> : <EyeOff size={13} />}
                </Button>
              </Tooltip>
            </div>

            <LevelMeterBar level={meters[item.id]} />
          </div>
        );
      })}

      {/* Automatic Ducking Sub-drawer */}
      <div className="mixer-subdrawer">
        <button
          type="button"
          className="mixer-subdrawer-btn"
          onClick={() => setShowDucking((p) => !p)}
        >
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
            <Sliders size={12} />
            Auto Ducking ({ducking.enabled ? 'On' : 'Off'})
          </span>
          {showDucking ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
        </button>

        {showDucking && (
          <div className="mixer-subdrawer-body">
            <div className="studio-field-row">
              <span className="studio-field-label">Duck during narration</span>
              <Switch
                ariaLabel="Enable automatic voiceover ducking"
                checked={ducking.enabled}
                onChange={(enabled) => onUpdateDucking({ enabled })}
              />
            </div>

            <label className="mixer-slider-label">
              <div className="audio-mixer-head">
                <span>Music Ducking</span>
                <span className="audio-mono">
                  -{Math.round(ducking.musicDuckAmount * 100)}%
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={0.9}
                step={0.05}
                disabled={!ducking.enabled}
                value={ducking.musicDuckAmount}
                onChange={(e) =>
                  onUpdateDucking({ musicDuckAmount: Number(e.target.value) })
                }
                className="audio-slider"
              />
            </label>

            <div className="studio-field-row">
              <span className="studio-field-label">Duck loud SFX</span>
              <Switch
                ariaLabel="Duck loud SFX during voiceover"
                checked={ducking.sfxDuckDuringVoice}
                disabled={!ducking.enabled}
                onChange={(sfxDuckDuringVoice) =>
                  onUpdateDucking({ sfxDuckDuringVoice })
                }
              />
            </div>
          </div>
        )}
      </div>

      {/* Level 3: Individual Clip Volume & Mute Mixer */}
      <div className="mixer-subdrawer">
        <button
          type="button"
          className="mixer-subdrawer-btn"
          onClick={() => setShowClipLevels((p) => !p)}
        >
          <span>
            Clip Levels ({voiceoverClips.length + sfxClips.length + (musicClip ? 1 : 0)})
          </span>
          {showClipLevels ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
        </button>

        {showClipLevels && (
          <div className="mixer-subdrawer-body">
            <div className="audio-sfx-cats">
              {(['sfx', 'voiceover', 'music'] as const).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  className={`audio-sfx-cat-btn ${
                    clipFilter === tab ? 'is-active' : ''
                  }`}
                  onClick={() => setClipFilter(tab)}
                >
                  {tab === 'sfx' ? `SFX (${sfxClips.length})` : tab === 'voiceover' ? `Voice (${voiceoverClips.length})` : 'Music'}
                </button>
              ))}
            </div>

            <div className="mixer-clip-list">
              {clipFilter === 'sfx' &&
                sfxClips.map((clip) => {
                  const previewing = playingPreviewId === `mix-${clip.id}`;
                  return (
                    <div key={clip.id} className="mixer-clip-row">
                      <div className="mixer-clip-top">
                        <button
                          type="button"
                          className="mixer-clip-mini-btn"
                          aria-label={`Preview ${clip.name}`}
                          onClick={() => onTogglePreview(`mix-${clip.id}`, clip.src)}
                        >
                          {previewing ? <Square size={10} /> : <Play size={10} />}
                        </button>
                        <span className="mixer-clip-name" title={clip.name}>
                          {clip.name} @ {clip.startTime.toFixed(1)}s
                        </span>
                        <span className="audio-mono">
                          {clip.muted ? 'M' : `${Math.round(clip.volume * 100)}%`}
                        </span>
                        <button
                          type="button"
                          className="mixer-clip-mini-btn"
                          aria-label={clip.muted ? `Unmute ${clip.name}` : `Mute ${clip.name}`}
                          onClick={() =>
                            onUpdateSfx(clip.id, { muted: !clip.muted })
                          }
                        >
                          {clip.muted ? (
                            <VolumeX size={11} color="var(--danger)" />
                          ) : (
                            <Volume2 size={11} />
                          )}
                        </button>
                        <button
                          type="button"
                          className="mixer-clip-mini-btn"
                          aria-label={`Delete ${clip.name}`}
                          onClick={() => onDeleteSfx(clip.id)}
                        >
                          <Trash2 size={11} />
                        </button>
                      </div>
                      <input
                        type="range"
                        min={0}
                        max={1}
                        step={0.02}
                        aria-label={`${clip.name} clip volume`}
                        value={clip.volume}
                        onChange={(e) =>
                          onUpdateSfx(clip.id, {
                            volume: Number(e.target.value),
                            muted: false,
                          })
                        }
                        className="audio-slider"
                      />
                    </div>
                  );
                })}

              {clipFilter === 'voiceover' &&
                voiceoverClips.map((clip) => (
                  <div key={clip.id} className="mixer-clip-row">
                    <div className="mixer-clip-top">
                      <span className="mixer-clip-name" title={clip.name}>
                        {clip.name}
                      </span>
                      <span className="audio-mono">
                        {clip.muted ? 'M' : `${Math.round(clip.volume * 100)}%`}
                      </span>
                      <button
                        type="button"
                        className="mixer-clip-mini-btn"
                        aria-label={clip.muted ? `Unmute ${clip.name}` : `Mute ${clip.name}`}
                        onClick={() =>
                          onUpdateVoiceover(clip.id, { muted: !clip.muted })
                        }
                      >
                        {clip.muted ? (
                          <VolumeX size={11} color="var(--danger)" />
                        ) : (
                          <Volume2 size={11} />
                        )}
                      </button>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={1}
                      step={0.02}
                      aria-label={`${clip.name} volume`}
                      value={clip.volume}
                      onChange={(e) =>
                        onUpdateVoiceover(clip.id, {
                          volume: Number(e.target.value),
                          muted: false,
                        })
                      }
                      className="audio-slider"
                    />
                  </div>
                ))}

              {clipFilter === 'music' &&
                (musicClip ? (
                  <div className="mixer-clip-row">
                    <div className="mixer-clip-top">
                      <span className="mixer-clip-name">
                        {musicClip.name} ({musicEnabled ? 'Active' : 'Off'})
                      </span>
                      <span className="audio-mono">
                        {musicClip.muted
                          ? 'M'
                          : `${Math.round(musicClip.volume * 100)}%`}
                      </span>
                      <button
                        type="button"
                        className="mixer-clip-mini-btn"
                        aria-label={
                          musicClip.muted ? 'Unmute music clip' : 'Mute music clip'
                        }
                        onClick={() =>
                          onUpdateMusic({ muted: !musicClip.muted })
                        }
                      >
                        {musicClip.muted ? (
                          <VolumeX size={11} color="var(--danger)" />
                        ) : (
                          <Volume2 size={11} />
                        )}
                      </button>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={1}
                      step={0.02}
                      aria-label="Music clip volume"
                      value={musicClip.volume}
                      onChange={(e) =>
                        onUpdateMusic({
                          volume: Number(e.target.value),
                          muted: false,
                        })
                      }
                      className="audio-slider"
                    />
                  </div>
                ) : (
                  <p className="studio-note">No background music loaded.</p>
                ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
