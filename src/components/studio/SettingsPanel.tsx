import {
  Captions,
  Download,
  Eye,
  Keyboard,
  Palette,
  PanelRightClose,
  SlidersHorizontal,
  Sparkles,
  SunMoon,
  Video,
  X,
} from 'lucide-react';
import type {
  AspectRatioId,
  BackgroundSettings,
  CaptionColorPreset,
  CaptionFontSize,
  CaptionPosition,
  CaptionSettings,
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

export type InspectorTab =
  | 'settings'
  | 'audio'
  | 'preview'
  | 'appearance'
  | 'export';

export interface SettingsPanelProps {
  activeVideo: VideoDefinition;
  activeSceneId: string;
  activeTab: InspectorTab;
  onTabChange: (tab: InspectorTab) => void;
  aspectRatio: AspectRatioId;
  background: BackgroundSettings;
  studioTheme: StudioThemePreference;
  showSafeArea: boolean;
  captions: CaptionSettings;
  recordingCountdown: CountdownDuration;
  recordingFullscreen: boolean;
  videoOptions: Record<string, VideoOptionValue>;
  isCollapsed: boolean;
  layoutMode?: 'panel' | 'drawer' | 'sheet';
  widthPx?: number;
  audioPanelProps: AudioPanelProps;
  onToggleCollapse: () => void;
  onAspectRatioChange: (id: AspectRatioId) => void;
  onBackgroundChange: (bg: BackgroundSettings) => void;
  onStudioThemeChange: (theme: StudioThemePreference) => void;
  onShowSafeAreaChange: (value: boolean) => void;
  onUpdateCaptions: (patch: Partial<CaptionSettings>) => void;
  onRecordingCountdownChange: (seconds: CountdownDuration) => void;
  onRecordingFullscreenChange: (value: boolean) => void;
  onVideoOptionChange: (optionId: string, value: VideoOptionValue) => void;
  onEnterRecordingMode: () => void;
  onOpenExport: () => void;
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
  captions,
  recordingCountdown,
  recordingFullscreen,
  videoOptions,
  isCollapsed,
  layoutMode = 'panel',
  widthPx = 304,
  audioPanelProps,
  onToggleCollapse,
  onAspectRatioChange,
  onBackgroundChange,
  onStudioThemeChange,
  onShowSafeAreaChange,
  onUpdateCaptions,
  onRecordingCountdownChange,
  onRecordingFullscreenChange,
  onVideoOptionChange,
  onEnterRecordingMode,
  onOpenExport,
}: SettingsPanelProps) {
  const options = activeVideo.options ?? [];
  const activeSpec = ASPECT_RATIOS[aspectRatio];
  const isSheet = layoutMode === 'sheet';
  const isOverlay = layoutMode === 'drawer' || isSheet;

  // Normalize tab between desktop (settings|audio) and sheet (preview|audio|appearance|export)
  const resolvedTab: InspectorTab = isSheet
    ? activeTab === 'settings'
      ? 'preview'
      : activeTab
    : activeTab === 'preview' ||
        activeTab === 'appearance' ||
        activeTab === 'export'
      ? 'settings'
      : activeTab;

  const formatSection = (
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
        <span className="studio-field-label">{activeSpec.platform}</span>
        <span className="studio-field-mono">
          {activeSpec.width}×{activeSpec.height}
        </span>
      </div>
    </CollapsibleSection>
  );

  const backgroundSection = (
    <CollapsibleSection
      title="Background"
      icon={<Palette size={13} />}
      summary={BACKGROUND_PRESETS.find((p) => p.id === background.mode)?.label}
    >
      <div className="studio-bg-pills">
        {BACKGROUND_PRESETS.map((preset) => {
          const active = background.mode === preset.id;
          const isChecker = preset.swatch === 'checkerboard';
          const swatch =
            preset.id === 'custom' ? background.customColor : preset.swatch;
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
                style={isChecker ? undefined : { backgroundColor: swatch }}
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
  );

  const videoOptionsSection =
    options.length > 0 ? (
      <CollapsibleSection title="Video Options" icon={<Sparkles size={13} />}>
        {options.map((opt) => {
          const value = videoOptions[opt.id] ?? opt.defaultValue;
          const applies = !opt.sceneIds || opt.sceneIds.includes(activeSceneId);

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
                opt.choices.length <= 3 ? (
                  <SegmentedControl<string>
                    ariaLabel={opt.label}
                    value={String(value)}
                    accentActive
                    options={opt.choices.map((c) => ({
                      value: c.value,
                      label:
                        c.value === 'success'
                          ? 'Correct'
                          : c.value === 'failure'
                            ? 'Wrong'
                            : c.label,
                    }))}
                    onChange={(nextVal) => onVideoOptionChange(opt.id, nextVal)}
                  />
                ) : (
                  <select
                    aria-label={opt.label}
                    value={String(value)}
                    onChange={(e) => onVideoOptionChange(opt.id, e.target.value)}
                    style={{
                      width: '100%',
                      height: 'auto',
                      minHeight: 36,
                      lineHeight: 1.4,
                      padding: '8px 10px',
                      borderRadius: 8,
                      border: '1px solid var(--border)',
                      background: 'var(--bg-secondary)',
                      color: 'var(--text-primary)',
                      fontSize: 12.5,
                      cursor: 'pointer',
                    }}
                  >
                    {opt.choices.map((c) => (
                      <option key={c.value} value={c.value}>
                        {c.label}
                      </option>
                    ))}
                  </select>
                )
              )}
              {opt.type === 'toggle' && (
                <div className="studio-field-row">
                  <span className="studio-field-label">
                    {opt.description ?? opt.label}
                  </span>
                  <Switch
                    ariaLabel={opt.label}
                    checked={Boolean(value)}
                    onChange={(checked) => onVideoOptionChange(opt.id, checked)}
                  />
                </div>
              )}
            </div>
          );
        })}
      </CollapsibleSection>
    ) : null;

  const recordingSection = (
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
  );

  const guidesSection = (
    <CollapsibleSection
      title="Guides"
      icon={<Eye size={13} />}
      defaultOpen={aspectRatio === '9:16'}
    >
      <div className="studio-field-row">
        <span className="studio-field-label">Reels Safe Area (9:16)</span>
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
  );

  const captionsSection = (
    <CollapsibleSection
      title="Captions"
      icon={<Captions size={13} />}
      summary={captions.enabled ? captions.position : 'Off'}
      defaultOpen={false}
    >
      <div className="studio-field-row">
        <span className="studio-field-label">Show Hinglish Captions</span>
        <Switch
          ariaLabel="Toggle captions"
          checked={captions.enabled}
          onChange={(enabled) => onUpdateCaptions({ enabled })}
        />
      </div>

      {captions.enabled && (
        <>
          <div className="studio-field-row">
            <span className="studio-field-label">Position</span>
            <SegmentedControl<CaptionPosition>
              ariaLabel="Caption position"
              fullWidth={false}
              value={captions.position}
              options={[
                { value: 'top', label: 'Top' },
                { value: 'center', label: 'Mid' },
                { value: 'bottom', label: 'Bottom' },
              ]}
              onChange={(position) => onUpdateCaptions({ position })}
            />
          </div>

          <div className="studio-field-row">
            <span className="studio-field-label">Size</span>
            <SegmentedControl<CaptionFontSize>
              ariaLabel="Caption size"
              fullWidth={false}
              value={captions.fontSize}
              options={[
                { value: 'sm', label: 'S' },
                { value: 'md', label: 'M' },
                { value: 'lg', label: 'L' },
              ]}
              onChange={(fontSize) => onUpdateCaptions({ fontSize })}
            />
          </div>

          <div className="studio-field-row">
            <span className="studio-field-label">Style</span>
            <SegmentedControl<CaptionColorPreset>
              ariaLabel="Caption color theme"
              fullWidth={false}
              value={captions.colorPreset}
              options={[
                { value: 'auto', label: 'Auto' },
                { value: 'dark', label: 'Dark' },
                { value: 'light', label: 'Light' },
                { value: 'purple', label: 'Accent' },
              ]}
              onChange={(colorPreset) => onUpdateCaptions({ colorPreset })}
            />
          </div>

          <div className="studio-field-row">
            <span className="studio-field-label">Highlight Keywords</span>
            <Switch
              ariaLabel="Highlight technical keywords in captions"
              checked={captions.highlightKeywords}
              onChange={(highlightKeywords) =>
                onUpdateCaptions({ highlightKeywords })
              }
            />
          </div>
        </>
      )}
    </CollapsibleSection>
  );

  const appearanceSection = (
    <CollapsibleSection
      title="Appearance"
      icon={<SunMoon size={13} />}
      summary={studioTheme}
      defaultOpen={isSheet}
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
  );

  const shortcutsSection = (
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
  );

  const exportTabCard = (
    <div className="mobile-export-sheet-tab">
      <div className="mobile-export-summary-card">
        <div className="mobile-export-row">
          <span>Active Video</span>
          <strong>{activeVideo.title}</strong>
        </div>
        <div className="mobile-export-row">
          <span>Format</span>
          <strong className="studio-field-mono">
            {activeSpec.label} ({activeSpec.width}×{activeSpec.height})
          </strong>
        </div>
        <div className="mobile-export-row">
          <span>Background</span>
          <strong>
            {BACKGROUND_PRESETS.find((p) => p.id === background.mode)?.label ??
              background.mode}
          </strong>
        </div>
        <p className="studio-note">
          Frame-based Remotion rendering preserves canonical export resolution even on mobile screens.
        </p>
      </div>

      <Button
        variant="primary"
        size="md"
        style={{ width: '100%', minHeight: 44 }}
        onClick={onOpenExport}
      >
        <Download size={15} />
        <span>Configure &amp; Export Video</span>
      </Button>
    </div>
  );

  return (
    <aside
      className={`studio-settings ${isSheet ? 'is-sheet' : ''} ${
        layoutMode === 'drawer' ? 'is-drawer' : ''
      } ${!isOverlay && isCollapsed ? 'is-collapsed' : ''}`}
      style={isOverlay ? undefined : { width: isCollapsed ? 0 : widthPx }}
      aria-hidden={!isOverlay && isCollapsed}
    >
      <div
        className="studio-settings-inner"
        style={isOverlay ? undefined : { width: widthPx }}
      >
        <div className="studio-settings-head studio-settings-head--tabs">
          <div className="studio-panel-title-row" style={{ width: '100%' }}>
            <span className="studio-panel-title">
              {isSheet ? 'Studio Controls' : 'Inspector'}
            </span>
            <Tooltip
              label={isOverlay ? 'Close Panel' : 'Collapse Inspector'}
              placement="bottom"
            >
              <Button
                variant="ghost"
                size="icon"
                className={isOverlay ? 'touch-icon-btn' : undefined}
                aria-label={isOverlay ? 'Close Inspector' : 'Collapse Inspector'}
                onClick={onToggleCollapse}
              >
                {isOverlay ? <X size={17} /> : <PanelRightClose size={15} />}
              </Button>
            </Tooltip>
          </div>

          {isSheet ? (
            <SegmentedControl<InspectorTab>
              ariaLabel="Mobile inspector tabs"
              value={resolvedTab}
              options={[
                { value: 'preview', label: 'Preview' },
                { value: 'audio', label: 'Audio' },
                { value: 'appearance', label: 'Style' },
                { value: 'export', label: 'Export' },
              ]}
              onChange={onTabChange}
            />
          ) : (
            <SegmentedControl<InspectorTab>
              ariaLabel="Inspector tabs"
              value={resolvedTab}
              options={[
                { value: 'settings', label: 'Settings' },
                { value: 'audio', label: 'Audio' },
              ]}
              onChange={onTabChange}
            />
          )}
        </div>

        <div className="studio-settings-scroll">
          {resolvedTab === 'audio' ? (
            <AudioPanel {...audioPanelProps} />
          ) : resolvedTab === 'export' ? (
            exportTabCard
          ) : resolvedTab === 'appearance' ? (
            <>
              {backgroundSection}
              {appearanceSection}
              {shortcutsSection}
            </>
          ) : resolvedTab === 'preview' ? (
            <>
              {formatSection}
              {videoOptionsSection}
              {captionsSection}
              {recordingSection}
              {guidesSection}
            </>
          ) : (
            <>
              {formatSection}
              {backgroundSection}
              {videoOptionsSection}
              {captionsSection}
              {recordingSection}
              {guidesSection}
              {appearanceSection}
              {shortcutsSection}
            </>
          )}
        </div>
      </div>
    </aside>
  );
}
