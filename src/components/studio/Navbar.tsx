import {
  Download,
  Mic,
  Moon,
  PanelLeft,
  PanelRight,
  Sun,
  Video,
} from 'lucide-react';
import type { ResolvedStudioTheme } from '../../types/video';
import { Button } from '../ui/Button';
import { Tooltip } from '../ui/Tooltip';

export type NavbarSection = 'studio' | 'library' | 'settings';

export interface NavbarProps {
  activeSection: NavbarSection;
  resolvedTheme: ResolvedStudioTheme;
  isSidebarOpen: boolean;
  isSettingsOpen: boolean;
  onSelectSection: (section: NavbarSection) => void;
  onToggleSidebar: () => void;
  onToggleSettings: () => void;
  onToggleTheme: () => void;
  onOpenAudioPanel: () => void;
  onEnterRecordingMode: () => void;
  onOpenExport: () => void;
}

export function Navbar({
  activeSection,
  resolvedTheme,
  isSidebarOpen,
  isSettingsOpen,
  onSelectSection,
  onToggleSidebar,
  onToggleSettings,
  onToggleTheme,
  onOpenAudioPanel,
  onEnterRecordingMode,
  onOpenExport,
}: NavbarProps) {
  return (
    <header className="studio-navbar">
      {/* Left: Sidebar Toggle + Wordmark */}
      <div className="studio-navbar-left">
        <Tooltip
          label={isSidebarOpen ? 'Hide Sidebar' : 'Show Sidebar'}
          placement="bottom"
        >
          <Button
            variant="ghost"
            size="icon"
            aria-label={isSidebarOpen ? 'Hide Sidebar' : 'Show Sidebar'}
            onClick={onToggleSidebar}
          >
            <PanelLeft size={16} />
          </Button>
        </Tooltip>

        <div className="studio-wordmark">
          <span>Motion Studio</span>
          <span className="studio-wordmark-dot" aria-hidden="true" />
        </div>
      </div>

      {/* Center: Navigation */}
      <nav className="studio-navbar-center" aria-label="Workspace sections">
        <button
          type="button"
          className={`studio-nav-link ${
            activeSection === 'studio' ? 'is-active' : ''
          }`}
          onClick={() => onSelectSection('studio')}
        >
          Studio
        </button>
        <button
          type="button"
          className={`studio-nav-link ${
            activeSection === 'library' ? 'is-active' : ''
          }`}
          onClick={() => onSelectSection('library')}
        >
          Video Library
        </button>
        <button
          type="button"
          className={`studio-nav-link ${
            activeSection === 'settings' ? 'is-active' : ''
          }`}
          onClick={() => onSelectSection('settings')}
        >
          Settings
        </button>
      </nav>

      {/* Right: Theme, Recording, Inspector Toggle & Export */}
      <div className="studio-navbar-right">
        <Tooltip
          label={
            resolvedTheme === 'dark'
              ? 'Switch to Light Mode'
              : 'Switch to Dark Mode'
          }
          placement="bottom"
        >
          <Button
            variant="ghost"
            size="icon"
            aria-label="Toggle studio light or dark mode"
            onClick={onToggleTheme}
          >
            {resolvedTheme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
          </Button>
        </Tooltip>

        <Tooltip label="Voiceover & Audio" placement="bottom">
          <Button
            variant="ghost"
            size="icon"
            aria-label="Open Voiceover and Audio panel"
            onClick={onOpenAudioPanel}
          >
            <Mic size={16} />
          </Button>
        </Tooltip>

        <Tooltip label="Screen Recording Mode (F)" placement="bottom">
          <Button
            variant="ghost"
            size="icon"
            aria-label="Enter Recording Mode"
            onClick={onEnterRecordingMode}
          >
            <Video size={16} />
          </Button>
        </Tooltip>

        <Tooltip
          label={isSettingsOpen ? 'Hide Settings' : 'Show Settings'}
          placement="bottom"
        >
          <Button
            variant="ghost"
            size="icon"
            aria-label={isSettingsOpen ? 'Hide Settings' : 'Show Settings'}
            onClick={onToggleSettings}
          >
            <PanelRight size={16} />
          </Button>
        </Tooltip>

        <Button variant="primary" size="sm" onClick={onOpenExport}>
          <Download size={14} />
          <span>Export Video</span>
        </Button>
      </div>
    </header>
  );
}
