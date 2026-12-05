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

const PATH = 'rsa-key-sizes';

test.describe('Task 5: RSA key sizes and the factoring demo', () => {
  test('states that 1024-bit RSA must not be used and cites NIST', async ({ page }) => {
    await page.goto(PATH);
    await expect(page.getByRole('heading', { level: 1, name: 'RSA key sizes' })).toBeVisible();
    await expect(page.getByRole('banner')).toBeVisible();
    await expect(page.getByRole('contentinfo')).toBeVisible();
    await expect(
      page.getByText(/1024-bit RSA must not be used for new keys/).first(),
    ).toBeVisible();
    await expect(page.getByText(/SP 800-131A Rev\. 2/).first()).toBeVisible();
    await expect(page.getByText(/disallowed/i).first()).toBeVisible();
    await expect(page.getByLabel('Demo disclaimer')).toBeVisible();
  });

  test('factors the known teaching modulus and shows the estimate table with labels and citations', async ({
    page,
  }) => {
    await page.goto(PATH);
    await page.getByRole('button', { name: 'Factor the known teaching modulus' }).click();
    await expect(page.getByText('The known teaching modulus factored')).toBeVisible();
    await expect(page.getByText('490040600057')).toBeVisible();
    await expect(page.getByText('700001')).toBeVisible();
    await expect(page.getByText('700057')).toBeVisible();
    await expect(page.getByText(/p × q equals n/)).toBeVisible();

    await expect(page.getByText(/RSA-240/).first()).toBeVisible();
    await expect(page.getByText(/approximate security level of 106 bits/)).toBeVisible();
    await expect(page.getByText(/2048-bit RSA with 112 bits of security/)).toBeVisible();

    const table = page.getByRole('table');
    await expect(table).toBeVisible();
    await expect(table.getByText('Estimate', { exact: true }).first()).toBeVisible();
    await expect(
      table.getByText('No published time estimate in the sources cited here').first(),
    ).toBeVisible();
    await expect(table.getByRole('link', { name: 'SP 800-131A Rev. 2' }).first()).toHaveAttribute(
      'href',
      'https://doi.org/10.6028/NIST.SP.800-131Ar2',
    );
    await expect(
      table.getByRole('link', { name: 'SP 800-57 Part 1 Rev. 5' }).first(),
    ).toHaveAttribute('href', 'https://doi.org/10.6028/NIST.SP.800-57pt1r5');
    await expect(table.getByRole('link', { name: '2009/389' }).first()).toHaveAttribute(
      'href',
      'https://eprint.iacr.org/2009/389',
    );
  });

  test('Go deeper opens from the keyboard and sources link out', async ({ page }) => {
    await page.goto(PATH);
    const details = page.locator('details.go-deeper');
    const summary = details.locator('summary');
    const heading = page.getByRole('heading', { name: 'What the modulus size is' });
    await expect(heading).toBeHidden();
    await summary.focus();
    await page.keyboard.press('Enter');
    await expect(heading).toBeVisible();
    await expect(
      page.getByRole('heading', { name: 'The general and special number field sieves' }),
    ).toBeVisible();

    const sources = page.getByRole('region', { name: 'Sources' });
    await expect(
      sources.getByRole('link', {
        name: 'Transitioning the Use of Cryptographic Algorithms and Key Lengths',
      }),
    ).toHaveAttribute('href', 'https://doi.org/10.6028/NIST.SP.800-131Ar2');
    await expect(
      sources.getByRole('link', { name: 'Transition to Post-Quantum Cryptography Standards' }),
    ).toHaveAttribute('href', 'https://doi.org/10.6028/NIST.IR.8547');
    await expect(
      sources.getByRole('link', { name: 'Factorization of a 768-bit RSA modulus' }),
    ).toHaveAttribute('href', 'https://eprint.iacr.org/2010/006');
  });

  test('prose, the open Go deeper section, the demo, and the table stay readable in this theme', async ({
    page,
  }) => {
    await page.goto(PATH);
    await assertReadable(page.getByRole('main'));
    await page.locator('details.go-deeper summary').click();
    await expect(page.getByRole('heading', { name: 'What the modulus size is' })).toBeVisible();
    await assertReadable(page.locator('details.go-deeper'));
    await assertReadable(
      page.getByRole('heading', { name: 'Demo: factor a tiny teaching modulus' }).locator('..'),
    );
    await assertReadable(page.getByRole('table'));
  });

  test('the page has no axe violations, including with Go deeper open', async ({ page }) => {
    await page.goto(PATH);
    await axeCheck(page);
    await page.locator('details.go-deeper summary').click();
    await expect(page.getByRole('heading', { name: 'What the modulus size is' })).toBeVisible();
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
