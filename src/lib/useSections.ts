import { useEffect, useState, useSyncExternalStore } from 'react';
import {
  activeSectionId,
  getSections,
  subscribeToSections,
  type PageSection,
} from './pageSections';

/** The headings of the current page, as the sidebar sees them. */
export function usePageSections(): readonly PageSection[] {
  return useSyncExternalStore(subscribeToSections, getSections, getSections);
}

/**
 * Scrollspy: which section is being read. IntersectionObserver reports whenever a heading enters
 * or leaves the upper part of the window, and each report re-reads the heading positions. A
 * click on a link sets the section right away, because the last short sections may never scroll
 * high enough to count.
 */
export function useActiveSection(sections: readonly PageSection[]) {
  const [state, setState] = useState<{ key: string; id: string | null }>({ key: '', id: null });
  const key = sections.map((s) => s.id).join('|');

  useEffect(() => {
    if (sections.length === 0) return;
    const update = () => setState({ key, id: activeSectionId(sections, document) });
    const headings = sections
      .map((s) => document.getElementById(s.id))
      .filter((el): el is HTMLElement => el !== null);
    let observer: IntersectionObserver | undefined;
    if (typeof IntersectionObserver !== 'undefined') {
      // Watch a band across the top 30% of the window: a heading crosses its edge exactly when
      // it becomes, or stops being, the section being read.
      observer = new IntersectionObserver(update, { rootMargin: '0px 0px -70% 0px' });
      headings.forEach((heading) => observer?.observe(heading));
    }
    const first = requestAnimationFrame(update);
    return () => {
      cancelAnimationFrame(first);
      observer?.disconnect();
    };
    // `key` stands for `sections`: the list is replaced only when its ids change.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  const id = state.key === key ? state.id : null;
  return [id, (next: string) => setState({ key, id: next })] as const;
}
