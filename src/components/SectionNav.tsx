import type { MouseEvent } from 'react';
import type { PageSection } from '../lib/pageSections';

interface SectionNavProps {
  sections: readonly PageSection[];
  activeId: string | null;
  onSelect: (id: string, event: MouseEvent<HTMLAnchorElement>) => void;
}

/** The indented list under the current page in the sidebar. */
export function SectionNav({ sections, activeId, onSelect }: SectionNavProps) {
  if (sections.length === 0) return null;
  return (
    <ul className="site-subnav" aria-label="On this page">
      {sections.map((section) => (
        <li key={section.id}>
          <a
            href={`#${section.id}`}
            aria-current={section.id === activeId ? 'location' : undefined}
            onClick={(event) => onSelect(section.id, event)}
          >
            {section.text}
          </a>
        </li>
      ))}
    </ul>
  );
}
