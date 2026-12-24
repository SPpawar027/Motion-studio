import { AlertCircle, Check } from 'lucide-react';
import type {
  ExportBackgroundMode,
  ExportConfig,
  ExportFormatOption,
  ExportFrameRate,
  ExportQualityPreset,
  ExportResolutionId,
  ExportScope,
} from '../../types/export';
import type {
  AspectRatioId,
  VideoDefinition,
  VideoSceneDefinition,
} from '../../types/video';
import { SegmentedControl } from '../ui/SegmentedControl';
import { Switch } from '../ui/Switch';

export interface ExportSettingsProps {
  video: VideoDefinition;
  effectiveScenes: VideoSceneDefinition[];
  currentSceneIndex: number;
  config: ExportConfig;
  formatOptions: ExportFormatOption[];
  checkingFormats: boolean;
  disabled: boolean;
  onUpdateConfig: (patch: Partial<ExportConfig>) => void;
  onToggleScene: (sceneId: string) => void;
}

export function ExportSettings({
  effectiveScenes,
  currentSceneIndex,
  config,
  formatOptions,
  checkingFormats,
  disabled,
  onUpdateConfig,
  onToggleScene,
}: ExportSettingsProps) {
  const currentScene = effectiveScenes[currentSceneIndex] ?? effectiveScenes[0];
  const isMp4Selected = config.format === 'mp4';

  const backgroundOptions: {
    id: ExportBackgroundMode;
    label: string;
    swatch: string;
    disabledForFormat?: boolean;
  }[] = [
    {
      id: 'transparent',
      label: 'Transparent',
      swatch: 'checkerboard',
      disabledForFormat: isMp4Selected,
    },
    { id: 'dark', label: 'Dark', swatch: '#090D16' },
    { id: 'white', label: 'White', swatch: '#FFFFFF' },
    { id: 'green', label: 'Green Screen', swatch: '#00FF00' },
    { id: 'custom', label: 'Custom', swatch: config.customBackgroundColor },
  ];

  const activeFormat = formatOptions.find((f) => f.format === config.format);

  return (
    <>
      {/* Scope */}
      <div className="export-group">
        <div className="export-group-label">
          <span>Scope</span>
          {config.scope === 'current' && currentScene && (
            <span className="export-group-hint">
              {currentSceneIndex + 1}. {currentScene.title} ({currentScene.duration}s)
            </span>
          )}
        </div>

        <SegmentedControl<ExportScope>
          ariaLabel="Export scope"
          value={config.scope}
          accentActive
          disabled={disabled}
          options={[
            { value: 'current', label: 'Current Scene' },
            { value: 'selected', label: 'Selected Scenes' },
            { value: 'complete', label: 'Complete Video' },
          ]}
          onChange={(scope) => onUpdateConfig({ scope })}
        />

        {config.scope === 'selected' && (
          <div className="export-checklist">
            {effectiveScenes.map((scene, idx) => {
              const checked = config.selectedSceneIds.includes(scene.id);
              return (
                <button
                  key={scene.id}
                  type="button"
                  disabled={disabled}
                  className={`export-check-row ${checked ? 'is-checked' : ''}`}
                  onClick={() => onToggleScene(scene.id)}
                >
                  <span className="export-checkbox">
                    {checked && <Check size={11} />}
                  </span>
                  <span className="export-check-name">
                    {idx + 1}. {scene.title}
                  </span>
                  <span className="export-check-dur">{scene.duration}s</span>
                </button>
              );
            })}
            {config.selectedSceneIds.length === 0 && (
              <div
                className="export-warning"
                style={{ gridColumn: '1 / -1' }}
              >
                Select at least one scene to enable export.
              </div>
            )}
          </div>
        )}
      </div>

      {/* Aspect Ratio, Resolution & FPS */}
      <div className="export-grid-3">
        <div className="export-group">
          <div className="export-group-label">Aspect Ratio</div>
          <SegmentedControl<AspectRatioId>
            ariaLabel="Export aspect ratio"
            value={config.aspectRatio}
            disabled={disabled}
            options={[
              { value: '9:16', label: '9:16' },
              { value: '16:9', label: '16:9' },
              { value: '1:1', label: '1:1' },
            ]}
            onChange={(aspectRatio) => onUpdateConfig({ aspectRatio })}
          />
        </div>

        <div className="export-group">
          <div className="export-group-label">Resolution</div>
          <SegmentedControl<ExportResolutionId>
            ariaLabel="Export resolution"
            value={config.resolution}
            disabled={disabled}
            options={[
              { value: '720p', label: '720p' },
              { value: '1080p', label: '1080p' },
              { value: '4k', label: '4K' },
            ]}
            onChange={(resolution) => onUpdateConfig({ resolution })}
          />
        </div>

        <div className="export-group">
          <div className="export-group-label">Frame Rate</div>
          <SegmentedControl<ExportFrameRate>
            ariaLabel="Export frame rate"
            value={config.fps}
            disabled={disabled}
            options={[
              { value: 30, label: '30 fps' },
              { value: 60, label: '60 fps' },
            ]}
            onChange={(fps) => onUpdateConfig({ fps })}
          />
        </div>
      </div>

      {/* Format & Codec */}
      <div className="export-group">
        <div className="export-group-label">
          <span>Format &amp; Codec</span>
          {checkingFormats && (
            <span className="export-group-hint">Checking WebCodecs...</span>
          )}
        </div>

        <div className="export-format-row">
          {formatOptions.map((opt) => {
            const isSelected = config.format === opt.format;
            return (
              <div
                key={opt.format}
                className={`export-format-item ${
                  isSelected ? 'is-active' : ''
                } ${!opt.supported ? 'is-unsupported' : ''}`}
              >
                <button
                  type="button"
                  disabled={disabled || !opt.supported}
                  className="export-format-btn"
                  onClick={() =>
                    onUpdateConfig({
                      format: opt.format,
                      videoCodec: opt.codecs[0],
                    })
                  }
                >
                  <div className="export-format-head">
                    <span className="export-format-name">{opt.label}</span>
                    <span className="export-badge">{opt.containerLabel}</span>
                    {opt.supportsTransparency && (
                      <span className="export-badge export-badge--alpha">
                        Alpha
                      </span>
                    )}
                  </div>
                  <div className="export-format-desc">{opt.description}</div>
                  {!opt.supported && opt.reason && (
                    <div className="export-format-error">
                      <AlertCircle size={12} />
                      <span>{opt.reason}</span>
                    </div>
                  )}
                </button>

                {isSelected &&
                  opt.supported &&
                  opt.format !== 'png-sequence' &&
                  opt.codecs.length > 1 && (
                    <div className="export-codec-bar">
                      <span>Codec</span>
                      <SegmentedControl<typeof config.videoCodec>
                        ariaLabel="Video codec"
                        fullWidth={false}
                        value={config.videoCodec}
                        disabled={disabled}
                        options={opt.codecs.map((codec) => ({
                          value: codec,
                          label: codec.toUpperCase(),
                        }))}
                        onChange={(videoCodec) =>
                          onUpdateConfig({ videoCodec })
                        }
                      />
                    </div>
                  )}
              </div>
            );
          })}
        </div>

        {activeFormat && !activeFormat.supported && (
          <div className="export-warning">
            Selected format is unavailable at this resolution in your browser.
            Try 1080p, another container, or PNG Image Sequence (.zip).
          </div>
        )}
      </div>

      {/* PNG Sample Count selector */}
      {config.format === 'png-sequence' && (
        <div className="export-group">
          <div className="export-group-label">
            <span>Frame Count (ZIP)</span>
            <span className="export-group-hint">Evenly spaced snapshots</span>
          </div>
          <SegmentedControl<string>
            ariaLabel="PNG frame count"
            value={String(config.pngSampleCount ?? 20)}
            disabled={disabled}
            options={[
              { value: '10', label: '10' },
              { value: '20', label: '20' },
              { value: '30', label: '30' },
              { value: 'all', label: 'All' },
            ]}
            onChange={(val) =>
              onUpdateConfig({
                pngSampleCount: val === 'all' ? 'all' : (Number(val) as 10 | 20 | 30),
              })
            }
          />
        </div>
      )}

      {/* Encoding Quality & Compression */}
      {config.format !== 'png-sequence' && (
        <div className="export-group">
          <div className="export-group-label">
            <span>Quality &amp; Compression</span>
            <span className="export-group-hint">H.264 / WebM bitrate</span>
          </div>
          <SegmentedControl<ExportQualityPreset>
            ariaLabel="Encoding quality"
            value={config.quality}
            disabled={disabled}
            options={[
              { value: 'low', label: 'Compact' },
              { value: 'medium', label: 'Balanced' },
              { value: 'high', label: 'High' },
              { value: 'very-high', label: 'Ultra' },
            ]}
            onChange={(quality) => onUpdateConfig({ quality })}
          />

          <div className="studio-field-row" style={{ marginTop: 4 }}>
            <span className="studio-field-label">
              Include enabled audio tracks (Voiceover, SFX, Music)
            </span>
            <Switch
              ariaLabel="Include audio tracks in export"
              checked={config.includeAudio}
              disabled={disabled}
              onChange={(includeAudio) => onUpdateConfig({ includeAudio })}
            />
          </div>

          <div className="studio-field-row">
            <span className="studio-field-label">
              Include synchronized captions
            </span>
            <Switch
              ariaLabel="Include synchronized captions in export"
              checked={config.includeCaptions}
              disabled={disabled}
              onChange={(includeCaptions) => onUpdateConfig({ includeCaptions })}
            />
          </div>
        </div>
      )}

      {/* Background */}
      <div className="export-group">
        <div className="export-group-label">
          <span>Background</span>
          {isMp4Selected && (
            <span className="export-group-hint">
              Transparent disabled for MP4
            </span>
          )}
        </div>

        <div className="studio-bg-pills">
          {backgroundOptions.map((bg) => {
            const isChecker = bg.swatch === 'checkerboard';
            const isDisabled = disabled || Boolean(bg.disabledForFormat);
            const isActive = config.backgroundMode === bg.id;
            return (
              <button
                key={bg.id}
                type="button"
                disabled={isDisabled}
                title={
                  bg.disabledForFormat
                    ? 'Transparent background is disabled when MP4 (H.264) is selected'
                    : bg.label
                }
                className={`studio-bg-pill ${isActive ? 'is-active' : ''}`}
                onClick={() => onUpdateConfig({ backgroundMode: bg.id })}
              >
                <span
                  className={`studio-bg-swatch ${
                    isChecker ? 'studio-swatch-checkerboard' : ''
                  }`}
                  style={isChecker ? undefined : { backgroundColor: bg.swatch }}
                />
                <span>{bg.label}</span>
              </button>
            );
          })}
        </div>

        {config.backgroundMode === 'green' && (
          <p className="studio-note">
            Solid #00FF00 with opaque foregrounds and #FFFFFF text. Keep Chroma
            Key intensity moderate in your editor—or use Transparent WebM to
            skip keying entirely.
          </p>
        )}

        {config.backgroundMode === 'custom' && (
          <div className="studio-color-row">
            <input
              type="color"
              disabled={disabled}
              aria-label="Export custom background color"
              value={config.customBackgroundColor}
              onChange={(e) =>
                onUpdateConfig({ customBackgroundColor: e.target.value })
              }
              className="studio-color-input"
            />
            <input
              type="text"
              disabled={disabled}
              aria-label="Export custom background hex"
              value={config.customBackgroundColor}
              onChange={(e) =>
                onUpdateConfig({ customBackgroundColor: e.target.value })
              }
              className="studio-hex-input"
              maxLength={7}
            />
          </div>
        )}
      </div>
    </>
  );
}
