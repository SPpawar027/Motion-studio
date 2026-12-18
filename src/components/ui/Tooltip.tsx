import type { ReactNode } from 'react';

export interface TooltipProps {
  label: string;
  placement?: 'top' | 'bottom';
  children: ReactNode;
}

export function Tooltip({
  label,
  placement = 'top',
  children,
}: TooltipProps) {
  return (
    <span
      className={`ui-tooltip-wrap ${placement === 'bottom' ? 'is-bottom' : ''}`}
    >
      {children}
      <span role="tooltip" className="ui-tooltip-bubble">
        {label}
      </span>
    </span>
  );
}
