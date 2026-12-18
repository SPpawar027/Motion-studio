import { useEffect } from 'react';
import type { ReactNode } from 'react';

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
  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !disableEscape) {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, disableEscape, onClose]);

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
      <div className="ui-dialog-panel">{children}</div>
    </div>
  );
}
