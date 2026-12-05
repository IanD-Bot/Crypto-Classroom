import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Locator, type Page } from '@playwright/test';

const ROUTES = [
  { path: '', heading: 'Crypto Classroom' },
  { path: 'how-encryption-works', heading: 'How encryption works' },
  { path: 'types-and-uses', heading: 'Where it is used, and the types' },
  { path: 'public-and-private-keys', heading: 'Public and private keys' },
  { path: 'rsa-key-sizes', heading: 'RSA key sizes' },
  { path: 'certificates', heading: 'Certificate authorities' },
  { path: 'tls', heading: 'From SSL and TLS 1.0 to TLS 1.3' },
  { path: 'post-quantum', heading: 'Post-quantum cryptography' },
  { path: 'ml-dsa', heading: 'ML-DSA, ML-KEM, and SLH-DSA' },
  { path: 'practices', heading: 'Good practices and glossary' },
  { path: 'demos', heading: 'Demo index' },
  { path: 'about', heading: 'About and sources' },
];

const isMobile = (projectName: string) => projectName.startsWith('mobile');
const expectedScheme = (projectName: string) => (projectName.endsWith('dark') ? 'dark' : 'light');

/** Scripted focus on <main> must still show a 3px theme ring. */
async function expectVisibleFocusRing(target: Locator) {
  await expect(target).toBeFocused();
  const outline = await target.evaluate((el) => {
    const style = getComputedStyle(el);
    return { width: style.outlineWidth, style: style.outlineStyle, color: style.outlineColor };
  });
  expect(outline.style, 'focus ring style').not.toBe('none');
  expect(parseFloat(outline.width), 'focus ring width').toBeGreaterThanOrEqual(3);
  // Matches --color-focus in src/styles/theme.css.
  const dark = await target.evaluate(() => matchMedia('(prefers-color-scheme: dark)').matches);
  expect(outline.color).toBe(dark ? 'rgb(143, 182, 255)' : 'rgb(11, 87, 208)');
}

/** Track every page error, console error, and network request origin. */
function watch(page: Page) {
  const errors: string[] = [];
  const origins = new Set<string>();
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text());
  });
  page.on('request', (request) => {
    if (request.url().startsWith('http')) origins.add(new URL(request.url()).origin);
  });
  return { errors, origins };
}

test.describe('every page', () => {
  for (const route of ROUTES) {
    test(`/${route.path} loads in the layout without errors`, async ({ page }, testInfo) => {
      const { errors, origins } = watch(page);
      await page.goto(route.path);

      await expect(page.getByRole('heading', { level: 1, name: route.heading })).toBeVisible();
      await expect(page.getByRole('banner')).toBeVisible();
      await expect(page.getByRole('main')).toBeVisible();
      await expect(page.getByRole('contentinfo')).toBeVisible();

      // The theme matches the project's emulated system setting.
      const scheme = expectedScheme(testInfo.project.name);
      expect(
        await page.evaluate((s) => matchMedia(`(prefers-color-scheme: ${s})`).matches, scheme),
      ).toBe(true);
      const background = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
      expect(background).toBe(scheme === 'dark' ? 'rgb(17, 20, 26)' : 'rgb(255, 255, 255)');

      // No horizontal scrolling on a phone.
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      expect(overflow).toBeLessThanOrEqual(0);

      expect(errors).toEqual([]);
      // Only the site itself is contacted: no analytics, fonts, or CDNs.
      expect([...origins]).toEqual(['http://localhost:4173']);
      expect(await page.context().cookies()).toEqual([]);
    });
  }
});

test.describe('accessibility (axe, WCAG A and AA)', () => {
  for (const path of ['', 'tls', '_gallery']) {
    test(`/${path} has no violations`, async ({ page }) => {
      await page.goto(path);
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
      const results = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
        .analyze();
      expect(results.violations).toEqual([]);
    });
  }

  test('the phone menu, once open, has no violations', async ({ page }, testInfo) => {
    test.skip(!isMobile(testInfo.project.name), 'The menu button only shows on a phone.');
    await page.goto('');
    await page.getByRole('button', { name: 'Menu' }).click();
    const results = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
      .analyze();
    expect(results.violations).toEqual([]);
  });
});

