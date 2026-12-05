import { render } from '@testing-library/react';
import type { ReactElement } from 'react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { GLOSSARY } from './lib/glossary';
import { Certificates } from './pages/Certificates';
import { Home } from './pages/Home';
import { HowEncryptionWorks } from './pages/HowEncryptionWorks';
import { MlDsa } from './pages/MlDsa';
import { PostQuantum } from './pages/PostQuantum';
import { PublicAndPrivateKeys } from './pages/PublicAndPrivateKeys';
import { RsaKeySizes } from './pages/RsaKeySizes';
import { TlsHistory } from './pages/TlsHistory';
import { TypesAndUses } from './pages/TypesAndUses';

// Acronym-like tokens that appear in the text of the earlier pages but are not
// glossary terms.
const NOT_TERMS = new Set([
  'EC', // the "(EC)" in "(EC)DHE"; covered by the Diffie–Hellman entry
  'GHz', // a unit of frequency
  'TWVldCBtZSBhdCBub29u', // the Base64 form of "Meet me at noon", shown as an example
  'URL', // generic web vocabulary
  'URLSession', // an Apple programming interface named in a source's wording
]);

const TOKEN =
  /(?<![\w/#.-])(?:[A-Z]{2,}[A-Za-z0-9+]*|[A-Z][a-z]+[A-Z][A-Za-z0-9]*)(?:\.\d+)?(?:[-–][A-Za-z0-9+]+)*(?![\w])/g;

const KNOWN = new Set(
  GLOSSARY.flatMap((entry) => [entry.term, ...(entry.aka ?? [])]).map((name) => name.toLowerCase()),
);

/** True if the token, or the part before a hyphen such as "ML-DSA-65" to "ML-DSA", is a glossary key. */
function isCovered(token: string): boolean {
  if (NOT_TERMS.has(token)) return true;
  const parts = token.toLowerCase().split(/[-–]/);
  for (let end = parts.length; end > 0; end -= 1) {
    if (KNOWN.has(parts.slice(0, end).join('-'))) return true;
  }
  return false;
}

const BLOCK_TAGS = new Set([
  'ADDRESS',
  'ARTICLE',
  'ASIDE',
  'BLOCKQUOTE',
  'BUTTON',
  'DD',
  'DETAILS',
  'DIV',
  'DL',
  'DT',
  'FIGCAPTION',
  'FIGURE',
  'FOOTER',
  'H1',
  'H2',
  'H3',
  'H4',
  'HEADER',
  'LABEL',
  'LI',
  'MAIN',
  'NAV',
  'OL',
  'OPTION',
  'P',
  'PRE',
  'SECTION',
  'SELECT',
  'SUMMARY',
  'TD',
  'TH',
  'TR',
  'UL',
]);

function blockOf(node: Node, root: Element): Element {
  let element = node.parentElement;
  while (element && element !== root && !BLOCK_TAGS.has(element.tagName)) {
    element = element.parentElement;
  }
  return element ?? root;
}

/**
 * The text a visitor reads on the page, without the numbered source list.
 * Text in different blocks is separated by a space so that neighboring words never join.
 */
function visibleText(ui: ReactElement): string {
  const { container, unmount } = render(<MemoryRouter>{ui}</MemoryRouter>);
  const copy = container.cloneNode(true) as Element;
  unmount();
  copy.querySelector('section[aria-label="Sources"]')?.remove();
  const walker = document.createTreeWalker(copy, NodeFilter.SHOW_TEXT);
  let text = '';
  let previous: Element | null = null;
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    const block = blockOf(node, copy);
    if (previous !== null && block !== previous) text += ' ';
    text += node.textContent ?? '';
    previous = block;
  }
  return text;
}

const EARLIER_PAGES: readonly [string, ReactElement][] = [
  ['Home', <Home key="home" />],
  ['How encryption works', <HowEncryptionWorks key="how" />],
  ['Types and uses', <TypesAndUses key="types" />],
  ['Public and private keys', <PublicAndPrivateKeys key="keys" />],
  ['RSA key sizes', <RsaKeySizes key="sizes" />],
  ['Certificates', <Certificates key="certs" />],
  ['TLS history', <TlsHistory key="tls" />],
  ['Post-quantum', <PostQuantum key="pq" />],
  ['ML-DSA', <MlDsa key="mldsa" />],
];

describe('the glossary covers the terms used on the earlier pages', () => {
  it.each(EARLIER_PAGES)('every acronym and protocol name on "%s" is defined', (_name, page) => {
    const tokens = new Set(visibleText(page).match(TOKEN) ?? []);
    expect(tokens.size).toBeGreaterThan(0);
    const undefinedTerms = [...tokens].filter((token) => !isCovered(token));
    expect(undefinedTerms).toEqual([]);
  });
});
