import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Locator, type Page } from '@playwright/test';

/**
 * Contrast ratio of two computed CSS colors (rgb/rgba). Used to catch
 * light-on-light or dark-on-dark text, including inside "Go deeper".
 */
function contrastRatio(fg: string, bg: string): number {
  const parse = (value: string): [number, number, number] => {
    const m = value.match(/rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)/);
    if (!m) throw new Error(`Cannot parse color: ${value}`);
    return [Number(m[1]), Number(m[2]), Number(m[3])];
  };
  const channel = (c: number) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  };
  const lum = (value: string) => {
    const [r, g, b] = parse(value);
    return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
  };
  const a = lum(fg);
  const b = lum(bg);
  const [lighter, darker] = a >= b ? [a, b] : [b, a];
  return (lighter + 0.05) / (darker + 0.05);
}

interface Sample {
  text: string;
  color: string;
  background: string;
  size: number;
}

async function textSamples(root: Locator): Promise<Sample[]> {
  return root.evaluate((el) => {
    const out: Sample[] = [];
    const walk = (node: Node) => {
      if (node.nodeType === Node.TEXT_NODE) {
        const text = node.textContent?.replace(/\s+/g, ' ').trim() ?? '';
        if (!text) return;
        const parent = node.parentElement;
        if (!parent) return;
        const style = getComputedStyle(parent);
        if (style.visibility === 'hidden' || style.display === 'none') return;
        let bgEl: HTMLElement | null = parent;
        let background = 'rgba(0, 0, 0, 0)';
        while (bgEl) {
          background = getComputedStyle(bgEl).backgroundColor;
          if (background && background !== 'rgba(0, 0, 0, 0)' && background !== 'transparent')
            break;
          bgEl = bgEl.parentElement;
        }
        out.push({
          text: text.slice(0, 60),
          color: style.color,
          background,
          size: parseFloat(style.fontSize),
        });
        return;
      }
      if (node.nodeType === Node.ELEMENT_NODE) {
        const elNode = node as HTMLElement;
        const style = getComputedStyle(elNode);
        if (style.display === 'none' || style.visibility === 'hidden') return;
        for (const child of Array.from(elNode.childNodes)) walk(child);
      }
    };
    walk(el);
    return out;
  });
}

async function assertReadable(root: Locator) {
  const samples = await textSamples(root);
  expect(samples.length).toBeGreaterThan(0);
  for (const sample of samples) {
    expect(sample.color, sample.text).not.toBe(sample.background);
    const minimum = sample.size >= 24 ? 3 : 4.5;
    expect(
      contrastRatio(sample.color, sample.background),
      `"${sample.text}" ${sample.color} on ${sample.background}`,
    ).toBeGreaterThanOrEqual(minimum);
  }
}

async function axeCheck(page: Page) {
  const results = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
    .analyze();
  expect(results.violations).toEqual([]);
}

const PATH = 'public-and-private-keys';
const KEY_TIMEOUT = 30_000;

function rsaDemo(page: Page) {
  return page
    .getByRole('heading', {
      name: 'Demo: encrypt with a public key, decrypt with a private key',
    })
    .locator('..');
}

function ecdsaDemo(page: Page) {
  return page
    .getByRole('heading', {
      name: 'Demo: sign with a private key, verify with a public key',
    })
    .locator('..');
}

