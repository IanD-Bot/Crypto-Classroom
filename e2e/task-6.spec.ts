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

const PATH = 'certificates';

test.describe('Task 6: Certificate authorities, roots, and intermediates', () => {
  test('explains the chain of trust and shows the diagram', async ({ page }) => {
    await page.goto(PATH);
    await expect(
      page.getByRole('heading', { level: 1, name: 'Certificate authorities' }),
    ).toBeVisible();
    await expect(page.getByRole('banner')).toBeVisible();
    await expect(page.getByRole('contentinfo')).toBeVisible();
    const diagram = page.getByRole('figure').filter({
      hasText: /A chain of trust from a root already in the device's root store/,
    });
    await expect(diagram).toBeVisible();
    await expect(diagram.getByText('Root certificate', { exact: true })).toBeVisible();
    await expect(diagram.getByText('Intermediate certificate', { exact: true })).toBeVisible();
    await expect(diagram.getByText('Site certificate', { exact: true })).toBeVisible();
    await expect(page.getByText(/shop\.example\.test/).first()).toBeVisible();
  });

  test('covers roots, revocation limits, and Certificate Transparency, with citations', async ({
    page,
  }) => {
    await page.goto(PATH);
    await expect(page.getByRole('heading', { name: 'Why roots are kept isolated' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'What a root store is' })).toBeVisible();
    await expect(
      page.getByRole('heading', { name: 'Revocation, and why it is not perfect' }),
    ).toBeVisible();
    await expect(page.getByText(/not a complete guarantee/i).first()).toBeVisible();
    await expect(page.getByText(/does not claim that revocation always works/i)).toBeVisible();
    await expect(
      page.getByText(
        /Firefox 142 also disabled the OCSP fallback for domain-validated certificates that the user’s CRLite data does not cover/,
      ),
    ).toBeVisible();
    await expect(page.getByText(/Firefox 142\.0, released/)).toHaveCount(0);
    await expect(page.getByRole('heading', { name: 'Certificate Transparency' })).toBeVisible();
    await expect(page.getByText(/RFC 9162/).first()).toBeVisible();

    const sources = page.getByRole('region', { name: 'Sources' });
    await expect(
      sources.getByRole('link', {
        name: 'Internet X.509 Public Key Infrastructure Certificate and Certificate Revocation List (CRL) Profile',
      }),
    ).toHaveAttribute('href', 'https://www.rfc-editor.org/rfc/rfc5280');
    await expect(
      sources.getByRole('link', {
        name: 'X.509 Internet Public Key Infrastructure Online Certificate Status Protocol - OCSP',
      }),
    ).toHaveAttribute('href', 'https://www.rfc-editor.org/rfc/rfc6960');
    await expect(
      sources.getByRole('link', { name: 'Certificate Transparency Version 2.0' }),
    ).toHaveAttribute('href', 'https://www.rfc-editor.org/rfc/rfc9162');
    await expect(
      sources.getByRole('link', {
        name: 'Baseline Requirements for the Issuance and Management of Publicly-Trusted TLS Server Certificates',
      }),
    ).toHaveAttribute(
      'href',
      'https://cabforum.org/working-groups/server/baseline-requirements/requirements/',
    );
  });

  test('Go deeper opens from the keyboard and walks a sample chain', async ({ page }) => {
    await page.goto(PATH);
    const details = page.locator('details.go-deeper');
    const summary = details.locator('summary');
    const heading = page.getByRole('heading', { name: 'Walking a sample chain' });
    await expect(heading).toBeHidden();
    await summary.focus();
    await page.keyboard.press('Enter');
    await expect(heading).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Relevant rules and RFCs' })).toBeVisible();
    await expect(page.getByText(/invented names only/i).first()).toBeVisible();
  });

  test('prose, the open Go deeper section, and the diagram stay readable in this theme', async ({
    page,
  }) => {
    await page.goto(PATH);
    await assertReadable(page.getByRole('main'));
    await page.locator('details.go-deeper summary').click();
    await expect(page.getByRole('heading', { name: 'Walking a sample chain' })).toBeVisible();
    await assertReadable(page.locator('details.go-deeper'));
    await assertReadable(
      page.getByRole('figure').filter({
        hasText: /A chain of trust from a root already in the device's root store/,
      }),
    );
  });

  test('the page has no axe violations, including with Go deeper open', async ({ page }) => {
    await page.goto(PATH);
    await axeCheck(page);
    await page.locator('details.go-deeper summary').click();
    await expect(page.getByRole('heading', { name: 'Walking a sample chain' })).toBeVisible();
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
