import { expect, test, type Page } from '@playwright/test';
import { isMobileProject } from './helpers';

// Every flow diagram on the site: step, arrow, step, arrow, step. These checks measure the
// real layout, so they fail if a box wraps and leaves an arrow hanging, if an arrow ends up
// outside the gap between its two boxes, or if anything spills past its container.
const DIAGRAM_PAGES = [
  { path: '', figures: 1 },
  { path: 'how-encryption-works', figures: 1 },
  { path: 'public-and-private-keys', figures: 1 },
  { path: 'certificates', figures: 1 },
];

// 1280 and wider must be a row; 360 must be a column. The widths between depend on the room the
// diagram has beside the sidebar, so there only the geometry rules are checked.
const WIDTHS = [
  { width: 360, mode: 'column' },
  { width: 1024, mode: 'either' },
  { width: 1280, mode: 'row' },
  { width: 1440, mode: 'row' },
  { width: 1920, mode: 'row' },
] as const;

interface Box {
  l: number;
  r: number;
  t: number;
  b: number;
}

interface FlowMeasure {
  flow: Box & { scrollWidth: number; clientWidth: number };
  items: {
    kind: 'card' | 'arrow' | 'other';
    box: Box;
    hidden: boolean;
    text: string;
    overflowX: number;
    label?: Box;
    svg?: Box & { which: string };
  }[];
  figure: Box;
}

async function measure(page: Page): Promise<FlowMeasure[]> {
  return page.evaluate(() => {
    const box = (el: Element): Box => {
      const r = el.getBoundingClientRect();
      return { l: r.left, r: r.right, t: r.top, b: r.bottom };
    };
    return [...document.querySelectorAll('.diagram-flow')].map((flow) => ({
      flow: { ...box(flow), scrollWidth: flow.scrollWidth, clientWidth: flow.clientWidth },
      figure: box(flow.closest('figure')!),
      items: [...flow.children].map((el) => {
        const kind = el.classList.contains('diagram-card')
          ? ('card' as const)
          : el.classList.contains('diagram-arrow')
            ? ('arrow' as const)
            : ('other' as const);
        const visibleSvg = [...el.querySelectorAll('svg')].find(
          (svg) => getComputedStyle(svg).display !== 'none',
        );
        const label = el.querySelector('.diagram-arrow-label');
        return {
          kind,
          box: box(el),
          hidden: el.getAttribute('aria-hidden') === 'true',
          text: (el.textContent ?? '').trim(),
          overflowX: el.scrollWidth - el.clientWidth,
          label: label ? box(label) : undefined,
          svg: visibleSvg
            ? { ...box(visibleSvg), which: visibleSvg.getAttribute('class') ?? '' }
            : undefined,
        };
      }),
    }));
  });
}

const within = (inner: Box, outer: Box, slack = 1) =>
  inner.l >= outer.l - slack &&
  inner.r <= outer.r + slack &&
  inner.t >= outer.t - slack &&
  inner.b <= outer.b + slack;