test.describe('navigation', () => {
  test('reaches every page from the nav', async ({ page }, testInfo) => {
    await page.goto('');
    for (const route of ROUTES.slice(1)) {
      if (isMobile(testInfo.project.name)) {
        await page.getByRole('button', { name: 'Menu' }).click();
      }
      await page
        .getByRole('navigation', { name: 'Topics' })
        .locator(`a[href$="/Crypto-Classroom/${route.path}"]`)
        .click();
      await expect(page).toHaveURL(new RegExp(`/Crypto-Classroom/${route.path}$`));
      await expect(page.getByRole('heading', { level: 1, name: route.heading })).toBeVisible();
      await expectVisibleFocusRing(page.getByRole('main'));
    }
  });

  test('the nav is a collapsible menu on a phone and always visible on desktop', async ({
    page,
  }, testInfo) => {
    await page.goto('');
    const nav = page.getByRole('navigation', { name: 'Topics' });
    const button = page.getByRole('button', { name: 'Menu' });
    if (isMobile(testInfo.project.name)) {
      await expect(nav).toBeHidden();
      await expect(button).toHaveAttribute('aria-expanded', 'false');
      await button.click();
      await expect(nav).toBeVisible();
      await expect(button).toHaveAttribute('aria-expanded', 'true');
      await page.keyboard.press('Tab');
      await page.keyboard.press('Escape');
      await expect(nav).toBeHidden();
      await expect(button).toBeFocused();
    } else {
      await expect(nav).toBeVisible();
      await expect(button).toBeHidden();
    }
  });

  test('the skip link moves focus to the main content', async ({ page }) => {
    await page.goto('');
    await page.keyboard.press('Tab');
    const skip = page.getByRole('link', { name: 'Skip to main content' });
    await expect(skip).toBeFocused();
    await expect(skip).toBeVisible();
    await page.keyboard.press('Enter');
    await expectVisibleFocusRing(page.getByRole('main'));
  });

  test('an unknown path shows the not-found page', async ({ page }) => {
    await page.goto('no-such-page');
    await expect(page.getByRole('heading', { level: 1, name: 'Page not found' })).toBeVisible();
  });

  test('404.html is the app shell with a not-found title, for GitHub Pages', async ({
    request,
  }) => {
    const index = await (await request.get('index.html')).text();
    const notFoundResponse = await request.get('404.html');
    expect(notFoundResponse.ok()).toBe(true);
    const notFound = await notFoundResponse.text();
    // Same app: the same root element and the same scripts and styles.
    const assets = (html: string) => html.match(/\/Crypto-Classroom\/assets\/[^"]+/g);
    expect(assets(notFound)).toEqual(assets(index));
    expect(notFound).toContain('<div id="root"></div>');
    // Different head: its own title, and a request not to be indexed.
    expect(notFound).toContain('<title>Page not found | Crypto Classroom</title>');
    expect(notFound).toContain('<meta name="robots" content="noindex" />');
    expect(index).not.toContain('noindex');
  });
});

test.describe('shared components', () => {
  test('Go deeper opens and closes from the keyboard and announces its state', async ({ page }) => {
    await page.goto('_gallery');
    const summary = page.locator('summary', { hasText: 'Go deeper' });
    const body = page.getByText('Technical detail goes here.');
    await expect(body).toBeHidden();
    await summary.focus();
    await page.keyboard.press('Enter');
    await expect(body).toBeVisible();
    // The disclosure text stays readable (no light-on-light or dark-on-dark).
    const colors = await body.evaluate((el) => {
      const style = getComputedStyle(el);
      return {
        color: style.color,
        background: getComputedStyle(el.closest('details')!).backgroundColor,
      };
    });
    expect(colors.color).not.toBe(colors.background);
    await page.keyboard.press('Space');
    await expect(body).toBeHidden();
  });

  test('Citation links to its source', async ({ page }) => {
    await page.goto('_gallery');
    await page.locator('summary', { hasText: 'Go deeper' }).click();
    await expect(
      page.getByRole('link', { name: 'Transport Layer Security (TLS) Protocol Version 1.3' }),
    ).toHaveAttribute('href', 'https://www.rfc-editor.org/rfc/rfc8446');
  });

  test('the demo disclaimer is visible', async ({ page }) => {
    await page.goto('_gallery');
    const note = page.getByLabel('Demo disclaimer');
    await expect(note).toBeVisible();
    await expect(note).toContainText('For learning only.');
    await expect(note).toContainText('Do not use it to protect real secrets');
  });

  test('form controls use theme colors, in both themes', async ({ page }, testInfo) => {
    await page.goto('_gallery');
    const dark = testInfo.project.name.endsWith('dark');
    const pick = (selector: string) =>
      page.locator(selector).evaluate((el) => {
        const style = getComputedStyle(el);
        return { color: style.color, background: style.backgroundColor };
      });
    const input = await pick('#g-text');
    const select = await pick('#g-select');
    const area = await pick('#g-area');
    const expected = dark ? 'rgb(11, 14, 19)' : 'rgb(255, 255, 255)';
    expect(input.background).toBe(expected);
    expect(select.background).toBe(expected);
    expect(area.background).toBe(expected);
    const text = dark ? 'rgb(233, 236, 242)' : 'rgb(27, 31, 39)';
    expect(input.color).toBe(text);
    expect(select.color).toBe(text);
    expect(area.color).toBe(text);
    const scrollbar = await page.evaluate(
      () => getComputedStyle(document.documentElement).scrollbarColor,
    );
    expect(scrollbar).toContain(dark ? 'rgb(135, 145, 165)' : 'rgb(107, 116, 134)');
  });
});
