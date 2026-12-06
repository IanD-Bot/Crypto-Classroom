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

const PATH = 'post-quantum';

test.describe('Task 8: Post-quantum cryptography and harvest now, decrypt later', () => {
  test('explains Shor, harvest now, and uncertain timelines, with citations', async ({ page }) => {
    await page.goto(PATH);
    await expect(
      page.getByRole('heading', { level: 1, name: 'Post-quantum cryptography' }),
    ).toBeVisible();
    await expect(page.getByRole('banner')).toBeVisible();
    await expect(page.getByRole('contentinfo')).toBeVisible();
    await expect(
      page.getByRole('heading', { name: 'Shor’s algorithm, in plain language' }),
    ).toBeVisible();
    await expect(
      page
        .getByRole('main')
        .getByText(/harvest now, decrypt later/i)
        .first(),
    ).toBeVisible();
    await expect(page.getByText(/No one knows that year|no one knows when/i).first()).toBeVisible();
    await expect(page.getByText(/few years to a few decades/i).first()).toBeVisible();
    await expect(
      page.getByText(/transition deadlines, not a claim that a cryptanalytically relevant/i),
    ).toBeVisible();
    await expect(page.getByText(/Q-day is 20\d{2}/i)).toHaveCount(0);
    await expect(page.getByText(/will arrive in 20\d{2}/i)).toHaveCount(0);

    const sources = page.getByRole('region', { name: 'Sources' });
    await expect(
      sources.getByRole('link', {
        name: 'Polynomial-Time Algorithms for Prime Factorization and Discrete Logarithms on a Quantum Computer',
      }),
    ).toHaveAttribute('href', 'https://doi.org/10.1137/S0097539795293172');
    await expect(
      sources.getByRole('link', { name: 'Transition to Post-Quantum Cryptography Standards' }),
    ).toHaveAttribute('href', 'https://doi.org/10.6028/NIST.IR.8547');
    await expect(
      sources.getByRole('link', { name: 'What Is Post-Quantum Cryptography?' }),
    ).toHaveAttribute(
      'href',
      'https://www.nist.gov/cybersecurity-and-privacy/what-post-quantum-cryptography',
    );
    await expect(
      sources.getByRole('link', {
        name: 'Cybersecurity in an Era with Quantum Computers: Will We Be Ready?',
        exact: true,
      }),
    ).toHaveAttribute('href', 'https://doi.org/10.1109/MSP.2018.3761723');
    await expect(
      sources.getByRole('link', {
        name: 'Cybersecurity in an era with quantum computers: will we be ready?',
        exact: true,
      }),
    ).toHaveAttribute('href', 'https://eprint.iacr.org/2015/1075');
    await expect(
      sources.getByRole('link', {
        name: 'Securing the Nation Against Advanced Cryptographic Attacks',
      }),
    ).toHaveAttribute('href', /federalregister\.gov\/documents\/2026\/06\/25\/2026-12909/);
    await expect(
      sources.getByRole('link', {
        name: 'Execution of the Migration to Post-Quantum Cryptography',
      }),
    ).toHaveAttribute(
      'href',
      /M-26-15-Execution-of-the-Migration-to-Post-Quantum-Cryptography\.pdf$/,
    );
    await expect(page.getByText(/federal policy, not NIST’s/)).toContainText('31 December 2031');
  });

  test('uses the timeline controls and keeps uncertainty visible', async ({ page }) => {
    await page.goto(PATH);
    const demo = page.getByRole('region', { name: 'Demo 5: How long must this stay secret?' });
    await expect(demo).toBeVisible();
    await expect(demo.getByLabel('Demo disclaimer')).toBeVisible();
    await expect(
      demo.getByText(
        /does not pick a year when a cryptanalytically relevant quantum computer will exist/i,
      ),
    ).toBeVisible();
    await expect(
      demo.getByText(/Experts’ published estimates range from a few years to a few decades/i),
    ).toBeVisible();
    await expect(demo.getByRole('radio', { name: '25 years' })).toBeChecked();
    await expect(demo.getByText(/must stay secret for 25 years/i)).toBeVisible();

    await demo.getByRole('radio', { name: '100 years' }).check();
    await expect(demo.getByRole('radio', { name: '100 years' })).toBeChecked();
    await expect(demo.getByText(/must stay secret for 100 years/i)).toBeVisible();
    await expect(demo.getByText(/1 year from now/)).toHaveCount(0);
    await expect(
      demo.getByText(
        /does not pick a year when a cryptanalytically relevant quantum computer will exist/i,
      ),
    ).toBeVisible();
  });

  test('announces the chosen period in one polite live region, with a bar drawn to scale', async ({
    page,
  }) => {
    await page.goto(PATH);
    const demo = page.getByRole('region', { name: 'Demo 5: How long must this stay secret?' });
    const live = demo.locator('[aria-live]');
    await expect(live).toHaveCount(1);
    await expect(live).toHaveAttribute('aria-live', 'polite');
    await expect(live).toHaveAttribute('aria-atomic', 'true');
    await expect(live).toContainText('A 25 years secrecy period starting today');
    await expect(live).toContainText('must stay secret for 25 years');
    await expect(demo.getByRole('status')).toHaveCount(0);
    await expect(demo.getByText(/drawn to scale/i)).toBeVisible();

    const bar = demo.getByTestId('secrecy-bar');
    const fill = demo.getByTestId('secrecy-fill');
    for (const [label, years] of [
      ['1 year', 1],
      ['10 years', 10],
      ['50 years', 50],
      ['100 years', 100],
    ] as const) {
      await demo.getByRole('radio', { name: label }).check();
      await expect(live).toContainText(`must stay secret for ${label}`);
      const barBox = await bar.boundingBox();
      const fillBox = await fill.boundingBox();
      expect(barBox).not.toBeNull();
      expect(fillBox).not.toBeNull();
      // The bar has a 2px border on each side, so compare against its inner width.
      const innerWidth = (barBox?.width ?? 0) - 4;
      expect(fillBox?.width ?? 0).toBeGreaterThan(0);
      expect(Math.abs((fillBox?.width ?? 0) / innerWidth - years / 100)).toBeLessThan(0.02);
    }
  });

  test('Go deeper opens from the keyboard and explains Mosca’s theorem without inventing dates', async ({
    page,
  }) => {
    await page.goto(PATH);
    const details = page.locator('details.go-deeper');
    const summary = details.locator('summary');
    const heading = page.getByRole('heading', {
      name: 'Mosca’s theorem, without invented numbers',
    });
    await expect(heading).toBeHidden();
    await summary.focus();
    await page.keyboard.press('Enter');
    await expect(heading).toBeVisible();
    await expect(page.getByText(/does not invent a value for Y or for Z/i)).toBeVisible();
  });

  test('prose, the open Go deeper section, and the demo stay readable in this theme', async ({
    page,
  }) => {
    await page.goto(PATH);
    await assertReadable(page.getByRole('main'));
    await page.locator('details.go-deeper summary').click();
    await expect(
      page.getByRole('heading', { name: 'Mosca’s theorem, without invented numbers' }),
    ).toBeVisible();
    await assertReadable(page.locator('details.go-deeper'));
    const demo = page.getByRole('region', { name: 'Demo 5: How long must this stay secret?' });
    await demo.getByRole('radio', { name: '1 year' }).check();
    await assertReadable(demo);
  });

  test('the page has no axe violations, including with Go deeper open and a changed secrecy period', async ({
    page,
  }) => {
    await page.goto(PATH);
    await axeCheck(page);
    await page.locator('details.go-deeper summary').click();
    await expect(
      page.getByRole('heading', { name: 'Mosca’s theorem, without invented numbers' }),
    ).toBeVisible();
    await page.getByRole('radio', { name: '50 years' }).check();
    await axeCheck(page);
  });

  test('the page does not overflow horizontally', async ({ page }) => {
    await page.goto(PATH);
    await page.getByRole('radio', { name: '100 years' }).check();
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBeLessThanOrEqual(0);
  });
});
