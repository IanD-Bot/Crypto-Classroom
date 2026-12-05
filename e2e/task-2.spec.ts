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

test.describe('Task 2: Home and how encryption works', () => {
  test('the home page renders in the layout with its illustration and topic links', async ({
    page,
  }) => {
    await page.goto('');
    await expect(page.getByRole('heading', { level: 1, name: 'Crypto Classroom' })).toBeVisible();
    await expect(page.getByRole('banner')).toBeVisible();
    await expect(page.getByRole('contentinfo')).toBeVisible();
    const illustration = page.getByRole('figure', {
      name: 'Locking a message so only the intended reader can open it',
    });
    await expect(illustration).toBeVisible();
    await expect(
      illustration.locator('.diagram-card-title', { hasText: 'A message' }),
    ).toBeVisible();
    await expect(
      illustration.locator('.diagram-card-title', { hasText: 'Locked message' }),
    ).toBeVisible();
    await expect(page.getByRole('heading', { name: 'How to use this site' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'How encryption works' }).first()).toBeVisible();
    await expect(page).toHaveTitle('Crypto Classroom');
  });

  test('how-encryption-works renders in the layout with the four-part illustration', async ({
    page,
  }) => {
    await page.goto('how-encryption-works');
    await expect(
      page.getByRole('heading', { level: 1, name: 'How encryption works' }),
    ).toBeVisible();
    await expect(page.getByRole('banner')).toBeVisible();
    await expect(page.getByRole('contentinfo')).toBeVisible();
    const illustration = page.getByRole('figure', {
      name: 'Plaintext, a key, ciphertext, and decryption',
    });
    await expect(illustration).toBeVisible();
    await expect(illustration.getByText('Plaintext', { exact: true })).toBeVisible();
    await expect(illustration.getByText('Ciphertext', { exact: true })).toBeVisible();
    await expect(illustration.getByText('Plaintext again')).toBeVisible();
    await expect(page.getByRole('heading', { name: 'What a key is' })).toBeVisible();
    await expect(
      page.getByRole('heading', { name: 'Why the algorithm can be public' }),
    ).toBeVisible();
    await expect(
      page.getByRole('heading', { name: 'Encoding or scrambling is not encryption' }),
    ).toBeVisible();
  });

  test('Go deeper opens and closes from the keyboard and is a native disclosure', async ({
    page,
  }) => {
    await page.goto('how-encryption-works');
    const details = page.locator('details.go-deeper');
    const summary = details.locator('summary');
    const bits = page.getByRole('heading', { name: 'Bits and key space' });
    const auth = page.getByRole('heading', {
      name: 'Hiding a message is not the same as authenticating one',
    });
    await expect(details).toBeVisible();
    await expect(bits).toBeHidden();
    await expect(auth).toBeHidden();
    await summary.focus();
    await expect(summary).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(bits).toBeVisible();
    await expect(auth).toBeVisible();
    await page.keyboard.press('Space');
    await expect(bits).toBeHidden();
    await page.keyboard.press('Enter');
    await expect(bits).toBeVisible();
  });

  test('citations are present and link out to the primary sources', async ({ page }) => {
    await page.goto('how-encryption-works');
    const sources = page.getByRole('region', { name: 'Sources' });
    await expect(sources.getByRole('heading', { name: 'Sources' })).toBeVisible();
    const expected = [
      {
        title: 'Internet Security Glossary, Version 2',
        href: 'https://www.rfc-editor.org/rfc/rfc4949',
      },
      {
        title: 'Recommendation for Key Management: Part 1 – General',
        href: 'https://doi.org/10.6028/NIST.SP.800-57pt1r5',
      },
      {
        title: 'Advanced Encryption Standard (AES)',
        href: 'https://doi.org/10.6028/NIST.FIPS.197-upd1',
      },
      {
        title: 'The Base16, Base32, and Base64 Data Encodings',
        href: 'https://www.rfc-editor.org/rfc/rfc4648',
      },
      {
        title:
          'Recommendation for Block Cipher Modes of Operation: Galois/Counter Mode (GCM) and GMAC',
        href: 'https://doi.org/10.6028/NIST.SP.800-38D',
      },
    ];
    const links = sources.getByRole('link');
    await expect(links).toHaveCount(expected.length);
    for (const source of expected) {
      await expect(sources.getByRole('link', { name: source.title })).toHaveAttribute(
        'href',
        source.href,
      );
    }
  });

  test('prose, the illustration, and Go deeper stay readable in this theme', async ({ page }) => {
    await page.goto('how-encryption-works');
    await assertReadable(page.getByRole('main'));
    const details = page.locator('details.go-deeper');
    await details.locator('summary').click();
    await expect(page.getByRole('heading', { name: 'Bits and key space' })).toBeVisible();
    await assertReadable(details);
    await assertReadable(page.getByRole('figure').first());
  });

  test('the home page prose and illustration stay readable in this theme', async ({ page }) => {
    await page.goto('');
    await assertReadable(page.getByRole('main'));
    await assertReadable(page.getByRole('figure').first());
  });

  test('both pages have no axe violations, including with Go deeper open', async ({ page }) => {
    await page.goto('');
    await axeCheck(page);
    await page.goto('how-encryption-works');
    await axeCheck(page);
    await page.locator('details.go-deeper summary').click();
    await expect(page.getByRole('heading', { name: 'Bits and key space' })).toBeVisible();
    await axeCheck(page);
  });

  test('neither page overflows horizontally', async ({ page }) => {
    for (const path of ['', 'how-encryption-works']) {
      await page.goto(path);
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      expect(overflow, path || 'home').toBeLessThanOrEqual(0);
    }
  });
});
