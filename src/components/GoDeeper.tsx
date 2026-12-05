import type { ReactNode } from 'react';

interface GoDeeperProps {
  children: ReactNode;
  /** Summary text. Defaults to "Go deeper". */
  title?: string;
  /** Start expanded. Pages should leave this off so the plain text comes first. */
  defaultOpen?: boolean;
}

/**
 * The technical section of a page, collapsed by default. It is a native
 * <details> element, so it works with the keyboard (Enter or Space on the
 * summary) and screen readers announce its expanded or collapsed state without
 * any extra ARIA.
 */
export function GoDeeper({ children, title = 'Go deeper', defaultOpen = false }: GoDeeperProps) {
  return (
    <details className="go-deeper" open={defaultOpen}>
      <summary>
        <span>{title}</span>
        <span className="go-deeper-hint">technical detail</span>
      </summary>
      <div className="go-deeper-body">{children}</div>
    </details>
  );
}