test.describe('flow diagrams', () => {
  test.beforeEach(({ browserName }, testInfo) => {
    test.skip(
      browserName !== 'chromium' || isMobileProject(testInfo),
      'Widths are set by the test; the desktop projects run it.',
    );
  });

  for (const { path, figures } of DIAGRAM_PAGES) {
    for (const { width, mode } of WIDTHS) {
      test(`/${path} at ${width}px: every arrow joins its source and target, nothing overflows`, async ({
        page,
      }) => {
        await page.setViewportSize({ width, height: 900 });
        await page.goto(path);
        await expect(page.locator('.diagram-flow').first()).toBeVisible();
        const flows = await measure(page);
        expect(flows.length).toBeGreaterThanOrEqual(figures);

        for (const { flow, items, figure } of flows) {
          // Order in the page: card, arrow, card, arrow, card. No orphan arrow at either end.
          expect(items.map((i) => i.kind)).toEqual(['card', 'arrow', 'card', 'arrow', 'card']);
          const row = Math.abs(items[0]!.box.t - items[2]!.box.t) < 2;
          if (mode === 'row') expect(row, 'a row at this width').toBe(true);
          if (mode === 'column') expect(row, 'a column at this width').toBe(false);

          for (const [index, item] of items.entries()) {
            if (item.kind !== 'arrow') continue;
            const source = items[index - 1]!;
            const target = items[index + 1]!;
            const middle = (item.box.t + item.box.b) / 2;
            const centre = (item.box.l + item.box.r) / 2;
            if (row) {
              // Left to right, in the gap between the two boxes, level with both.
              expect(source.box.r).toBeLessThanOrEqual(item.box.l + 1);
              expect(item.box.r).toBeLessThanOrEqual(target.box.l + 1);
              expect(middle).toBeGreaterThan(source.box.t);
              expect(middle).toBeLessThan(source.box.b);
              expect(middle).toBeGreaterThan(target.box.t);
              expect(middle).toBeLessThan(target.box.b);
              expect(item.svg?.which).toContain('diagram-arrow-svg-right');
              // The arrow's label is above its own line, inside the arrow's box.
              expect(item.label!.b).toBeLessThanOrEqual(item.svg!.t + 1);
            } else {
              // Top to bottom, in the gap between the two boxes, centered under the source.
              expect(source.box.b).toBeLessThanOrEqual(item.box.t + 1);
              expect(item.box.b).toBeLessThanOrEqual(target.box.t + 1);
              expect(centre).toBeGreaterThan(source.box.l);
              expect(centre).toBeLessThan(source.box.r);
              expect(centre).toBeGreaterThan(target.box.l);
              expect(centre).toBeLessThan(target.box.r);
              expect(item.svg?.which).toContain('diagram-arrow-svg-down');
              expect(item.label!.b).toBeLessThanOrEqual(item.svg!.t + 1);
            }
            // The label stays attached to its arrow, and the arrow is hidden from screen readers.
            expect(within(item.label!, item.box)).toBe(true);
            expect(within(item.svg!, item.box)).toBe(true);
            expect(item.hidden).toBe(true);
            expect(item.text.length).toBeGreaterThan(0);
          }

          // Nothing spills: not the flow, not a box, not the page.
          expect(flow.scrollWidth).toBeLessThanOrEqual(flow.clientWidth + 1);
          for (const item of items) {
            expect(within(item.box, flow, 1), `${item.kind} inside its flow`).toBe(true);
            expect(item.overflowX).toBeLessThanOrEqual(1);
          }
          expect(within(flow, figure, 1)).toBe(true);
        }

        const page_ = await page.evaluate(() => ({
          scroll: document.documentElement.scrollWidth,
          client: document.documentElement.clientWidth,
        }));
        expect(page_.scroll).toBeLessThanOrEqual(page_.client);
      });
    }
  }

  test('the three-card grid on Where it is used has no arrows and stays inside its figure', async ({
    page,
  }) => {
    for (const width of [360, 1024, 1440, 1920]) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto('types-and-uses');
      const grid = page.locator('.type-grid');
      await expect(grid).toBeVisible();
      await expect(page.locator('.diagram-arrow')).toHaveCount(0);
      const result = await grid.evaluate((el) => ({
        scroll: el.scrollWidth - el.clientWidth,
        cards: [...el.children].map(
          (c) => c.getBoundingClientRect().right - el.getBoundingClientRect().right,
        ),
      }));
      expect(result.scroll).toBeLessThanOrEqual(1);
      for (const overshoot of result.cards) expect(overshoot).toBeLessThanOrEqual(1);
    }
  });

  // Fonts differ between machines (CI has wider ones than a laptop). A very wide font must make the
  // arrow box wider, not let a label spill out of it or past the figure.
  test('arrow labels stay inside their arrow boxes in a wide font', async ({ page }) => {
    for (const path of DIAGRAM_PAGES.map((p) => p.path)) {
      for (const width of [360, 1280]) {
        await page.setViewportSize({ width, height: 900 });
        await page.goto(path);
        await page.addStyleTag({ content: '* { font-family: monospace !important; }' });
        const result = await page.locator('.diagram-arrow').evaluateAll((arrows) =>
          arrows.map((arrow) => {
            const label = arrow.querySelector('.diagram-arrow-label')!;
            const a = arrow.getBoundingClientRect();
            const l = label.getBoundingClientRect();
            const range = document.createRange();
            range.selectNodeContents(label);
            const t = range.getBoundingClientRect();
            return {
              left: Math.min(l.left, t.left) - a.left,
              right: a.right - Math.max(l.right, t.right),
            };
          }),
        );
        for (const r of result) {
          expect(r.left).toBeGreaterThanOrEqual(-1);
          expect(r.right).toBeGreaterThanOrEqual(-1);
        }
      }
    }
  });
});