test.describe('Task 4: Public and private keys', () => {
  test('the page renders the two directions without mixing them up', async ({ page }) => {
    await page.goto(PATH);
    await expect(
      page.getByRole('heading', { level: 1, name: 'Public and private keys' }),
    ).toBeVisible();
    await expect(page.getByRole('banner')).toBeVisible();
    await expect(page.getByRole('contentinfo')).toBeVisible();
    await expect(
      page.getByText('The two directions of a public and private key pair'),
    ).toBeVisible();
    await expect(page.getByText('Only the matching private key can open it')).toBeVisible();
    await expect(
      page.getByText('Passes, or fails if even one character was changed'),
    ).toBeVisible();
    await expect(
      page.getByRole('heading', {
        name: 'Encrypt with the public key, decrypt with the private key',
      }),
    ).toBeVisible();
    await expect(
      page.getByRole('heading', {
        name: 'Sign with the private key, verify with the public key',
      }),
    ).toBeVisible();
    await expect(page.getByText(/Verification does not/)).toBeVisible();
    await expect(page.getByLabel('Demo disclaimer')).toHaveCount(2);
  });

  test('Go deeper opens from the keyboard and citations link out', async ({ page }) => {
    await page.goto(PATH);
    const details = page.locator('details.go-deeper');
    const summary = details.locator('summary');
    const padding = page.getByRole('heading', { name: 'Padding: OAEP and PSS' });
    await expect(padding).toBeHidden();
    await summary.focus();
    await page.keyboard.press('Enter');
    await expect(padding).toBeVisible();
    await expect(
      page.getByRole('heading', { name: 'Why you do not encrypt a large file directly with RSA' }),
    ).toBeVisible();
    await expect(
      page.getByRole('heading', { name: 'Why the signature demo uses ECDSA' }),
    ).toBeVisible();

    const sources = page.getByRole('region', { name: 'Sources' });
    await expect(sources.getByRole('heading', { name: 'Sources' })).toBeVisible();
    await expect(
      sources.getByRole('link', { name: 'Recommendation for Key Management: Part 1 – General' }),
    ).toHaveAttribute('href', 'https://doi.org/10.6028/NIST.SP.800-57pt1r5');
    await expect(
      sources.getByRole('link', {
        name: 'PKCS #1: RSA Cryptography Specifications Version 2.2',
      }),
    ).toHaveAttribute('href', 'https://www.rfc-editor.org/rfc/rfc8017');
    await expect(
      sources.getByRole('link', {
        name: 'Recommendation for Pair-Wise Key-Establishment Using Integer Factorization Cryptography',
      }),
    ).toHaveAttribute('href', 'https://doi.org/10.6028/NIST.SP.800-56Br2');
    await expect(
      sources.getByRole('link', { name: 'Digital Signature Standard (DSS)' }),
    ).toHaveAttribute('href', 'https://doi.org/10.6028/NIST.FIPS.186-5');
    await expect(
      sources.getByRole('link', {
        name: 'Recommendations for Discrete Logarithm-based Cryptography: Elliptic Curve Domain Parameters',
      }),
    ).toHaveAttribute('href', 'https://doi.org/10.6028/NIST.SP.800-186');
  });

  test('RSA-OAEP generate, encrypt, decrypt, and the public key cannot decrypt', async ({
    page,
  }) => {
    await page.goto(PATH);
    const demo = rsaDemo(page);
    await demo.getByRole('button', { name: 'Generate key pair' }).click();
    await expect(demo.getByText(/A 2048-bit RSA-OAEP key pair is ready/)).toBeVisible({
      timeout: KEY_TIMEOUT,
    });

    await demo.getByLabel('Short message').fill('Meet me at noon');
    await demo.getByRole('button', { name: 'Encrypt with the public key' }).click();
    const ciphertext = demo.getByLabel('Ciphertext (Base64)');
    await expect(ciphertext).not.toHaveValue('', { timeout: KEY_TIMEOUT });

    await demo.getByRole('button', { name: 'Decrypt with the private key' }).click();
    await expect(demo.locator('.demo-output')).toHaveText('Meet me at noon', {
      timeout: KEY_TIMEOUT,
    });

    await demo.getByRole('button', { name: 'Try decrypting with the public key' }).click();
    await expect(demo.getByText('The public key cannot decrypt', { exact: false })).toBeVisible({
      timeout: KEY_TIMEOUT,
    });
    await expect(demo.locator('.demo-output')).toHaveCount(0);
  });

  test('ECDSA sign, verify, and a changed message fails verification', async ({ page }) => {
    await page.goto(PATH);
    await expect(page.getByText(/r\|\|s/).first()).toBeVisible();
    await expect(page.getByText(/not a DER-encoded signature/i).first()).toBeVisible();
    const demo = ecdsaDemo(page);
    await demo.getByRole('button', { name: 'Generate key pair' }).click();
    await expect(demo.getByText(/An ECDSA P-256 key pair is ready/)).toBeVisible({
      timeout: KEY_TIMEOUT,
    });

    await demo.getByLabel('Message to sign').fill('Meet me at noon');
    await demo.getByRole('button', { name: 'Sign with the private key' }).click();
    await expect(demo.getByLabel('Signature (Base64)')).not.toHaveValue('', {
      timeout: KEY_TIMEOUT,
    });
    await expect(demo.getByLabel('Message to verify')).toHaveValue('Meet me at noon');

    await demo.getByRole('button', { name: 'Verify with the public key' }).click();
    await expect(
      demo.getByText('The signature is valid for this message and this public key.'),
    ).toBeVisible({ timeout: KEY_TIMEOUT });

    await demo.getByRole('button', { name: 'Change one character of the message' }).click();
    await expect(demo.getByLabel('Message to verify')).toHaveValue('Meet me at nooo');

    await demo.getByRole('button', { name: 'Verify with the public key' }).click();
    await expect(demo.getByText(/The signature is not valid for this message/)).toBeVisible({
      timeout: KEY_TIMEOUT,
    });
  });

  test('prose, the open Go deeper section, and both demos stay readable in this theme', async ({
    page,
  }) => {
    await page.goto(PATH);
    await assertReadable(page.getByRole('main'));
    await page.locator('details.go-deeper summary').click();
    await expect(page.getByRole('heading', { name: 'Padding: OAEP and PSS' })).toBeVisible();
    await assertReadable(page.locator('details.go-deeper'));
    await assertReadable(rsaDemo(page));
    await assertReadable(ecdsaDemo(page));
  });

  test('the page has no axe violations, including with Go deeper open', async ({ page }) => {
    await page.goto(PATH);
    await axeCheck(page);
    await page.locator('details.go-deeper summary').click();
    await expect(page.getByRole('heading', { name: 'Padding: OAEP and PSS' })).toBeVisible();
    await axeCheck(page);
  });

  test('the page does not overflow horizontally', async ({ page }) => {
    await page.goto(PATH);
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBeLessThanOrEqual(0);
  });
});
