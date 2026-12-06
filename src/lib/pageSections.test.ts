import { describe, expect, it } from 'vitest';
import { collectSections, slugify } from './pageSections';

function pageWith(html: string): HTMLElement {
  document.body.innerHTML = `<main>${html}</main>`;
  return document.querySelector('main') as HTMLElement;
}

describe('slugify', () => {
  it('makes a lowercase hyphenated id', () => {
    expect(slugify('Encrypt with the public key, decrypt with the private key')).toBe(
      'encrypt-with-the-public-key-decrypt-with-the-private-key',
    );
    expect(slugify('  Shor’s algorithm, in plain language ')).toBe(
      'shor-s-algorithm-in-plain-language',
    );
    expect(slugify('Dual_EC_DRBG: a contrast')).toBe('dual-ec-drbg-a-contrast');
  });

  it('strips accents and falls back for text with no letters', () => {
    expect(slugify('Café')).toBe('cafe');
    expect(slugify('???')).toBe('section');
  });

  it('keeps ids short and never ends one with a hyphen', () => {
    const id = slugify('word '.repeat(40));
    expect(id.length).toBeLessThanOrEqual(64);
    expect(id.endsWith('-')).toBe(false);
  });
});

describe('collectSections', () => {
  it('lists only h2 headings, in page order, with ids that match', () => {
    const root = pageWith('<h1>Page</h1><h2>First</h2><h3>Detail</h3><h2>Second one</h2>');
    expect(collectSections(root)).toEqual([
      { id: 'first', text: 'First' },
      { id: 'second-one', text: 'Second one' },
    ]);
    expect(root.querySelectorAll('h2')[1]?.id).toBe('second-one');
  });

  it('keeps an id the heading already has', () => {
    const root = pageWith('<h2 id="demo-3-heading">Demo: sign</h2>');
    expect(collectSections(root)).toEqual([{ id: 'demo-3-heading', text: 'Demo: sign' }]);
  });

  it('numbers repeated headings and avoids ids used elsewhere on the page', () => {
    const root = pageWith('<h2>Sources</h2><h2>Sources</h2><div id="notes"></div><h2>Notes</h2>');
    expect(collectSections(root).map((s) => s.id)).toEqual(['sources', 'sources-2', 'notes-2']);
  });

  it('gives the same ids when it runs again', () => {
    const root = pageWith('<h2>One</h2><h2>One</h2>');
    const first = collectSections(root);
    expect(collectSections(root)).toEqual(first);
  });

  it('flattens whitespace and nested markup in the label', () => {
    const root = pageWith('<h2>Demo <span>1</span>:\n   Open</h2>');
    expect(collectSections(root)[0]?.text).toBe('Demo 1: Open');
  });
});
