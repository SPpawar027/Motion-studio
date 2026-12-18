import { FolderOpen, Mic, SlidersHorizontal } from 'lucide-react';

export type MobileActiveSheet = 'library' | 'audio' | 'settings' | null;

export interface MobileBottomBarProps {
  activeSheet: MobileActiveSheet;
  activeSceneNumber: number;
  totalScenes: number;
  isRecordingVoice: boolean;
  onSelectSheet: (sheet: Exclude<MobileActiveSheet, null>) => void;
}

/**
 * Compact mobile & portrait-tablet launcher bar inspired by download.svg
 * ("Library · Audio · Settings"), keeping >= 44px touch targets and safe-area padding.
 */
export function MobileBottomBar({
  activeSheet,
  activeSceneNumber,
  totalScenes,
  isRecordingVoice,
  onSelectSheet,
}: MobileBottomBarProps) {
  return (
    <nav className="mobile-bottom-bar" aria-label="Workspace panels">
      <button
        type="button"
        className={`mobile-bottom-tab ${activeSheet === 'library' ? 'is-active' : ''}`}
        onClick={() => onSelectSheet('library')}
      >
        <FolderOpen size={17} />
        <span>Library</span>
        <span className="mobile-bottom-badge">
          {activeSceneNumber}/{totalScenes}
        </span>
      </button>

      <button
        type="button"
        className={`mobile-bottom-tab ${activeSheet === 'audio' ? 'is-active' : ''}`}
        onClick={() => onSelectSheet('audio')}
      >
        <Mic
          size={17}
          color={isRecordingVoice ? 'var(--danger)' : undefined}
        />
        <span>Audio</span>
        {isRecordingVoice && <span className="mobile-rec-dot" aria-hidden="true" />}
      </button>

      <button
        type="button"
        className={`mobile-bottom-tab ${activeSheet === 'settings' ? 'is-active' : ''}`}
        onClick={() => onSelectSheet('settings')}
      >
        <SlidersHorizontal size={17} />
        <span>Settings</span>
      </button>
    </nav>
  );
}
