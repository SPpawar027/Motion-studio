import { Eye, EyeOff, Volume2, VolumeX } from 'lucide-react';
import type { AudioTrackId, AudioTrackSettings } from '../../types/audio';
import { Button } from '../ui/Button';
import { Tooltip } from '../ui/Tooltip';

export interface AudioMixerProps {
  tracks: Record<AudioTrackId, AudioTrackSettings>;
  onUpdateTrack: (
    trackId: AudioTrackId,
    patch: Partial<AudioTrackSettings>,
  ) => void;
}

const TRACK_LABELS: { id: AudioTrackId; label: string }[] = [
  { id: 'voiceover', label: 'Voiceover' },
  { id: 'sfx', label: 'Sound Effects' },
  { id: 'music', label: 'Background Music' },
];

export function AudioMixer({ tracks, onUpdateTrack }: AudioMixerProps) {
  return (
    <div className="audio-mixer-list">
      {TRACK_LABELS.map((item) => {
        const track = tracks[item.id];
        const pct = Math.round(track.volume * 100);
        return (
          <div key={item.id} className="audio-mixer-row">
            <div className="audio-mixer-head">
              <span className="audio-mixer-name">{item.label}</span>
              <span className="audio-mono">{track.muted ? 'Muted' : `${pct}%`}</span>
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
          </div>
        );
      })}
    </div>
  );
}
