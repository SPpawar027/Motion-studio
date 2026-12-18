import {
  Check,
  Download,
  Headphones,
  Mic,
  Pause,
  Play,
  RefreshCw,
  RotateCcw,
  Square,
  Trash2,
} from 'lucide-react';
import type { RecordedTake, RecordingScope, RecordingStatus } from '../../hooks/useVoiceRecorder';
import type { MicrophoneDeviceOption } from '../../services/audio/recordingService';
import { Button } from '../ui/Button';
import { SegmentedControl } from '../ui/SegmentedControl';
import { Switch } from '../ui/Switch';
import { AudioWaveform } from './AudioWaveform';

export interface VoiceRecorderProps {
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
  previewPlayingId: string | null;
  onSelectDevice: (id: string) => void;
  onRefreshDevices: () => void;
  onScopeChange: (scope: RecordingScope) => void;
  onMuteStudioChange: (value: boolean) => void;
  onSyncAnimationChange: (value: boolean) => void;
  onStart: () => void;
  onPause: () => void;
  onResume: () => void;
  onStop: () => void;
  onDiscard: () => void;
  onDownload: () => void;
  onTogglePreview: (id: string, url: string) => void;
  onSaveTake: (take: RecordedTake, matchSceneDuration: boolean) => void;
}

function formatSec(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  const tenths = Math.floor((sec * 10) % 10);
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}.${tenths}`;
}

export function VoiceRecorder({
  isSupported,
  devices,
  selectedDeviceId,
  status,
  scope,
  countdown,
  micLevel,
  elapsedSeconds,
  errorMessage,
  muteStudioAudio,
  syncAnimation,
  lastTake,
  previewPlayingId,
  onSelectDevice,
  onRefreshDevices,
  onScopeChange,
  onMuteStudioChange,
  onSyncAnimationChange,
  onStart,
  onPause,
  onResume,
  onStop,
  onDiscard,
  onDownload,
  onTogglePreview,
  onSaveTake,
}: VoiceRecorderProps) {
  const isBusy =
    status === 'requesting' ||
    status === 'countdown' ||
    status === 'recording' ||
    status === 'paused' ||
    status === 'processing';

  return (
    <div className="audio-recorder">
      {!isSupported && (
        <p className="audio-error-banner">
          Browser microphone recording is unavailable here. Use Audio Upload
          below instead.
        </p>
      )}

      {/* Microphone device picker */}
      <div className="audio-mic-row">
        <select
          aria-label="Microphone device"
          value={selectedDeviceId}
          disabled={isBusy}
          onChange={(e) => onSelectDevice(e.target.value)}
          className="audio-select"
        >
          {devices.length === 0 ? (
            <option value="">Default Microphone</option>
          ) : (
            devices.map((dev) => (
              <option key={dev.deviceId} value={dev.deviceId}>
                {dev.label}
              </option>
            ))
          )}
        </select>

        <Button
          variant="ghost"
          size="icon"
          disabled={isBusy}
          aria-label="Refresh microphones"
          onClick={onRefreshDevices}
        >
          <RefreshCw size={13} />
        </Button>
      </div>

      {/* Scope & Sync Options */}
      <SegmentedControl<RecordingScope>
        ariaLabel="Recording scope"
        value={scope}
        disabled={isBusy}
        options={[
          { value: 'scene', label: 'Current Scene' },
          { value: 'complete', label: 'Complete Video' },
        ]}
        onChange={onScopeChange}
      />

      <div className="studio-field-row">
        <span className="studio-field-label">Sync animation playback</span>
        <Switch
          ariaLabel="Sync animation playback while recording"
          checked={syncAnimation}
          disabled={isBusy}
          onChange={onSyncAnimationChange}
        />
      </div>

      <div className="studio-field-row">
        <span className="studio-field-label">Mute speakers while recording</span>
        <Switch
          ariaLabel="Mute studio audio while recording"
          checked={muteStudioAudio}
          disabled={isBusy}
          onChange={onMuteStudioChange}
        />
      </div>

      <div className="audio-tip-inline">
        <Headphones size={12} />
        <span>Use headphones to keep music &amp; SFX out of your mic.</span>
      </div>

      {/* Live Mic Meter & Duration */}
      <div className="audio-meter-card">
        <div className="audio-meter-top">
          <div className="audio-rec-status">
            <span
              className={`audio-rec-dot ${
                status === 'recording' ? 'is-live' : ''
              }`}
            />
            <span>
              {status === 'countdown' && countdown !== null
                ? `Starting in ${countdown}...`
                : status === 'recording'
                  ? 'Recording'
                  : status === 'paused'
                    ? 'Paused'
                    : status === 'requesting'
                      ? 'Requesting mic...'
                      : status === 'processing'
                        ? 'Analyzing waveform...'
                        : 'Ready'}
            </span>
          </div>
          <span className="audio-mono">{formatSec(elapsedSeconds)}</span>
        </div>

        <div className="audio-level-track">
          <div
            className="audio-level-fill"
            style={{ width: `${Math.round(micLevel * 100)}%` }}
          />
        </div>
      </div>

      {errorMessage && <p className="audio-error-banner">{errorMessage}</p>}

      {/* Transport Buttons */}
      <div className="audio-rec-actions">
        {(status === 'idle' || status === 'ready' || status === 'error') && (
          <Button
            variant="primary"
            size="sm"
            disabled={!isSupported}
            onClick={onStart}
            style={{ flex: 1 }}
          >
            <Mic size={13} />
            <span>{lastTake ? 'Re-record' : 'Record (3s Countdown)'}</span>
          </Button>
        )}

        {status === 'recording' && (
          <>
            <Button
              variant="secondary"
              size="sm"
              onClick={onPause}
              style={{ flex: 1 }}
            >
              <Pause size={13} />
              <span>Pause</span>
            </Button>
            <Button
              variant="primary"
              size="sm"
              onClick={onStop}
              style={{ flex: 1 }}
            >
              <Square size={12} />
              <span>Stop</span>
            </Button>
          </>
        )}

        {status === 'paused' && (
          <>
            <Button
              variant="secondary"
              size="sm"
              onClick={onResume}
              style={{ flex: 1 }}
            >
              <Play size={13} />
              <span>Resume</span>
            </Button>
            <Button
              variant="primary"
              size="sm"
              onClick={onStop}
              style={{ flex: 1 }}
            >
              <Square size={12} />
              <span>Stop</span>
            </Button>
          </>
        )}

        {status === 'countdown' && (
          <Button
            variant="secondary"
            size="sm"
            onClick={onStop}
            style={{ flex: 1 }}
          >
            Cancel Countdown
          </Button>
        )}
      </div>

      {/* Recorded Take Preview & Save */}
      {lastTake && status === 'ready' && (
        <div className="audio-take-card">
          <div className="audio-take-head">
            <span className="audio-take-title">Recorded Take</span>
            <span className="audio-mono">
              {lastTake.durationSeconds.toFixed(1)}s
            </span>
          </div>

          <AudioWaveform peaks={lastTake.waveformPeaks} height={32} />

          <div className="audio-take-buttons">
            <Button
              variant="secondary"
              size="icon"
              aria-label="Preview recorded take"
              onClick={() => onTogglePreview('recorded-take', lastTake.url)}
            >
              {previewPlayingId === 'recorded-take' ? (
                <Square size={12} />
              ) : (
                <Play size={12} />
              )}
            </Button>

            <Button
              variant="ghost"
              size="icon"
              aria-label="Download recording"
              onClick={onDownload}
            >
              <Download size={13} />
            </Button>

            <Button
              variant="ghost"
              size="icon"
              aria-label="Re-record"
              onClick={onStart}
            >
              <RotateCcw size={13} />
            </Button>

            <Button
              variant="ghost"
              size="icon"
              aria-label="Delete recording"
              onClick={onDiscard}
            >
              <Trash2 size={13} />
            </Button>
          </div>

          <div className="audio-save-stack">
            <Button
              variant="primary"
              size="sm"
              onClick={() => onSaveTake(lastTake, false)}
              style={{ width: '100%' }}
            >
              <Check size={13} />
              <span>Add to Voiceover Track</span>
            </Button>
            {scope === 'scene' && (
              <Button
                variant="secondary"
                size="sm"
                onClick={() => onSaveTake(lastTake, true)}
                style={{ width: '100%' }}
              >
                <span>Add &amp; Match Scene Duration</span>
              </Button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
