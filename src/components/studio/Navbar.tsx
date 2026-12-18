import { useEffect, useRef, useState } from 'react';
import {
  Download,
  Eye,
  Menu,
  Mic,
  Moon,
  MoreHorizontal,
  PanelLeft,
  PanelRight,
  SlidersHorizontal,
  Sun,
  Video,
} from 'lucide-react';
import type { AspectRatioId, ResolvedStudioTheme } from '../../types/video';
import { Button } from '../ui/Button';
import { Tooltip } from '../ui/Tooltip';

export interface NavbarProps {
  activeVideoTitle: string;
  totalDurationLabel: string;
  resolvedTheme: ResolvedStudioTheme;
  isSidebarOpen: boolean;
  isSettingsOpen: boolean;
  showSafeArea: boolean;
  aspectRatio: AspectRatioId;
  isMobile: boolean;
  isTablet: boolean;
  onToggleSidebar: () => void;
  onToggleSettings: () => void;
  onToggleTheme: () => void;
  onToggleSafeArea: () => void;
  onOpenAudioPanel: () => void;
  onEnterRecordingMode: () => void;
  onOpenExport: () => void;
}

export function Navbar({
  activeVideoTitle,
  totalDurationLabel,
  resolvedTheme,
  isSidebarOpen,
  isSettingsOpen,
  showSafeArea,
  aspectRatio,
  isMobile,
  isTablet,
  onToggleSidebar,
  onToggleSettings,
  onToggleTheme,
  onToggleSafeArea,
  onOpenAudioPanel,
  onEnterRecordingMode,
  onOpenExport,
}: NavbarProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuWrapRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!menuOpen) return;
    const onPointerDown = (e: MouseEvent) => {
      if (
        menuWrapRef.current &&
        !menuWrapRef.current.contains(e.target as Node)
      ) {
        setMenuOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('mousedown', onPointerDown);
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('mousedown', onPointerDown);
      window.removeEventListener('keydown', onKey);
    };
  }, [menuOpen]);

  return (
    <header className="studio-navbar">
      {/* Left: Drawer/Sidebar Toggle + Minimal Wordmark */}
      <div className="studio-navbar-left">
        <Tooltip
          label={isSidebarOpen ? 'Hide Library' : 'Show Library'}
          placement="bottom"
        >
          <Button
            variant="ghost"
            size="icon"
            className="touch-icon-btn"
            aria-label={isSidebarOpen ? 'Hide Video Library' : 'Open Video Library'}
            onClick={onToggleSidebar}
          >
            {isMobile ? <Menu size={18} /> : <PanelLeft size={16} />}
          </Button>
        </Tooltip>

        <div className="studio-wordmark">
          <span>Motion Studio</span>
          <span className="studio-wordmark-dot" aria-hidden="true" />
        </div>
      </div>

      {/* Center: Compact Active Video Pill (Desktop & Wide Tablet) */}
      {!isMobile && (
        <div className="studio-navbar-center-pill" title={activeVideoTitle}>
          <span className="studio-navbar-project-name">{activeVideoTitle}</span>
          <span className="studio-navbar-project-dur">{totalDurationLabel}</span>
        </div>
      )}

      {/* Right: Adaptive Actions */}
      <div className="studio-navbar-right">
        {isMobile ? (
          <>
            <Button
              variant="primary"
              size="sm"
              className="mobile-export-btn"
              onClick={onOpenExport}
            >
              <Download size={14} />
              <span>Export</span>
            </Button>

            <div className="mobile-overflow-wrap" ref={menuWrapRef}>
              <Button
                variant="secondary"
                size="icon"
                className="touch-icon-btn"
                aria-label="More studio actions"
                aria-expanded={menuOpen}
                onClick={() => setMenuOpen((prev) => !prev)}
              >
                <MoreHorizontal size={18} />
              </Button>

              {menuOpen && (
                <div className="mobile-overflow-menu" role="menu">
                  <button
                    type="button"
                    role="menuitem"
                    className="mobile-overflow-item"
                    onClick={() => {
                      setMenuOpen(false);
                      onOpenAudioPanel();
                    }}
                  >
                    <Mic size={15} />
                    <span>Voiceover &amp; Audio</span>
                  </button>
                  <button
                    type="button"
                    role="menuitem"
                    className="mobile-overflow-item"
                    onClick={() => {
                      setMenuOpen(false);
                      onToggleSettings();
                    }}
                  >
                    <SlidersHorizontal size={15} />
                    <span>Inspector Settings</span>
                  </button>
                  <button
                    type="button"
                    role="menuitem"
                    className="mobile-overflow-item"
                    onClick={() => {
                      setMenuOpen(false);
                      onEnterRecordingMode();
                    }}
                  >
                    <Video size={15} />
                    <span>Fullscreen Preview Mode</span>
                  </button>
                  {aspectRatio === '9:16' && (
                    <button
                      type="button"
                      role="menuitem"
                      className="mobile-overflow-item"
                      onClick={() => {
                        setMenuOpen(false);
                        onToggleSafeArea();
                      }}
                    >
                      <Eye size={15} />
                      <span>
                        {showSafeArea ? 'Hide Reels Guides' : 'Show Reels Guides'}
                      </span>
                    </button>
                  )}
                  <button
                    type="button"
                    role="menuitem"
                    className="mobile-overflow-item"
                    onClick={() => {
                      setMenuOpen(false);
                      onToggleTheme();
                    }}
                  >
                    {resolvedTheme === 'dark' ? (
                      <Sun size={15} />
                    ) : (
                      <Moon size={15} />
                    )}
                    <span>
                      {resolvedTheme === 'dark'
                        ? 'Switch to Light Mode'
                        : 'Switch to Dark Mode'}
                    </span>
                  </button>
                </div>
              )}
            </div>
          </>
        ) : (
          <>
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
                {resolvedTheme === 'dark' ? (
                  <Sun size={16} />
                ) : (
                  <Moon size={16} />
                )}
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
              label={isSettingsOpen ? 'Hide Inspector' : 'Show Inspector'}
              placement="bottom"
            >
              <Button
                variant="ghost"
                size="icon"
                aria-label={isSettingsOpen ? 'Hide Inspector' : 'Show Inspector'}
                onClick={onToggleSettings}
              >
                <PanelRight size={16} />
              </Button>
            </Tooltip>

            <Button variant="primary" size="md" onClick={onOpenExport}>
              <Download size={14} />
              <span>{isTablet ? 'Export' : 'Export Video'}</span>
            </Button>
          </>
        )}
      </div>
    </header>
  );
}
