import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { SITE_ROUTES, routeDescription } from '../src/routes';

/**
 * Task 11: one smoke pass over the whole site. It visits every route and runs every
 * demo's happy path, in light and dark mode, at desktop and phone width (the four
 * Playwright projects). The task specs go deeper on each page; this one proves the
 * whole site works end to end in one place.
 */

const KEY_TIMEOUT = 30_000;
const AXE_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];

/** Page errors, console errors, and the origins contacted while a test runs. */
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

async function expectCleanRun(page: Page, watched: ReturnType<typeof watch>) {
  expect(watched.errors).toEqual([]);
  // Only the site itself is contacted, and nothing is stored in cookies.
  expect([...watched.origins]).toEqual(['http://localhost:4173']);
  expect(await page.context().cookies()).toEqual([]);
}

function demoSection(page: Page, name: string | RegExp) {
  return page.getByRole('region', { name });
}

test.describe('smoke: every route', () => {
  for (const route of SITE_ROUTES) {
    const slug = route.path === '/' ? '' : route.path.slice(1);
    test(`${route.path} loads, is titled, described, and passes axe`, async ({ page }) => {
      const watched = watch(page);
      await page.goto(slug);
      await expect(page.getByRole('heading', { level: 1, name: route.title })).toBeVisible();
      await expect(page).toHaveTitle(
        route.path === '/' ? route.title : `${route.title} | Crypto Classroom`,
      );
      await expect(page.locator('meta[name="description"]')).toHaveAttribute(
        'content',
        routeDescription(route),
      );
      const results = await new AxeBuilder({ page }).withTags(AXE_TAGS).analyze();
      expect(results.violations).toEqual([]);
      await expectCleanRun(page, watched);
    });
  }

  test('a trailing-slash address, as GitHub Pages serves each page, redirects to the app address', async ({
    page,
  }) => {
    await page.goto('tls/?x=1#demo-6-heading');
    await expect(
      page.getByRole('heading', { level: 1, name: 'From SSL and TLS 1.0 to TLS 1.3' }),
    ).toBeVisible();
    await expect(page).toHaveURL(/\/Crypto-Classroom\/tls\?x=1#demo-6-heading$/);
    // The nav marks the page as current (the menu is closed on a phone, so use a CSS locator).
    await expect(
      page.locator('nav[aria-label="Topics"] a[href$="/Crypto-Classroom/tls"]'),
    ).toHaveAttribute('aria-current', 'page');
  });

  test('an unknown path shows the not-found page, with a way back to every topic', async ({
    page,
  }) => {
    await page.goto('no-such-page');
    await expect(page.getByRole('heading', { level: 1, name: 'Page not found' })).toBeVisible();
    await expect(page).toHaveTitle('Page not found | Crypto Classroom');
    const main = page.getByRole('main');
    await expect(main.getByRole('link')).toHaveCount(SITE_ROUTES.length);
    await main.getByRole('link', { name: 'How encryption works' }).click();
    await expect(
      page.getByRole('heading', { level: 1, name: 'How encryption works' }),
    ).toBeVisible();
    const results = await new AxeBuilder({ page }).withTags(AXE_TAGS).analyze();
    expect(results.violations).toEqual([]);
  });

  test('every page has a visible keyboard focus ring on its first control', async ({ page }) => {
    for (const route of SITE_ROUTES) {
      await page.goto(route.path === '/' ? '' : route.path.slice(1));
      await page.keyboard.press('Tab');
      const skip = page.getByRole('link', { name: 'Skip to main content' });
      await expect(skip).toBeFocused();
      const outline = await skip.evaluate((el) => {
        const style = getComputedStyle(el);
        return { style: style.outlineStyle, width: parseFloat(style.outlineWidth) };
      });
      expect(outline.style).not.toBe('none');
      expect(outline.width).toBeGreaterThan(0);
    }
  });
});

test.describe('smoke: every demo, happy path', () => {
  test('Demo 1: encrypt and decrypt with a password, keeping focus on the button', async ({
    page,
  }) => {
    const watched = watch(page);
    await page.goto('types-and-uses');
    const demo = demoSection(page, 'Demo: encrypt and decrypt with a password');
    await expect(demo.getByLabel('Demo disclaimer')).toContainText(/for learning only/i);
    await demo.getByLabel('Message').fill('Meet me at noon');
    await demo.getByLabel('Password', { exact: true }).fill('correct-horse');
    const encrypt = demo.getByRole('button', { name: 'Encrypt' });
    await encrypt.click();
    await expect(demo.getByLabel('Packed value')).not.toHaveValue('', { timeout: KEY_TIMEOUT });
    // The button dims while busy with aria-disabled, so it keeps focus when it finishes.
    await expect(encrypt).toBeFocused();
    await expect(encrypt).not.toHaveAttribute('aria-disabled', 'true');
    const decrypt = demo.getByRole('button', { name: 'Decrypt' });
    await demo.getByLabel('Password to decrypt').fill('correct-horse');
    await decrypt.click();
    await expect(demo.locator('.demo-output')).toHaveText('Meet me at noon', {
      timeout: KEY_TIMEOUT,
    });
    await expect(decrypt).toBeFocused();
    await expectCleanRun(page, watched);
  });

  test('Demo 2: RSA-OAEP generate, encrypt, decrypt, keeping focus on the button', async ({
    page,
  }) => {
    const watched = watch(page);
    await page.goto('public-and-private-keys');
    const demo = demoSection(page, 'Demo: encrypt with a public key, decrypt with a private key');
    await expect(demo.getByLabel('Demo disclaimer')).toContainText(/for learning only/i);
    const generate = demo.getByRole('button', { name: 'Generate key pair' });
    await generate.click();
    await expect(demo.getByText(/A 2048-bit RSA-OAEP key pair is ready/)).toBeVisible({
      timeout: KEY_TIMEOUT,
    });
    await expect(generate).toBeFocused();
    await demo.getByLabel('Short message').fill('Meet me at noon');
    await demo.getByRole('button', { name: 'Encrypt with the public key' }).click();
    await expect(demo.getByLabel('Ciphertext (Base64)')).not.toHaveValue('', {
      timeout: KEY_TIMEOUT,
    });
    const decrypt = demo.getByRole('button', { name: 'Decrypt with the private key' });
    await decrypt.click();
    await expect(demo.locator('.demo-output')).toHaveText('Meet me at noon', {
      timeout: KEY_TIMEOUT,
    });
    await expect(decrypt).toBeFocused();
    await expectCleanRun(page, watched);
  });

  test('Demo 3: ECDSA sign and verify, keeping focus on the button', async ({ page }) => {
    const watched = watch(page);
    await page.goto('public-and-private-keys');
    const demo = demoSection(page, 'Demo: sign with a private key, verify with a public key');
    await expect(demo.getByLabel('Demo disclaimer')).toContainText(/for learning only/i);
    const generate = demo.getByRole('button', { name: 'Generate key pair' });
    await generate.click();
    await expect(demo.getByText(/An ECDSA P-256 key pair is ready/)).toBeVisible({
      timeout: KEY_TIMEOUT,
    });
    await expect(generate).toBeFocused();
    await demo.getByRole('button', { name: 'Sign with the private key' }).click();
    await expect(demo.getByLabel('Signature (Base64)')).not.toHaveValue('', {
      timeout: KEY_TIMEOUT,
    });
    const verify = demo.getByRole('button', { name: 'Verify with the public key' });
    await verify.click();
    await expect(
      demo.getByText('The signature is valid for this message and this public key.'),
    ).toBeVisible({ timeout: KEY_TIMEOUT });
    await expect(verify).toBeFocused();
    await expectCleanRun(page, watched);
  });

  test('Demo 4: factor the tiny teaching modulus, keeping focus on the button', async ({
    page,
  }) => {
    const watched = watch(page);
    await page.goto('rsa-key-sizes');
    const demo = demoSection(page, 'Demo: factor a tiny teaching modulus');
    await expect(demo.getByLabel('Demo disclaimer')).toContainText(/for learning only/i);
    const factor = demo.getByRole('button', { name: 'Factor the known teaching modulus' });
    await factor.click();
    await expect(demo.getByText('The known teaching modulus factored')).toBeVisible();
    await expect(demo.getByText('700001')).toBeVisible();
    await expect(demo.getByText('700057')).toBeVisible();
    await expect(factor).toBeFocused();
    await expectCleanRun(page, watched);
  });

  test('Demo 5: choose how long a secret must last', async ({ page }) => {
    const watched = watch(page);
    await page.goto('post-quantum');
    const demo = demoSection(page, 'Demo 5: How long must this stay secret?');
    await expect(demo.getByLabel('Demo disclaimer')).toContainText(/for learning only/i);
    await demo.getByRole('radio', { name: '100 years' }).check();
    await expect(demo.getByRole('radio', { name: '100 years' })).toBeChecked();
    await expect(demo.getByText(/must stay secret for 100 years/i)).toBeVisible();
    await expectCleanRun(page, watched);
  });

  test('Demo 6: step through the TLS handshakes', async ({ page }) => {
    const watched = watch(page);
    await page.goto('tls');
    const demo = demoSection(page, 'Demo 6: Compare a TLS 1.2 handshake with a TLS 1.3 handshake');
    await expect(demo.getByLabel('Demo disclaimer')).toContainText(/for learning only/i);
    await expect(demo.getByText('Step 1 of 5: The client hello')).toBeVisible();
    const next = demo.getByRole('button', { name: 'Next' });
    for (let step = 2; step <= 5; step += 1) await next.click();
    await expect(demo.getByText('Step 5 of 5: Application data')).toBeVisible();
    await expect(next).toHaveAttribute('aria-disabled', 'true');
    await expect(next).toBeFocused();
    await demo.getByRole('button', { name: 'Start over' }).click();
    await expect(demo.getByText('Step 1 of 5: The client hello')).toBeVisible();
    await expectCleanRun(page, watched);
  });

  test('the demo index links to all six demos', async ({ page }) => {
    await page.goto('demos');
    for (let n = 1; n <= 6; n += 1) {
      await expect(page.getByRole('link', { name: `Open Demo ${n}`, exact: true })).toBeVisible();
    }
  });
});
