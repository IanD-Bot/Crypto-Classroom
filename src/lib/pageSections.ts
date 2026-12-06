// The "On this page" list in the sidebar. Every page is plain React content, and the static
// per-route HTML only carries the page shell, so the list is built from the page's own h2
// headings once the page has rendered. That works the same for a client-side navigation, for
// a page opened at its own address (such as /tls/), and for a page opened at a heading.

export interface PageSection {
  /** The id of the h2, also the fragment of its link. */
  readonly id: string;
  /** The heading text. */
  readonly text: string;
}

/** A readable, stable id for a heading: lowercase words joined by hyphens. */
export function slugify(text: string): string {
  const slug = text
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 64)
    .replace(/-+$/, '');
  return slug || 'section';
}

/**
 * Lists the h2 headings under `root` in page order. A heading that already has an id (the demo
 * headings, which other pages link to) keeps it. The others get an id made from their text, with
 * a number added when two headings would share one or the id is already used on the page. The id
 * depends only on the text and the order, so it is the same on every visit.
 */
export function collectSections(root: HTMLElement): PageSection[] {
  const headings = [...root.querySelectorAll<HTMLHeadingElement>('h2')];
  const taken = new Set(headings.map((heading) => heading.id).filter(Boolean));
  return headings.map((heading) => {
    if (!heading.id) {
      const base = slugify(heading.textContent ?? '');
      let id = base;
      for (let n = 2; taken.has(id) || root.ownerDocument.getElementById(id); n += 1) {
        id = `${base}-${n}`;
      }
      heading.id = id;
      taken.add(id);
    }
    return { id: heading.id, text: (heading.textContent ?? '').replace(/\s+/g, ' ').trim() };
  });
}

/**
 * The id of the section being read: the last heading whose top has reached the upper part of the
 * window. Headings that are not drawn (inside a closed "Go deeper") are skipped. Returns null
 * above the first heading.
 */
export function activeSectionId(sections: readonly PageSection[], doc: Document): string | null {
  const line = (doc.defaultView?.innerHeight ?? 0) * 0.3;
  let current: string | null = null;
  for (const section of sections) {
    const heading = doc.getElementById(section.id);
    if (!heading || heading.getClientRects().length === 0) continue;
    if (heading.getBoundingClientRect().top > line) break;
    current = section.id;
  }
  return current;
}

/** Opens any closed "Go deeper" around a heading, so the heading can be shown and focused. */
export function revealSection(heading: HTMLElement): void {
  for (let el = heading.parentElement; el; el = el.parentElement) {
    if (el instanceof HTMLDetailsElement) el.open = true;
  }
  heading.tabIndex = -1;
  heading.focus({ preventScroll: true });
  heading.scrollIntoView({ block: 'start' });
}

// A small store, so the Layout can publish what it found and the sidebar can read it without
// setting React state from an effect.
const EMPTY: readonly PageSection[] = [];
let current: readonly PageSection[] = EMPTY;
const listeners = new Set<() => void>();

export function subscribeToSections(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function getSections(): readonly PageSection[] {
  return current;
}

export function publishSections(next: readonly PageSection[]): void {
  const same =
    next.length === current.length &&
    next.every((s, i) => s.id === current[i]?.id && s.text === current[i]?.text);
  if (same) return;
  current = next.length === 0 ? EMPTY : next;
  listeners.forEach((listener) => listener());
}
