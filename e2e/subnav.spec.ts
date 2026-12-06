import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { ROUTES, isMobileProject, openMenuIfNeeded } from './helpers';

const DEMO_HEADING = 'Demo: sign with a private key, verify with a public key';

const sectionList = (page: Page) =>
  page.getByRole('navigation', { name: 'Topics' }).getByRole('list', { name: 'On this page' });

// Every h2 in the page, including those inside a closed "Go deeper".
// An entry by its exact text, found even while the phone menu is closed (its links are then
// hidden, but their attributes can still be read).
const entry = (page: Page, text: string) =>
  page
    .locator('nav[aria-label="Topics"] .site-subnav a')
    .filter({ hasText: new RegExp(`^${text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`) });

const mainH2s = (page: Page) =>
  page.locator('main h2').evaluateAll((els) => els.map((el) => (el.textContent ?? '').trim()));

test.describe('On this page (sidebar sections)', () => {
  for (const route of ROUTES) {
    test(`/${route} lists its h2 sections under its nav entry`, async ({ page }) => {
      await page.goto(route);
      await openMenuIfNeeded(page);
      const list = sectionList(page);
      await expect(list.getByRole('link')).toHaveText(await mainH2s(page));
      // The list sits inside the entry of the current page, and only there.
      await expect(
        page
          .getByRole('navigation', { name: 'Topics' })
          .locator('li:has(> a[aria-current="page"]) > ul'),
      ).toHaveCount(1);
      // Every entry points at a heading that exists, with the id in its address.
      const targets = await list.getByRole('link').evaluateAll((links) =>
        links.map((a) => {
          const id = (a.getAttribute('href') ?? '').slice(1);
          return document.getElementById(id)?.tagName ?? null;
        }),
      );
      expect(targets.every((tag) => tag === 'H2')).toBe(true);
    });
  }

  test('shows the demo under Public and private keys, and links to it', async ({ page }) => {
    await page.goto('public-and-private-keys');
    await openMenuIfNeeded(page);
    const entry = page
      .getByRole('navigation', { name: 'Topics' })
      .locator('li:has(> a[aria-current="page"])');
    await expect(entry.locator('> a')).toHaveText('Public and private keys');
    await expect(entry.getByRole('link', { name: DEMO_HEADING })).toHaveAttribute(
      'href',
      '#demo-3-heading',
    );
  });

  test('moves focus to the heading, updates the address, and marks the entry', async ({ page }) => {
    await page.goto('public-and-private-keys');
    await openMenuIfNeeded(page);
    await sectionList(page).getByRole('link', { name: DEMO_HEADING }).click();
    const heading = page.locator('#demo-3-heading');
    await expect(heading).toBeFocused();
    await expect(page).toHaveURL(/\/public-and-private-keys#demo-3-heading$/);
    await expect(heading).toBeInViewport();
    // The heading is not hidden behind anything and its focus ring is visible.
    const ring = await heading.evaluate((el) => getComputedStyle(el).outlineWidth);
    expect(parseFloat(ring)).toBeGreaterThanOrEqual(3);
    await expect(entry(page, DEMO_HEADING)).toHaveAttribute('aria-current', 'location');
  });

  test('closes the phone menu after an entry is chosen', async ({ page }, testInfo) => {
    test.skip(!isMobileProject(testInfo), 'The menu only exists on a phone.');
    await page.goto('public-and-private-keys');
    await openMenuIfNeeded(page);
    await expect(sectionList(page)).toBeVisible();
    await sectionList(page).getByRole('link', { name: 'What a key pair is' }).click();
    await expect(page.getByRole('navigation', { name: 'Topics' })).toBeHidden();
    await expect(page.getByRole('heading', { name: 'What a key pair is' })).toBeFocused();
    await expect(page.getByRole('heading', { name: 'What a key pair is' })).toBeInViewport();
  });

  test('works with the keyboard: tabbable links, Enter moves focus to the heading', async ({
    page,
  }) => {
    await page.goto('public-and-private-keys');
    await openMenuIfNeeded(page);
    const parent = page
      .getByRole('navigation', { name: 'Topics' })
      .getByRole('link', { name: 'Public and private keys', exact: true });
    await parent.focus();
    await page.keyboard.press('Tab');
    const first = sectionList(page).getByRole('link').first();
    await expect(first).toBeFocused();
    // Tab walks down the entries in order.
    await page.keyboard.press('Tab');
    await expect(sectionList(page).getByRole('link').nth(1)).toBeFocused();
    await page.keyboard.press('Shift+Tab');
    await page.keyboard.press('Enter');
    await expect(page.getByRole('main').getByRole('heading', { level: 2 }).first()).toBeFocused();
  });

  test('keeps the skip link and the focus on main when the page changes', async ({ page }) => {
    await page.goto('public-and-private-keys');
    await page.keyboard.press('Tab');
    const skip = page.getByRole('link', { name: 'Skip to main content' });
    await expect(skip).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(page.getByRole('main')).toBeFocused();
    // Navigating to another page still moves focus to <main>, and the list changes with the page.
    await openMenuIfNeeded(page);
    await page
      .getByRole('navigation', { name: 'Topics' })
      .getByRole('link', { name: 'RSA key sizes', exact: true })
      .click();
    await expect(page.getByRole('main')).toBeFocused();
    await openMenuIfNeeded(page);
    await expect(sectionList(page).getByRole('link')).toHaveText(await mainH2s(page));
    await expect(sectionList(page).getByRole('link', { name: DEMO_HEADING })).toHaveCount(0);
  });

  test('opens a page at a section named in the address, and marks it', async ({ page }) => {
    await page.goto('public-and-private-keys#sign-with-the-private-key-verify-with-the-public-key');
    const heading = page.getByRole('heading', {
      level: 2,
      name: 'Sign with the private key, verify with the public key',
    });
    await expect(heading).toBeFocused();
    await expect(heading).toBeInViewport();
    await expect(
      entry(page, 'Sign with the private key, verify with the public key'),
    ).toHaveAttribute('aria-current', 'location');
  });

  test('works on the per-page address GitHub Pages serves (a trailing slash)', async ({ page }) => {
    await page.goto('tls/');
    await expect(page).toHaveURL(/\/Crypto-Classroom\/tls$/);
    await openMenuIfNeeded(page);
    await expect(sectionList(page).getByRole('link')).toHaveText(await mainH2s(page));
  });

  test('opens a closed Go deeper that holds the chosen heading', async ({ page }) => {
    await page.goto('ml-dsa');
    await openMenuIfNeeded(page);
    const name = 'Module-LWE, module-SIS, and hash-based signatures';
    const heading = page.locator('main h2', { hasText: name });
    const details = page.locator('details.go-deeper', {
      has: page.locator('h2', { hasText: name }),
    });
    await expect(details).not.toHaveAttribute('open', '');
    await sectionList(page).getByRole('link', { name }).click();
    await expect(details).toHaveAttribute('open', '');
    await expect(heading).toBeFocused();
    await expect(heading).toBeInViewport();
  });

  test('marks the section being read as the page scrolls (scrollspy)', async ({
    page,
  }, testInfo) => {
    test.skip(
      isMobileProject(testInfo),
      'The scroll check uses the always-visible desktop sidebar.',
    );
    await page.setViewportSize({ width: 1280, height: 720 });
    await page.goto('practices');
    const links = sectionList(page).getByRole('link');
    const names = await links.allTextContents();
    expect(names.length).toBeGreaterThan(3);
    const headings = page.getByRole('main').getByRole('heading', { level: 2 });
    const count = await headings.count();
    for (let i = 0; i < count; i += 1) {
      // Put the heading near the top of the window, as a reader scrolling down would.
      await headings.nth(i).evaluate((el) => {
        window.scrollTo(0, el.getBoundingClientRect().top + window.scrollY - 40);
      });
      // The expected section follows the rule: the last heading in the upper 30% of the window.
      const expected = await page.evaluate(() => {
        const line = window.innerHeight * 0.3;
        let current = '';
        for (const h of document.querySelectorAll('main h2')) {
          if (h.getClientRects().length === 0) continue;
          if (h.getBoundingClientRect().top > line) break;
          current = (h.textContent ?? '').trim();
        }
        return current;
      });
      expect(expected).toBe(names[i]);
      await expect(sectionList(page).locator('a[aria-current="location"]')).toHaveText(expected);
      await expect(sectionList(page).locator('a[aria-current="location"]')).toHaveCount(1);
    }
    // Back above the first heading, nothing is marked.
    await page.evaluate(() => window.scrollTo(0, 0));
    await expect(sectionList(page).locator('a[aria-current="location"]')).toHaveCount(0);
  });

  test('has no accessibility violations with a section marked', async ({ page }, testInfo) => {
    test.skip(isMobileProject(testInfo), 'The marked entry is checked on the desktop sidebar.');
    await page.goto('public-and-private-keys#demo-3-heading');
    await expect(entry(page, DEMO_HEADING)).toHaveAttribute('aria-current', 'location');
    const results = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
      .analyze();
    expect(results.violations).toEqual([]);
  });

  test('the phone menu with the sections list open has no violations', async ({
    page,
  }, testInfo) => {
    test.skip(!isMobileProject(testInfo), 'The menu only exists on a phone.');
    await page.goto('public-and-private-keys');
    await openMenuIfNeeded(page);
    await expect(sectionList(page)).toBeVisible();
    const results = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
      .analyze();
    expect(results.violations).toEqual([]);
  });

  test('keeps readable colors on the marked entry in this theme', async ({ page }, testInfo) => {
    test.skip(isMobileProject(testInfo), 'The marked entry is checked on the desktop sidebar.');
    await page.goto('public-and-private-keys#demo-3-heading');
    const colors = await sectionList(page)
      .locator('a[aria-current="location"]')
      .evaluate((el) => {
        const s = getComputedStyle(el);
        return { color: s.color, background: s.backgroundColor, weight: s.fontWeight };
      });
    const channels = (rgb: string) =>
      rgb
        .match(/[\d.]+/g)!
        .slice(0, 3)
        .map(Number);
    const luminance = ([r, g, b]: number[]) => {
      const lin = (v: number) => {
        const c = v / 255;
        return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
      };
      return 0.2126 * lin(r!) + 0.7152 * lin(g!) + 0.0722 * lin(b!);
    };
    const [a, b] = [luminance(channels(colors.color)), luminance(channels(colors.background))];
    const ratio = (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
    expect(ratio).toBeGreaterThanOrEqual(4.5);
    expect(Number(colors.weight)).toBeGreaterThanOrEqual(700);
  });
});
