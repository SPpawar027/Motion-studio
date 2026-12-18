import { useRef } from 'react';
import type { ReactNode } from 'react';
import { useFocusTrap } from '../../hooks/useFocusTrap';

export interface DialogProps {
  open: boolean;
  onClose: () => void;
  disableEscape?: boolean;
  ariaLabelledBy: string;
  children: ReactNode;
}

export function Dialog({
  open,
  onClose,
  disableEscape = false,
  ariaLabelledBy,
  children,
}: DialogProps) {
  const panelRef = useRef<HTMLDivElement | null>(null);
  useFocusTrap(open, panelRef, onClose, disableEscape);

  if (!open) return null;

  return (
    <div
      className="ui-dialog-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby={ariaLabelledBy}
      onMouseDown={(e) => {
        if (e.target === e.currentTarget && !disableEscape) {
          onClose();
        }
      }}
    >
      <div ref={panelRef} tabIndex={-1} className="ui-dialog-panel">
        {children}
      </div>
    </div>
  );
}
