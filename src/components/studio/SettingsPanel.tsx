import {
  Eye,
  Keyboard,
  Palette,
  PanelRightClose,
  SlidersHorizontal,
  Sparkles,
  SunMoon,
  Video,
} from 'lucide-react';
import type {
  AspectRatioId,
  BackgroundSettings,
  CountdownDuration,
  StudioThemePreference,
  VideoDefinition,
  VideoOptionValue,
} from '../../types/video';
import { ASPECT_RATIOS, BACKGROUND_PRESETS } from '../../utils/canvasTheme';
import { AudioPanel, type AudioPanelProps } from '../audio/AudioPanel';
import { Button } from '../ui/Button';
import { CollapsibleSection } from '../ui/CollapsibleSection';
import { SegmentedControl } from '../ui/SegmentedControl';
import { Switch } from '../ui/Switch';
import { Tooltip } from '../ui/Tooltip';

export type InspectorTab = 'settings' | 'audio';

export interface SettingsPanelProps {
  activeVideo: VideoDefinition;
  activeSceneId: string;
  activeTab: InspectorTab;
  onTabChange: (tab: InspectorTab) => void;
  aspectRatio: AspectRatioId;
  background: BackgroundSettings;
  studioTheme: StudioThemePreference;
  showSafeArea: boolean;
  recordingCountdown: CountdownDuration;
  recordingFullscreen: boolean;
  videoOptions: Record<string, VideoOptionValue>;
  isCollapsed: boolean;
  audioPanelProps: AudioPanelProps;
  onToggleCollapse: () => void;
  onAspectRatioChange: (id: AspectRatioId) => void;
  onBackgroundChange: (bg: BackgroundSettings) => void;
  onStudioThemeChange: (theme: StudioThemePreference) => void;
  onShowSafeAreaChange: (value: boolean) => void;
  onRecordingCountdownChange: (seconds: CountdownDuration) => void;
  onRecordingFullscreenChange: (value: boolean) => void;
  onVideoOptionChange: (optionId: string, value: VideoOptionValue) => void;
  onEnterRecordingMode: () => void;
}

