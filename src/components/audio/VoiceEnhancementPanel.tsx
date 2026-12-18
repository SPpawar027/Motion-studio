import { useState } from 'react';
import {
  AudioWaveform as WaveformIcon,
  Play,
  RotateCcw,
  Sparkles,
  Square,
} from 'lucide-react';
import {
  DEFAULT_VOICE_ENHANCEMENT_SETTINGS,
  SILENCE_PRESET_CONFIGS,
} from '../../services/audio/voiceEnhancement';
import type {
  SilenceRemovalPreset,
  VoiceAnalysisSummary,
  VoiceEnhancementSettings,
  VoiceoverClip,
} from '../../types/audio';
import { Button } from '../ui/Button';
import { SegmentedControl } from '../ui/SegmentedControl';
import { Switch } from '../ui/Switch';

export interface VoiceEnhancementPanelProps {
  clip: VoiceoverClip;
  clipPreviewUrl?: string;
  originalPreviewUrl?: string;
  playingPreviewId: string | null;
  onTogglePreview: (id: string, src: string) => void;
  onAnalyze: (
    clipId: string,
    settings: VoiceEnhancementSettings,
  ) => Promise<VoiceAnalysisSummary | null>;
  onApply: (
    clipId: string,
    settings: VoiceEnhancementSettings,
  ) => Promise<unknown>;
  onSetPreviewMode: (clipId: string, mode: 'enhanced' | 'original') => void;
  onResetOriginal: (clipId: string) => void;
}

