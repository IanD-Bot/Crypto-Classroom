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
    // WCAG AA: 4.5:1 for normal text, 3:1 for large text (18pt / 14pt bold).
    // 18pt is 24px at 96dpi. We treat 24px and above as large.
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

const PATH = 'types-and-uses';

test.describe('Task 3: Types, everyday uses, and the AES demo', () => {
  test('the page renders in the layout with uses, types, and the hashing distinction', async ({
    page,
  }) => {
    await page.goto(PATH);
    await expect(
      page.getByRole('heading', { level: 1, name: 'Where it is used, and the types' }),
    ).toBeVisible();
    await expect(page.getByRole('banner')).toBeVisible();
    await expect(page.getByRole('contentinfo')).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Where you already meet it' })).toBeVisible();
    await expect(page.getByText(/When a site is served over HTTPS/)).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Hashing is not encryption' })).toBeVisible();
    await expect(page.getByText(/A hash is not designed to be reversed/i)).toBeVisible();
    await expect(
      page.getByRole('heading', { name: 'Demo: encrypt and decrypt with a password' }),
    ).toBeVisible();
    await expect(page.getByLabel('Demo disclaimer')).toBeVisible();
  });

  test('Go deeper opens from the keyboard and citations link out', async ({ page }) => {
    await page.goto(PATH);
    const details = page.locator('details.go-deeper');
    const summary = details.locator('summary');
    const aead = page.getByRole('heading', { name: 'AEAD, in a little more detail' });
    await expect(aead).toBeHidden();
    await summary.focus();
    await page.keyboard.press('Enter');
    await expect(aead).toBeVisible();
    await expect(
      page.getByRole('heading', { name: 'How the password becomes a key' }),
    ).toBeVisible();

    const sources = page.getByRole('region', { name: 'Sources' });
    await expect(sources.getByRole('heading', { name: 'Sources' })).toBeVisible();
    await expect(
      sources.getByRole('link', { name: 'Recommendation for Key Management: Part 1 – General' }),
    ).toHaveAttribute('href', 'https://doi.org/10.6028/NIST.SP.800-57pt1r5');
    await expect(sources.getByRole('link', { name: 'Secure Hash Standard (SHS)' })).toHaveAttribute(
      'href',
      'https://doi.org/10.6028/NIST.FIPS.180-4',
    );
    await expect(
      sources.getByRole('link', {
        name: 'An Interface and Algorithms for Authenticated Encryption',
      }),
    ).toHaveAttribute('href', 'https://www.rfc-editor.org/rfc/rfc5116');
    await expect(
      sources.getByRole('link', {
        name: 'PKCS #5: Password-Based Cryptography Specification Version 2.1',
      }),
    ).toHaveAttribute('href', 'https://www.rfc-editor.org/rfc/rfc8018');
    await expect(
      sources.getByRole('link', {
        name: 'The Transport Layer Security (TLS) Protocol Version 1.3',
      }),
    ).toHaveAttribute('href', 'https://www.rfc-editor.org/rfc/rfc9846');
    await expect(
      sources.getByRole('link', { name: 'Password Storage Cheat Sheet' }),
    ).toHaveAttribute(
      'href',
      'https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html',
    );
  });

  test('encrypt and decrypt round-trip, and a wrong password fails clearly', async ({ page }) => {
    await page.goto(PATH);
    const message = page.getByLabel('Message');
    await message.fill('Meet me at noon');
    await page.getByLabel('Password', { exact: true }).fill('correct-horse');
    await page.getByRole('button', { name: 'Encrypt' }).click();

    const packed = page.getByLabel('Packed value');
    await expect(packed).not.toHaveValue('', { timeout: 15_000 });
    const packedValue = await packed.inputValue();
    expect(packedValue.startsWith('cc1.')).toBe(true);
    await expect(page.getByText('What is in the packed value')).toBeVisible();
    await expect(page.getByText('PBKDF2 iteration count')).toBeVisible();
    await expect(page.getByText(/Salt \(16 bytes\)/)).toBeVisible();

    await page.getByLabel('Password to decrypt').fill('correct-horse');
    await page.getByRole('button', { name: 'Decrypt' }).click();
    const output = page.locator('.demo-output');
    await expect(output).toHaveText('Meet me at noon', { timeout: 15_000 });

    await page.getByLabel('Password to decrypt').fill('wrong-password');
    await page.getByRole('button', { name: 'Decrypt' }).click();
    await expect(page.getByRole('alert')).toHaveText(
      'The password is wrong, or the packed value was changed.',
      { timeout: 15_000 },
    );
    await expect(output).toHaveCount(0);
  });

  test('prose, the open Go deeper section, and the demo stay readable in this theme', async ({
    page,
  }) => {
    await page.goto(PATH);
    await assertReadable(page.getByRole('main'));
    await page.locator('details.go-deeper summary').click();
    await expect(
      page.getByRole('heading', { name: 'AEAD, in a little more detail' }),
    ).toBeVisible();
    await assertReadable(page.locator('details.go-deeper'));
    await assertReadable(
      page
        .getByRole('heading', { name: 'Demo: encrypt and decrypt with a password' })
        .locator('..'),
    );
  });

  test('the page has no axe violations, including with Go deeper open', async ({ page }) => {
    await page.goto(PATH);
    await axeCheck(page);
    await page.locator('details.go-deeper summary').click();
    await expect(
      page.getByRole('heading', { name: 'AEAD, in a little more detail' }),
    ).toBeVisible();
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
