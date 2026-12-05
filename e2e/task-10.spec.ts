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

const PRACTICES = 'practices';
const DEMOS = 'demos';
const ABOUT = 'about';
const ISSUES_URL = 'https://github.com/IanD-Bot/Crypto-Classroom/issues';

const DEMO_TARGETS = [
  { n: 1, path: 'types-and-uses', title: 'Encrypt and decrypt with a password' },
  {
    n: 2,
    path: 'public-and-private-keys',
    title: 'Encrypt with a public key, decrypt with a private key',
  },
  {
    n: 3,
    path: 'public-and-private-keys',
    title: 'Sign with a private key, verify with a public key',
  },
  { n: 4, path: 'rsa-key-sizes', title: 'Factor a tiny teaching modulus' },
  { n: 5, path: 'post-quantum', title: 'How long must this stay secret?' },
  { n: 6, path: 'tls', title: 'Compare a TLS 1.2 handshake with a TLS 1.3 handshake' },
] as const;

test.describe('Task 10: Good practices, glossary, demo index, and about', () => {
  test('/practices covers the five practices and cites primary sources', async ({ page }) => {
    await page.goto(PRACTICES);
    await expect(
      page.getByRole('heading', { level: 1, name: 'Good practices and glossary' }),
    ).toBeVisible();
    await expect(page.getByRole('banner')).toBeVisible();
    await expect(page.getByRole('contentinfo')).toBeVisible();
    for (const name of [
      'Never roll your own crypto for real systems',
      'Use well-reviewed libraries and high-level APIs',
      'Key management and storage matter as much as the algorithm',
      'Randomness must come from a cryptographic generator',
      'End-to-end, in transit, and at rest',
      'Encryption in transit',
      'Encryption at rest',
      'End-to-end encryption',
    ]) {
      await expect(page.getByRole('heading', { name, exact: true })).toBeVisible();
    }
    await expect(page.getByText('Don’t do this.').first()).toBeVisible();
    await expect(
      page.getByText(/does not provide cryptographically secure random numbers/),
    ).toBeVisible();
    await expect(page.getByText(/Web Crypto/).first()).toBeVisible();
    await expect(page.getByText(/What it protects/).first()).toBeVisible();
    await expect(page.getByText(/What it does not/).first()).toBeVisible();

    const sources = page.getByRole('region', { name: 'Sources' });
    await expect(
      sources.getByRole('link', { name: 'Cryptographic Storage Cheat Sheet' }),
    ).toHaveAttribute(
      'href',
      'https://cheatsheetseries.owasp.org/cheatsheets/Cryptographic_Storage_Cheat_Sheet.html',
    );
    await expect(
      sources.getByRole('link', { name: 'Crypto: getRandomValues() method' }),
    ).toHaveAttribute(
      'href',
      'https://developer.mozilla.org/en-US/docs/Web/API/Crypto/getRandomValues',
    );
    await expect(sources.getByRole('link', { name: 'Math.random()' })).toHaveAttribute(
      'href',
      /Global_Objects\/Math\/random$/,
    );
    await expect(sources.getByRole('link', { name: 'SubtleCrypto' })).toHaveAttribute(
      'href',
      'https://developer.mozilla.org/en-US/docs/Web/API/SubtleCrypto',
    );
    await expect(sources.getByRole('link', { name: 'Web Cryptography API' })).toHaveAttribute(
      'href',
      'https://www.w3.org/TR/2017/REC-WebCryptoAPI-20170126/',
    );
  });

  test('the glossary defines the site’s terms and links back to the topic pages', async ({
    page,
  }) => {
    await page.goto(PRACTICES);
    await expect(page.getByRole('heading', { name: 'Glossary', exact: true })).toBeVisible();
    const terms = page.locator('dl.glossary dt');
    expect(await terms.count()).toBeGreaterThanOrEqual(60);
    for (const term of ['AES-GCM', 'Certificate authority', 'Forward secrecy', 'ML-KEM', 'OCSP']) {
      await expect(terms.filter({ hasText: new RegExp(`^${term}$`) })).toHaveCount(1);
    }
    const aesGcm = page.locator('#term-aes-gcm');
    await expect(aesGcm).toHaveText('AES-GCM');
    await expect(
      page
        .locator('#term-aes-gcm + dd')
        .getByRole('link', { name: 'Where it is used, and the types' }),
    ).toHaveAttribute('href', /\/types-and-uses$/);
    await page.locator('#term-ocsp + dd').getByRole('link').first().click();
    await expect(page).toHaveURL(/\/certificates$/);
    await expect(
      page.getByRole('heading', { level: 1, name: 'Certificate authorities' }),
    ).toBeVisible();
  });

  test('/demos lists all six demos with the disclaimer, and each link lands on its demo', async ({
    page,
  }) => {
    await page.goto(DEMOS);
    await expect(page.getByRole('heading', { level: 1, name: 'Demo index' })).toBeVisible();
    await expect(page.getByLabel('Demo disclaimer')).toBeVisible();
    await expect(page.getByText(/For learning only\./)).toBeVisible();
    await expect(page.getByRole('heading', { level: 2 })).toHaveCount(6);
    for (const demo of DEMO_TARGETS) {
      await expect(
        page.getByRole('heading', { level: 2, name: `Demo ${demo.n}: ${demo.title}` }),
      ).toBeVisible();
    }

    for (const demo of DEMO_TARGETS) {
      await page.goto(DEMOS);
      await page.getByRole('link', { name: `Open Demo ${demo.n}`, exact: true }).click();
      await expect(page).toHaveURL(new RegExp(`/${demo.path}#demo-${demo.n}-heading$`));
      const heading = page.locator(`#demo-${demo.n}-heading`);
      await expect(heading).toBeVisible();
      await expect(heading).toContainText(demo.title, { ignoreCase: true });
      await expect(heading).toBeFocused();
      await expect(page.getByLabel('Demo disclaimer').first()).toBeAttached();
    }
  });

  test('a direct link with a demo hash focuses that demo', async ({ page }) => {
    await page.goto('tls#demo-6-heading');
    const heading = page.locator('#demo-6-heading');
    await expect(heading).toBeVisible();
    await expect(heading).toBeFocused();
    await expect(heading).toBeInViewport();
  });

  test('/about states the purpose, how to report a mistake, and lists every source', async ({
    page,
  }) => {
    await page.goto(ABOUT);
    await expect(page.getByRole('heading', { level: 1, name: 'About and sources' })).toBeVisible();
    await expect(page.getByRole('banner')).toBeVisible();
    await expect(page.getByRole('contentinfo')).toBeVisible();
    await expect(page.getByRole('heading', { name: 'What this site is for' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Report a mistake' })).toBeVisible();
    await expect(page.getByText(/for learning only/i).first()).toBeVisible();

    const report = page.getByRole('link', { name: 'report a mistake on GitHub' });
    await expect(report).toHaveAttribute('href', ISSUES_URL);
    await expect(report).toHaveAttribute('rel', /noopener/);
    // No personal contact details: no mailto or tel links, and no email address in the text.
    await expect(page.locator('a[href^="mailto:"], a[href^="tel:"]')).toHaveCount(0);
    expect(await page.getByRole('main').innerText()).not.toMatch(/[\w.+-]+@[\w-]+\.[\w.]+/);

    const sources = page.getByRole('region', { name: 'Sources' });
    const items = sources.getByRole('listitem');
    expect(await items.count()).toBeGreaterThanOrEqual(70);
    // Same list, no repeats: every link target is unique.
    const hrefs = await sources
      .getByRole('link')
      .evaluateAll((links) => links.map((link) => link.getAttribute('href')));
    expect(new Set(hrefs).size).toBe(hrefs.length);
    await expect(
      sources.getByRole('link', { name: 'Module-Lattice-Based Digital Signature Standard' }),
    ).toHaveAttribute('href', 'https://doi.org/10.6028/NIST.FIPS.204');
    await expect(
      sources.getByRole('link', {
        name: 'Cybersecurity in an Era with Quantum Computers: Will We Be Ready?',
        exact: true,
      }),
    ).toHaveAttribute('href', 'https://doi.org/10.1109/MSP.2018.3761723');
    await expect(
      sources.getByRole('link', { name: 'Cryptographic Storage Cheat Sheet' }),
    ).toBeVisible();
    await expect(sources.getByRole('link', { name: 'Chrome 131', exact: true })).toBeVisible();
  });

  for (const [name, path] of [
    ['/practices', PRACTICES],
    ['/demos', DEMOS],
    ['/about', ABOUT],
  ] as const) {
    test(`${name} stays readable in this theme`, async ({ page }) => {
      await page.goto(path);
      await assertReadable(page.getByRole('main'));
    });

    test(`${name} has no axe violations`, async ({ page }) => {
      await page.goto(path);
      await axeCheck(page);
    });

    test(`${name} does not overflow horizontally`, async ({ page }) => {
      await page.goto(path);
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      expect(overflow).toBeLessThanOrEqual(0);
    });
  }
});
