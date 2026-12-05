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

const PATH = 'ml-dsa';

test.describe('Task 9: ML-DSA, ML-KEM, and SLH-DSA', () => {
  test('covers FIPS 203, 204, and 205 and cites the current documents', async ({ page }) => {
    await page.goto(PATH);
    await expect(
      page.getByRole('heading', { level: 1, name: 'ML-DSA, ML-KEM, and SLH-DSA' }),
    ).toBeVisible();
    await expect(page.getByRole('banner')).toBeVisible();
    await expect(page.getByRole('contentinfo')).toBeVisible();
    await expect(page.getByRole('heading', { name: 'What ML-DSA is' })).toBeVisible();
    await expect(page.getByText(/derived from CRYSTALS-Dilithium/i)).toBeVisible();
    await expect(page.getByText(/ML-DSA-44/)).toBeVisible();
    await expect(
      page.getByRole('heading', { name: 'ML-KEM, the key-encapsulation companion' }),
    ).toBeVisible();
    await expect(page.getByText(/derived from CRYSTALS-KYBER/i)).toBeVisible();
    await expect(page.getByText(/ML-KEM-512/)).toBeVisible();
    await expect(
      page.getByRole('heading', { name: 'SLH-DSA, a hash-based alternative' }),
    ).toBeVisible();
    await expect(page.getByText(/based on SPHINCS\+/i)).toBeVisible();

    const sources = page.getByRole('region', { name: 'Sources' });
    await expect(
      sources.getByRole('link', { name: 'Module-Lattice-Based Digital Signature Standard' }),
    ).toHaveAttribute('href', 'https://doi.org/10.6028/NIST.FIPS.204');
    await expect(
      sources.getByRole('link', {
        name: 'Module-Lattice-Based Key-Encapsulation Mechanism Standard',
      }),
    ).toHaveAttribute('href', 'https://doi.org/10.6028/NIST.FIPS.203');
    await expect(
      sources.getByRole('link', { name: 'Stateless Hash-Based Digital Signature Standard' }),
    ).toHaveAttribute('href', 'https://doi.org/10.6028/NIST.FIPS.205');
  });

  test('presents a trustworthiness argument and a carefully worded Dual_EC_DRBG contrast', async ({
    page,
  }) => {
    await page.goto(PATH);
    await expect(
      page.getByRole('heading', { name: 'Why this process is designed to be trustworthy' }),
    ).toBeVisible();
    await expect(page.getByText(/public, multi-year, competition-like process/i)).toBeVisible();
    await expect(page.getByText(/no hidden parameters/i)).toBeVisible();
    await expect(page.getByRole('heading', { name: 'A contrast: Dual_EC_DRBG' })).toBeVisible();
    await expect(page.getByText(/does not claim a legal finding/i)).toBeVisible();
    await expect(page.getByText(/Hidden or unexplained constants/i)).toBeVisible();
    await expect(page.getByText(/SP 800-90A Revision 1/i)).toBeVisible();
    await expect(page.getByText(/NSA backdoor/i)).toHaveCount(0);

    const sources = page.getByRole('region', { name: 'Sources' });
    await expect(
      sources.getByRole('link', {
        name: 'Recommendation for Random Number Generation Using Deterministic Random Bit Generators',
        exact: true,
      }),
    ).toHaveAttribute('href', 'https://doi.org/10.6028/NIST.SP.800-90Ar1');
    await expect(
      sources.getByRole('link', { name: /June 2006 edition, withdrawn/ }),
    ).toHaveAttribute(
      'href',
      'https://nvlpubs.nist.gov/nistpubs/Legacy/SP/nistspecialpublication800-90.pdf',
    );
    await expect(
      sources.getByRole('link', {
        name: 'On the Possibility of a Back Door in the NIST SP800-90 Dual Ec Prng',
      }),
    ).toHaveAttribute('href', 'https://rump2007.cr.yp.to/15-shumow.pdf');
    await expect(
      sources.getByRole('link', {
        name: 'On the Practical Exploitability of Dual EC in TLS Implementations',
      }),
    ).toHaveAttribute('href', /usenixsecurity14.*checkoway/);
    await expect(
      sources.getByRole('link', { name: 'Digital Signature Standard (DSS)' }),
    ).toHaveAttribute('href', 'https://doi.org/10.6028/NIST.FIPS.186-5');
    await expect(
      sources.getByRole('link', {
        name: 'Recommendation for Stateful Hash-Based Signature Schemes',
      }),
    ).toHaveAttribute('href', 'https://doi.org/10.6028/NIST.SP.800-208');
    await expect(
      page.getByText(/In September 2013, news reports prompted public concern/),
    ).toBeVisible();
    await expect(
      page.getByText(/In April 2014, after the comment period, NIST removed/),
    ).toBeVisible();
    await expect(page.getByText(/SelfTargetMSIS/).first()).toBeVisible();
    await expect(page.getByText(/this page’s own explanation, not NIST’s wording/)).toBeVisible();
    await expect(
      page.getByText(/first-round candidates were announced in December 2017/),
    ).toBeVisible();
    await expect(
      sources.getByRole('link', {
        name: 'NIST Removes Cryptography Algorithm from Random Number Generator Recommendations',
      }),
    ).toHaveAttribute(
      'href',
      'https://www.nist.gov/news-events/news/2014/04/nist-removes-cryptography-algorithm-random-number-generator-recommendations',
    );
  });

  test('Go deeper opens from the keyboard and sketches the hardness problems without an implementation', async ({
    page,
  }) => {
    await page.goto(PATH);
    const details = page.locator('details.go-deeper');
    const summary = details.locator('summary');
    const heading = page.getByRole('heading', {
      name: 'Module-LWE, module-SIS, and hash-based signatures',
    });
    await expect(heading).toBeHidden();
    await summary.focus();
    await page.keyboard.press('Enter');
    await expect(heading).toBeVisible();
    await expect(page.getByText(/not a recipe for an implementation/i)).toBeVisible();
    await expect(page.getByText(/Module Learning with Errors, or module-LWE/i)).toBeVisible();
    await expect(
      page.getByRole('heading', { name: 'Standards that are still being written' }),
    ).toBeVisible();
    await expect(page.getByText(/FIPS 206/)).toBeVisible();
    await expect(page.getByText(/HQC was selected/i)).toBeVisible();
  });

  test('prose and the open Go deeper section stay readable in this theme', async ({ page }) => {
    await page.goto(PATH);
    await assertReadable(page.getByRole('main'));
    await page.locator('details.go-deeper summary').click();
    await expect(
      page.getByRole('heading', { name: 'Module-LWE, module-SIS, and hash-based signatures' }),
    ).toBeVisible();
    await assertReadable(page.locator('details.go-deeper'));
  });

  test('the page has no axe violations, including with Go deeper open', async ({ page }) => {
    await page.goto(PATH);
    await axeCheck(page);
    await page.locator('details.go-deeper summary').click();
    await expect(
      page.getByRole('heading', { name: 'Module-LWE, module-SIS, and hash-based signatures' }),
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
