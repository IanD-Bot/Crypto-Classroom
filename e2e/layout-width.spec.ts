import { expect, test } from '@playwright/test';
import { ROUTES, isMobileProject } from './helpers';

// The page uses the width it is given, tables never break inside a word, and nothing makes the
// page scroll sideways, from a phone to a wide monitor.
const WIDTHS = [360, 1024, 1440, 1920];

// The table cells, the glossary, the diagram boxes, the handshake messages, and the sidebar.
const WORD_SELECTOR =
  'th, td, dt, dd, .diagram-card, .diagram-arrow-label, .handshake-message, .site-nav a, h1, h2, h3';

test.describe('page width, tables, and words', () => {
  test.beforeEach(({ browserName }, testInfo) => {
    test.skip(
      browserName !== 'chromium' || isMobileProject(testInfo),
      'Widths are set by the test; the desktop projects run it.',
    );
  });

  for (const width of WIDTHS) {
    test.describe(`at ${width}px`, () => {
      test.use({ viewport: { width, height: 900 } });

      for (const route of ROUTES) {
        test(`/${route}: no sideways scroll and no word broken across lines`, async ({ page }) => {
          await page.goto(route);
          await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
          if (width < 900) {
            // The sidebar's entries only take up room when the phone menu is open.
            await page.getByRole('button', { name: 'Menu' }).click();
          }

          const overflow = await page.evaluate(() => ({
            page: document.documentElement.scrollWidth - document.documentElement.clientWidth,
            wide: [...document.querySelectorAll('main *')]
              .filter((el) => {
                const r = el.getBoundingClientRect();
                return r.width > 0 && r.right > document.documentElement.clientWidth + 1;
              })
              .map((el) => `${el.tagName.toLowerCase()}.${el.className}`)
              .slice(0, 5),
            wraps: [...document.querySelectorAll('.estimate-table-wrap')].map(
              (el) => el.scrollWidth - el.clientWidth,
            ),
          }));
          expect(overflow.page, 'page scrolls sideways').toBeLessThanOrEqual(0);
          expect(overflow.wide, 'elements past the right edge').toEqual([]);
          for (const extra of overflow.wraps)
            expect(extra, 'table wrapper scrolls').toBeLessThanOrEqual(1);

          const broken = await page.evaluate((selector) => {
            const found: string[] = [];
            for (const el of document.querySelectorAll(selector)) {
              // Skip what is not drawn: the clipped header row of a stacked table, visually hidden text.
              const own = el.getBoundingClientRect();
              if (own.width < 5 || own.height < 5) continue;
              const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
              for (let node = walker.nextNode(); node; node = walker.nextNode()) {
                const parent = node.parentElement;
                if (!parent || parent.closest('.visually-hidden')) continue;
                const text = node.nodeValue ?? '';
                // A hyphen, dash, slash, or dot is a place where a line may break; a word is
                // the text between them.
                for (const match of text.matchAll(/[^\s\-\u2010-\u2015/.]+/g)) {
                  const range = document.createRange();
                  range.setStart(node, match.index);
                  range.setEnd(node, match.index + match[0].length);
                  const tops = [...range.getClientRects()].map((r) => r.top);
                  if (tops.length > 1 && Math.max(...tops) - Math.min(...tops) > 3) {
                    found.push(`${match[0]} (in ${el.tagName.toLowerCase()}.${el.className})`);
                  }
                }
              }
            }
            return found;
          }, WORD_SELECTOR);
          expect(broken, 'words broken across lines').toEqual([]);
        });
      }

      test('the content column uses the width it is given', async ({ page }) => {
        await page.goto('rsa-key-sizes');
        await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
        const sizes = await page.evaluate(() => {
          const width = (selector: string) =>
            document.querySelector(selector)?.getBoundingClientRect().width ?? 0;
          return {
            viewport: document.documentElement.clientWidth,
            main: width('main'),
            table: width('.estimate-table-wrap'),
            lede: width('main > p'),
            sidebar: width('.site-nav'),
            remPx: parseFloat(getComputedStyle(document.documentElement).fontSize),
          };
        });
        const sidebar = width >= 900 ? sizes.sidebar : 0;
        // The column fills what the sidebar leaves (less its padding), at every window width.
        expect(sizes.main).toBeGreaterThanOrEqual(sizes.viewport - sidebar - 1);
        // Reading text keeps a comfortable line; the table may use up to 80rem.
        expect(sizes.lede).toBeLessThanOrEqual(48 * sizes.remPx + 1);
        const room = sizes.main - 2 * 32;
        expect(sizes.table).toBeGreaterThanOrEqual(Math.min(room, 80 * sizes.remPx) - 80);
        if (width >= 1440) expect(sizes.table).toBeGreaterThan(48 * sizes.remPx);
      });

      test('the RSA table is a table with whole words, or stacked cards on a phone', async ({
        page,
      }) => {
        await page.goto('rsa-key-sizes');
        const table = page.locator('.estimate-table');
        await expect(table).toBeVisible();
        const info = await page.evaluate(() => {
          const t = document.querySelector('.estimate-table')!;
          const row = t.querySelector('tbody th[scope="row"]')!;
          // Count the lines of text: a cell is as tall as its row, so its own height says nothing.
          const range = document.createRange();
          range.selectNodeContents(row);
          const tops = new Set([...range.getClientRects()].map((r) => Math.round(r.top)));
          return {
            display: getComputedStyle(t).display,
            rowHeaderLines: tops.size,
            rowText: (row.textContent ?? '').trim(),
          };
        });
        if (width >= 1024) {
          expect(info.display).toBe('table');
          // "1024 bits" stays on one line: it is not split into 10 / 24 / bit / s.
          expect(info.rowHeaderLines).toBe(1);
        } else {
          expect(info.display).toBe('block');
        }
        expect(info.rowText).toBe('1024 bits');
        // The wrapper is a labeled, keyboard-focusable region, so a narrow window can scroll it.
        const wrap = page.getByRole('region', { name: /RSA key size estimates/ });
        await wrap.focus();
        await expect(wrap).toBeFocused();
      });
    });
  }
});
