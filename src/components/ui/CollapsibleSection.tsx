import { useState } from 'react';
import type { ReactNode } from 'react';
import { ChevronDown } from 'lucide-react';

export interface CollapsibleSectionProps {
  title: string;
  icon?: ReactNode;
  summary?: string;
  defaultOpen?: boolean;
  children: ReactNode;
}

export function CollapsibleSection({
  title,
  icon,
  summary,
  defaultOpen = true,
  children,
}: CollapsibleSectionProps) {
  const [isOpen, setIsOpen] = useState(defaultOpen);

  return (
    <section className="ui-section">
      <button
        type="button"
        className="ui-section-trigger"
        aria-expanded={isOpen}
        onClick={() => setIsOpen((prev) => !prev)}
      >
        <span className="ui-section-title-group">
          {icon}
          <span>{title}</span>
        </span>
        {summary && <span className="ui-section-meta">{summary}</span>}
        <ChevronDown
          size={14}
          className={`ui-section-chevron ${isOpen ? 'is-open' : ''}`}
        />
      </button>

      {isOpen && <div className="ui-section-body">{children}</div>}
    </section>
  );
}
