import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { contrastRatio } from '../src/lib/contrast';

const css = readFileSync(join(__dirname, '..', 'src', 'styles', 'theme.css'), 'utf8');

/** Read `--name: #hex;` declarations out of one CSS block. */
function readTokens(block: string): Record<string, string> {
  const tokens: Record<string, string> = {};
  for (const match of block.matchAll(/(--[a-z0-9-]+):\s*(#[0-9a-fA-F]{3,6})\s*;/g)) {
    tokens[match[1] as string] = match[2] as string;
  }
  return tokens;
}

const darkStart = css.indexOf('@media (prefers-color-scheme: dark)');
if (darkStart < 0) {
  throw new Error('theme.css has no dark-mode block');
}
const light = readTokens(css.slice(0, darkStart));
const dark = { ...light, ...readTokens(css.slice(darkStart)) };

/** [foreground token, background token, label]. WCAG AA 1.4.3: 4.5:1 for text. */
const TEXT_PAIRS: ReadonlyArray<readonly [string, string, string]> = [
  ['--color-text', '--color-bg', 'body text on page'],
  ['--color-text', '--color-surface', 'body text on header, nav, footer, cards'],
  ['--color-text-muted', '--color-bg', 'muted text on page'],
  ['--color-text-muted', '--color-surface', 'muted text on surfaces'],
  ['--color-link', '--color-bg', 'links on page'],
  ['--color-link', '--color-surface', 'links on surfaces and nav'],
  ['--color-link-visited', '--color-bg', 'visited links on page'],
  ['--color-link-visited', '--color-surface', 'visited links on surfaces'],
  ['--color-accent-text', '--color-accent', 'button and skip link text'],
  ['--color-control-text', '--color-control-bg', 'form control text and drop-down options'],
  ['--color-placeholder', '--color-control-bg', 'placeholder text'],
  ['--color-code-text', '--color-code-bg', 'code'],
  ['--color-note-text', '--color-note-bg', 'demo disclaimer text'],
  ['--color-nav-active-text', '--color-nav-active-bg', 'current nav item'],
  ['--color-selection-text', '--color-selection-bg', 'selected text'],
  ['--color-error-text', '--color-error-bg', 'demo error text'],
  ['--color-ok-text', '--color-ok-bg', 'demo success text'],
];

/** WCAG AA 1.4.11: 3:1 for UI component boundaries, focus rings, and scrollbars. */
const UI_PAIRS: ReadonlyArray<readonly [string, string, string]> = [
  ['--color-border', '--color-bg', 'borders on page'],
  ['--color-border', '--color-surface', 'borders on surfaces'],
  ['--color-control-border', '--color-bg', 'form control border on page'],
  ['--color-control-border', '--color-surface', 'form control border on surfaces'],
  ['--color-control-border', '--color-control-bg', 'form control border on its own fill'],
  ['--color-accent', '--color-bg', 'button fill on page'],
  ['--color-focus', '--color-bg', 'focus ring on page'],
  ['--color-focus', '--color-surface', 'focus ring on surfaces'],
  ['--color-note-border', '--color-bg', 'demo disclaimer border'],
  ['--color-error-border', '--color-bg', 'demo error border'],
  ['--color-error-border', '--color-error-bg', 'demo error border on its fill'],
  ['--color-ok-border', '--color-bg', 'demo success border'],
  ['--color-ok-border', '--color-ok-bg', 'demo success border on its fill'],
  ['--color-scrollbar-thumb', '--color-scrollbar-track', 'scrollbar thumb on track'],
  ['--color-nav-active-bg', '--color-surface', 'current nav item shape (informational)'],
];

function check(
  themeName: string,
  tokens: Record<string, string>,
  pairs: ReadonlyArray<readonly [string, string, string]>,
  minimum: number,
) {
  for (const [fg, bg, label] of pairs) {
    // The current-nav-item fill is also marked by bold text and aria-current, so
    // it is not a required 3:1 shape; skip the informational row.
    if (label.endsWith('(informational)')) continue;
    it(`${themeName}: ${label} (${fg} on ${bg}) is at least ${minimum}:1`, () => {
      const foreground = tokens[fg];
      const background = tokens[bg];
      expect(foreground, `${fg} is defined`).toBeDefined();
      expect(background, `${bg} is defined`).toBeDefined();
      expect(contrastRatio(foreground as string, background as string)).toBeGreaterThanOrEqual(
        minimum,
      );
    });
  }
}

describe('theme contrast (WCAG AA)', () => {
  check('light', light, TEXT_PAIRS, 4.5);
  check('dark', dark, TEXT_PAIRS, 4.5);
  check('light', light, UI_PAIRS, 3);
  check('dark', dark, UI_PAIRS, 3);

  it('defines the same tokens in light and dark', () => {
    const darkOnly = readTokens(css.slice(darkStart));
    expect(Object.keys(darkOnly).sort()).toEqual(Object.keys(light).sort());
  });
});
