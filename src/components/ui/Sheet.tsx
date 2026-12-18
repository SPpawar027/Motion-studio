import { useRef, type ReactNode } from 'react';
import { useFocusTrap } from '../../hooks/useFocusTrap';

export type SheetSide = 'left' | 'right' | 'bottom';

export interface SheetProps {
  open: boolean;
  side: SheetSide;
  ariaLabel: string;
  zIndex?: number;
  onClose: () => void;
  children: ReactNode;
}

/**
 * Accessible slide-over drawer / mobile bottom sheet container with backdrop,
 * scroll locking, focus trapping, and safe-area support.
 */
export function Sheet({
  open,
  side,
  ariaLabel,
  zIndex = 80,
  onClose,
  children,
}: SheetProps) {
  const panelRef = useRef<HTMLDivElement | null>(null);
  useFocusTrap(open, panelRef, onClose, false);

  if (!open) return null;

  return (
    <div
      className={`ui-sheet-backdrop is-${side}`}
      style={{ zIndex }}
      role="dialog"
      aria-modal="true"
      aria-label={ariaLabel}
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) {
          onClose();
        }
      }}
    >
      <div
        ref={panelRef}
        tabIndex={-1}
        className={`ui-sheet-panel is-${side}`}
      >
        {side === 'bottom' && (
          <div className="ui-sheet-drag-bar" aria-hidden="true">
            <span className="ui-sheet-drag-pill" />
          </div>
        )}
        {children}
      </div>
    </div>
  );
}