export function SettingsPanel({
  activeVideo,
  activeSceneId,
  activeTab,
  onTabChange,
  aspectRatio,
  background,
  studioTheme,
  showSafeArea,
  recordingCountdown,
  recordingFullscreen,
  videoOptions,
  isCollapsed,
  audioPanelProps,
  onToggleCollapse,
  onAspectRatioChange,
  onBackgroundChange,
  onStudioThemeChange,
  onShowSafeAreaChange,
  onRecordingCountdownChange,
  onRecordingFullscreenChange,
  onVideoOptionChange,
  onEnterRecordingMode,
}: SettingsPanelProps) {
  const options = activeVideo.options ?? [];
  const activeSpec = ASPECT_RATIOS[aspectRatio];

  return (
    <aside
      className={`studio-settings ${isCollapsed ? 'is-collapsed' : ''}`}
      aria-hidden={isCollapsed}
    >
      <div className="studio-settings-inner">
        <div className="studio-settings-head studio-settings-head--tabs">
          <div className="studio-panel-title-row" style={{ width: '100%' }}>
            <span className="studio-panel-title">Inspector</span>
            <Tooltip label="Collapse Inspector" placement="bottom">
              <Button
                variant="ghost"
                size="icon"
                aria-label="Collapse Inspector"
                onClick={onToggleCollapse}
              >
                <PanelRightClose size={15} />
              </Button>
            </Tooltip>
          </div>

          <SegmentedControl<InspectorTab>
            ariaLabel="Inspector tabs"
            value={activeTab}
            options={[
              { value: 'settings', label: 'Settings' },
              { value: 'audio', label: 'Audio' },
            ]}
            onChange={onTabChange}
          />
        </div>

        <div className="studio-settings-scroll">
          {activeTab === 'audio' ? (
            <AudioPanel {...audioPanelProps} />
          ) : (
          <>
            {/* Format & Aspect Ratio */}
            <CollapsibleSection
              title="Format & Ratio"
              icon={<SlidersHorizontal size={13} />}
              summary={activeSpec.label}
            >
              <SegmentedControl<AspectRatioId>
                ariaLabel="Canvas aspect ratio"
                value={aspectRatio}
                accentActive
                options={[
                  { value: '9:16', label: '9:16' },
                  { value: '16:9', label: '16:9' },
                  { value: '1:1', label: '1:1' },
                ]}
                onChange={onAspectRatioChange}
              />
              <div className="studio-field-row">
                <span className="studio-field-label">
                  {activeSpec.platform}
                </span>
                <span className="studio-field-mono">
                  {activeSpec.width}×{activeSpec.height}
                </span>
              </div>
            </CollapsibleSection>

            {/* Animation Background (Independent of Studio Theme) */}
            <CollapsibleSection
              title="Background"
              icon={<Palette size={13} />}
              summary={
                BACKGROUND_PRESETS.find((p) => p.id === background.mode)?.label
              }
            >
              <div className="studio-bg-pills">
                {BACKGROUND_PRESETS.map((preset) => {
                  const active = background.mode === preset.id;
                  const isChecker = preset.swatch === 'checkerboard';
                  const swatch =
                    preset.id === 'custom'
                      ? background.customColor
                      : preset.swatch;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      className={`studio-bg-pill ${active ? 'is-active' : ''}`}
                      onClick={() =>
                        onBackgroundChange({
                          ...background,
                          mode: preset.id,
                        })
                      }
                    >
                      <span
                        className={`studio-bg-swatch ${
                          isChecker ? 'studio-swatch-checkerboard' : ''
                        }`}
                        style={
                          isChecker ? undefined : { backgroundColor: swatch }
                        }
                      />
                      <span>
                        {preset.id === 'dark'
                          ? 'Dark'
                          : preset.id === 'white'
                            ? 'White'
                            : preset.id === 'green'
                              ? 'Green'
                              : preset.id === 'custom'
                                ? 'Custom'
                                : 'Transparent'}
                      </span>
                    </button>
                  );
                })}
              </div>

              {background.mode === 'custom' && (
                <div className="studio-color-row">
                  <input
                    type="color"
                    aria-label="Pick custom animation background color"
                    value={background.customColor}
                    onChange={(e) =>
                      onBackgroundChange({
                        mode: 'custom',
                        customColor: e.target.value,
                      })
                    }
                    className="studio-color-input"
                  />
                  <input
                    type="text"
                    aria-label="Custom animation background hex code"
                    value={background.customColor}
                    onChange={(e) =>
                      onBackgroundChange({
                        mode: 'custom',
                        customColor: e.target.value,
                      })
                    }
                    className="studio-hex-input"
                    placeholder="#1E1B4B"
                    maxLength={7}
                  />
                </div>
              )}

              {background.mode === 'transparent' && (
                <p className="studio-note">
                  Checkerboard is preview-only; exports preserve real alpha.
                </p>
              )}
              {background.mode === 'green' && (
                <p className="studio-note">
                  Pure #00FF00 Chroma Key with non-green opaque foregrounds.
                </p>
              )}
            </CollapsibleSection>

            {/* Video-Specific Options */}
            {options.length > 0 && (
              <CollapsibleSection
                title="Video Options"
                icon={<Sparkles size={13} />}
              >
                {options.map((opt) => {
                  const value = videoOptions[opt.id] ?? opt.defaultValue;
                  const applies =
                    !opt.sceneIds || opt.sceneIds.includes(activeSceneId);

                  return (
                    <div
                      key={opt.id}
                      style={{
                        display: 'flex',
                        flexDirection: 'column',
                        gap: 8,
                        opacity: applies ? 1 : 0.65,
                      }}
                    >
                      <div className="studio-field-label">{opt.label}</div>
                      {opt.type === 'select' && opt.choices && (
                        <SegmentedControl<string>
                          ariaLabel={opt.label}
                          value={String(value)}
                          accentActive
                          options={opt.choices.map((c) => ({
                            value: c.value,
                            label: c.value === 'success' ? 'Correct' : 'Wrong',
                          }))}
                          onChange={(nextVal) =>
                            onVideoOptionChange(opt.id, nextVal)
                          }
                        />
                      )}
                      {opt.type === 'toggle' && (
                        <div className="studio-field-row">
                          <span className="studio-field-label">
                            {opt.description ?? opt.label}
                          </span>
                          <Switch
                            ariaLabel={opt.label}
                            checked={Boolean(value)}
                            onChange={(checked) =>
                              onVideoOptionChange(opt.id, checked)
                            }
                          />
                        </div>
                      )}
                    </div>
                  );
                })}
              </CollapsibleSection>
            )}

            {/* Recording Settings */}
            <CollapsibleSection title="Recording" icon={<Video size={13} />}>
              <div className="studio-field-row">
                <span className="studio-field-label">Countdown</span>
                <SegmentedControl<CountdownDuration>
                  ariaLabel="Recording countdown"
                  fullWidth={false}
                  value={recordingCountdown}
                  options={[
                    { value: 0, label: 'Off' },
                    { value: 3, label: '3s' },
                    { value: 5, label: '5s' },
                  ]}
                  onChange={onRecordingCountdownChange}
                />
              </div>

              <div className="studio-field-row">
                <span className="studio-field-label">Auto Fullscreen</span>
                <Switch
                  ariaLabel="Auto fullscreen in recording mode"
                  checked={recordingFullscreen}
                  onChange={onRecordingFullscreenChange}
                />
              </div>

              <Button
                variant="secondary"
                size="sm"
                onClick={onEnterRecordingMode}
                style={{ width: '100%' }}
              >
                <Video size={13} />
                <span>Enter Recording Mode (F)</span>
              </Button>
            </CollapsibleSection>

            {/* Guides */}
            <CollapsibleSection
              title="Guides"
              icon={<Eye size={13} />}
              defaultOpen={aspectRatio === '9:16'}
            >
              <div className="studio-field-row">
                <span className="studio-field-label">
                  Reels Safe Area (9:16)
                </span>
                <Switch
                  ariaLabel="Toggle Reels safe area guides"
                  checked={showSafeArea}
                  disabled={aspectRatio !== '9:16'}
                  onChange={onShowSafeAreaChange}
                />
              </div>
              {aspectRatio !== '9:16' && (
                <p className="studio-note">
                  Safe area guides apply when 9:16 format is active.
                </p>
              )}
            </CollapsibleSection>

            {/* Studio Appearance (Independent from Animation Theme) */}
            <CollapsibleSection
              title="Appearance"
              icon={<SunMoon size={13} />}
              summary={studioTheme}
              defaultOpen={false}
            >
              <SegmentedControl<StudioThemePreference>
                ariaLabel="Studio theme preference"
                value={studioTheme}
                options={[
                  { value: 'light', label: 'Light' },
                  { value: 'dark', label: 'Dark' },
                  { value: 'system', label: 'System' },
                ]}
                onChange={onStudioThemeChange}
              />
              <p className="studio-note">
                Studio theme does not affect exported video backgrounds.
              </p>
            </CollapsibleSection>

            {/* Shortcuts */}
            <CollapsibleSection
              title="Shortcuts"
              icon={<Keyboard size={13} />}
              defaultOpen={false}
            >
              <div className="studio-shortcuts-list">
                <span className="studio-kbd">Space</span>
                <span className="studio-shortcut-desc">Play / Pause</span>
                <span className="studio-kbd">R</span>
                <span className="studio-shortcut-desc">Restart video</span>
                <span className="studio-kbd">← / →</span>
                <span className="studio-shortcut-desc">Prev / Next scene</span>
                <span className="studio-kbd">F</span>
                <span className="studio-shortcut-desc">Recording mode</span>
                <span className="studio-kbd">⌘Z</span>
                <span className="studio-shortcut-desc">Undo audio edit</span>
                <span className="studio-kbd">Esc</span>
                <span className="studio-shortcut-desc">Exit recording</span>
              </div>
            </CollapsibleSection>
          </>
        )}
        </div>
      </div>
    </aside>
  );
}