export function VoiceEnhancementPanel({
  clip,
  clipPreviewUrl,
  originalPreviewUrl,
  playingPreviewId,
  onTogglePreview,
  onAnalyze,
  onApply,
  onSetPreviewMode,
  onResetOriginal,
}: VoiceEnhancementPanelProps) {
  const [settings, setSettings] = useState<VoiceEnhancementSettings>(() => ({
    ...DEFAULT_VOICE_ENHANCEMENT_SETTINGS,
    ...(clip.enhancementSettings ?? {}),
  }));
  const [busy, setBusy] = useState<'idle' | 'analyzing' | 'applying'>('idle');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const summary = clip.analysisSummary;
  const origDur =
    summary?.originalDuration ?? clip.originalDuration ?? clip.sourceDuration;
  const enhDur = clip.enhancementEnabled
    ? clip.sourceDuration
    : (summary?.enhancedDuration ?? clip.sourceDuration);
  const removedSec =
    summary?.silenceRemovedSeconds ??
    Math.max(0, Number((origDur - enhDur).toFixed(2)));

  const fillers = summary?.fillerCandidates ?? [];
  const activeUrl =
    clip.previewMode === 'original'
      ? (originalPreviewUrl ?? clipPreviewUrl)
      : clipPreviewUrl;
  const isPlayingAb = playingPreviewId === `vo-ab-${clip.id}`;

  const handleAnalyze = async () => {
    setErrorMsg(null);
    setBusy('analyzing');
    try {
      await onAnalyze(clip.id, settings);
    } catch (e) {
      setErrorMsg(e instanceof Error ? e.message : 'Analysis failed.');
    } finally {
      setBusy('idle');
    }
  };

  const handleApply = async () => {
    setErrorMsg(null);
    setBusy('applying');
    try {
      await onApply(clip.id, settings);
    } catch (e) {
      setErrorMsg(
        e instanceof Error ? e.message : 'Unable to process voiceover audio.',
      );
    } finally {
      setBusy('idle');
    }
  };

  return (
    <div className="voice-enhance-card">
      {/* Original vs Enhanced Stats Banner */}
      <div className="voice-enhance-stats">
        <div className="voice-stat-cell">
          <span>Original</span>
          <strong className="audio-mono">{origDur.toFixed(2)}s</strong>
        </div>
        <div className="voice-stat-cell">
          <span>Enhanced</span>
          <strong className="audio-mono" style={{ color: 'var(--accent)' }}>
            {enhDur.toFixed(2)}s
          </strong>
        </div>
        <div className="voice-stat-cell">
          <span>Silence Cut</span>
          <strong className="audio-mono">-{removedSec.toFixed(2)}s</strong>
        </div>
      </div>

      {/* Original vs Enhanced A/B Compare */}
      {clip.originalStaticSrc || clip.originalAssetId ? (
        <div className="voice-ab-row">
          <div style={{ flex: 1 }}>
            <SegmentedControl<'enhanced' | 'original'>
              ariaLabel="Compare enhanced vs original voiceover"
              value={clip.previewMode ?? (clip.enhancementEnabled ? 'enhanced' : 'original')}
              options={[
                { value: 'enhanced', label: 'Enhanced' },
                { value: 'original', label: 'Original' },
              ]}
              onChange={(mode) => onSetPreviewMode(clip.id, mode)}
            />
          </div>
          {activeUrl && (
            <Button
              variant="secondary"
              size="sm"
              aria-label="Listen to selected voiceover version"
              onClick={() => onTogglePreview(`vo-ab-${clip.id}`, activeUrl)}
            >
              {isPlayingAb ? <Square size={12} /> : <Play size={12} />}
              <span>{isPlayingAb ? 'Stop' : 'Listen'}</span>
            </Button>
          )}
        </div>
      ) : null}

      {/* Processing Toggles & Parameters */}
      <div className="studio-field-row">
        <span className="studio-field-label">Noise Reduction &amp; Gate</span>
        <Switch
          ariaLabel="Enable noise reduction"
          checked={settings.noiseReduction}
          onChange={(noiseReduction) =>
            setSettings((s) => ({ ...s, noiseReduction }))
          }
        />
      </div>

      <div className="studio-field-row">
        <span className="studio-field-label">Trim Long Silences</span>
        <Switch
          ariaLabel="Enable silence removal"
          checked={settings.silenceRemoval}
          onChange={(silenceRemoval) =>
            setSettings((s) => ({ ...s, silenceRemoval }))
          }
        />
      </div>

      {settings.silenceRemoval && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <div className="studio-field-row">
            <span className="studio-field-label">Safety Mode</span>
            <SegmentedControl<SilenceRemovalPreset>
              ariaLabel="Silence removal preset"
              fullWidth={false}
              value={settings.silencePreset ?? 'gentle'}
              options={[
                { value: 'gentle', label: 'Gentle' },
                { value: 'balanced', label: 'Balanced' },
                { value: 'custom', label: 'Custom' },
              ]}
              onChange={(preset) =>
                setSettings((s) =>
                  preset === 'custom'
                    ? { ...s, silencePreset: 'custom' }
                    : {
                        ...s,
                        silencePreset: preset,
                        ...SILENCE_PRESET_CONFIGS[preset],
                      },
                )
              }
            />
          </div>

          <div className="audio-mini-grid">
            <label>
              <span>Min Silence ({settings.minSilenceDurationSeconds.toFixed(2)}s)</span>
              <input
                type="range"
                min={0.5}
                max={1.5}
                step={0.05}
                value={settings.minSilenceDurationSeconds}
                onChange={(e) =>
                  setSettings((s) => ({
                    ...s,
                    silencePreset: 'custom',
                    minSilenceDurationSeconds: Number(e.target.value),
                  }))
                }
                className="audio-slider"
              />
            </label>
            <label>
              <span>Max Pause ({settings.maxPauseSeconds.toFixed(2)}s)</span>
              <input
                type="range"
                min={0.2}
                max={0.8}
                step={0.02}
                value={settings.maxPauseSeconds}
                onChange={(e) =>
                  setSettings((s) => ({
                    ...s,
                    silencePreset: 'custom',
                    maxPauseSeconds: Number(e.target.value),
                  }))
                }
                className="audio-slider"
              />
            </label>
            <label>
              <span>Before Word ({Math.round(settings.preSpeechBufferSeconds * 1000)}ms)</span>
              <input
                type="range"
                min={0.12}
                max={0.3}
                step={0.01}
                value={settings.preSpeechBufferSeconds}
                onChange={(e) =>
                  setSettings((s) => ({
                    ...s,
                    silencePreset: 'custom',
                    preSpeechBufferSeconds: Number(e.target.value),
                  }))
                }
                className="audio-slider"
              />
            </label>
            <label>
              <span>After Word ({Math.round(settings.postSpeechBufferSeconds * 1000)}ms)</span>
              <input
                type="range"
                min={0.1}
                max={0.25}
                step={0.01}
                value={settings.postSpeechBufferSeconds}
                onChange={(e) =>
                  setSettings((s) => ({
                    ...s,
                    silencePreset: 'custom',
                    postSpeechBufferSeconds: Number(e.target.value),
                  }))
                }
                className="audio-slider"
              />
            </label>
          </div>

          {(settings.silencePreset === 'custom') && (
            <div className="audio-mini-grid">
              <label>
                <span>Threshold ({settings.silenceThresholdOffsetDb} dB)</span>
                <input
                  type="range"
                  min={-32}
                  max={-12}
                  step={1}
                  value={settings.silenceThresholdOffsetDb}
                  onChange={(e) =>
                    setSettings((s) => ({
                      ...s,
                      silenceThresholdOffsetDb: Number(e.target.value),
                    }))
                  }
                  className="audio-slider"
                />
              </label>
              <label>
                <span>Crossfade ({Math.round(settings.crossfadeSeconds * 1000)}ms)</span>
                <input
                  type="range"
                  min={0.005}
                  max={0.015}
                  step={0.001}
                  value={settings.crossfadeSeconds}
                  onChange={(e) =>
                    setSettings((s) => ({
                      ...s,
                      crossfadeSeconds: Number(e.target.value),
                    }))
                  }
                  className="audio-slider"
                />
              </label>
            </div>
          )}

          {summary?.detectedCuts && summary.detectedCuts.length > 0 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
              <span className="studio-field-label" style={{ fontSize: 11 }}>
                Detected Cuts ({summary.detectedCuts.length}) — restore any to keep
              </span>
              {summary.detectedCuts.map((cut) => {
                const isRestored = (settings.restoredCutIds ?? []).includes(cut.id);
                return (
                  <div
                    key={cut.id}
                    className="studio-field-row"
                    style={{ fontSize: 11, padding: '4px 6px', borderRadius: 6, background: 'var(--bg-secondary)' }}
                  >
                    <span className="audio-mono">
                      {cut.start.toFixed(2)}s–{cut.end.toFixed(2)}s (-{cut.removedSeconds.toFixed(2)}s)
                    </span>
                    <button
                      type="button"
                      className="ui-btn ui-btn--secondary ui-btn--sm"
                      style={{ padding: '2px 8px', fontSize: 10 }}
                      onClick={() =>
                        setSettings((s) => {
                          const prev = s.restoredCutIds ?? [];
                          const next = prev.includes(cut.id)
                            ? prev.filter((id) => id !== cut.id)
                            : [...prev, cut.id];
                          return { ...s, restoredCutIds: next };
                        })
                      }
                    >
                      {isRestored ? 'Kept' : 'Restore'}
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      <div className="studio-field-row">
        <span className="studio-field-label">Loudness Normalization</span>
        <Switch
          ariaLabel="Enable voice normalization"
          checked={settings.normalization}
          onChange={(normalization) =>
            setSettings((s) => ({ ...s, normalization }))
          }
        />
      </div>

      <div className="studio-field-row">
        <span className="studio-field-label">Clarity EQ &amp; De-Esser</span>
        <Switch
          ariaLabel="Enable clarity EQ and de-esser"
          checked={settings.clarityEq && settings.deEss}
          onChange={(v) =>
            setSettings((s) => ({ ...s, clarityEq: v, deEss: v }))
          }
        />
      </div>

      <div className="studio-field-row">
        <span className="studio-field-label">Compression</span>
        <SegmentedControl<'off' | 'low' | 'medium' | 'high'>
          ariaLabel="Compression intensity"
          fullWidth={false}
          value={settings.compressionIntensity}
          options={[
            { value: 'off', label: 'Off' },
            { value: 'low', label: 'Low' },
            { value: 'medium', label: 'Med' },
            { value: 'high', label: 'High' },
          ]}
          onChange={(compressionIntensity) =>
            setSettings((s) => ({ ...s, compressionIntensity }))
          }
        />
      </div>

      <label className="mixer-slider-label">
        <div className="audio-mixer-head">
          <span>Pitch-Safe Pacing Speed</span>
          <span className="audio-mono">{settings.playbackRate.toFixed(2)}x</span>
        </div>
        <input
          type="range"
          min={0.9}
          max={1.15}
          step={0.01}
          value={settings.playbackRate}
          onChange={(e) =>
            setSettings((s) => ({
              ...s,
              playbackRate: Number(e.target.value),
            }))
          }
          className="audio-slider"
        />
      </label>

      {/* Filler-Word Review */}
      {fillers.length > 0 && (
        <div className="voice-filler-box">
          <span className="voice-filler-title">
            Filler-Word Review (Optional)
          </span>
          {fillers.map((f) => {
            const checked = settings.removedFillerIds.includes(f.id);
            return (
              <label key={f.id} className="voice-filler-row">
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() =>
                    setSettings((s) => ({
                      ...s,
                      removedFillerIds: checked
                        ? s.removedFillerIds.filter((x) => x !== f.id)
                        : [...s.removedFillerIds, f.id],
                    }))
                  }
                />
                <span>
                  <strong>
                    {f.start.toFixed(1)}s–{f.end.toFixed(1)}s
                  </strong>{' '}
                  · {f.text}
                </span>
              </label>
            );
          })}
        </div>
      )}

      {errorMsg && <p className="audio-error-banner">{errorMsg}</p>}

      <div className="audio-clip-footer-btns">
        <Button
          variant="secondary"
          size="sm"
          disabled={busy !== 'idle'}
          onClick={handleAnalyze}
        >
          <WaveformIcon size={12} />
          <span>{busy === 'analyzing' ? 'Scanning…' : 'Analyze'}</span>
        </Button>

        <Button
          variant="primary"
          size="sm"
          disabled={busy !== 'idle'}
          onClick={handleApply}
          style={{ flex: 1 }}
        >
          <Sparkles size={12} />
          <span>
            {busy === 'applying' ? 'Processing…' : 'Apply & Sync'}
          </span>
        </Button>

        {(clip.enhancementEnabled || clip.originalStaticSrc || clip.originalAssetId) && (
          <Button
            variant="ghost"
            size="sm"
            disabled={busy !== 'idle'}
            aria-label="Reset to original voiceover"
            onClick={() => {
              setSettings({ ...DEFAULT_VOICE_ENHANCEMENT_SETTINGS });
              onResetOriginal(clip.id);
            }}
          >
            <RotateCcw size={12} />
            <span>Reset</span>
          </Button>
        )}
      </div>
    </div>
  );
}
