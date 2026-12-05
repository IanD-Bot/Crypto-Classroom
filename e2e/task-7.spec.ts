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

const PATH = 'tls';

test.describe('Task 7: TLS history and the handshake walk-through', () => {
  test('explains RSA key-exchange removal and forward secrecy, with citations', async ({
    page,
  }) => {
    await page.goto(PATH);
    await expect(
      page.getByRole('heading', { level: 1, name: 'From SSL and TLS 1.0 to TLS 1.3' }),
    ).toBeVisible();
    await expect(page.getByRole('banner')).toBeVisible();
    await expect(page.getByRole('contentinfo')).toBeVisible();
    await expect(page.getByText(/static RSA and Diffie/i).first()).toBeVisible();
    await expect(page.getByText(/forward secrecy/i).first()).toBeVisible();
    await expect(page.getByText(/X25519MLKEM768/).first()).toBeVisible();
    await expect(page.getByRole('link', { name: 'RFC 8446' })).toHaveAttribute(
      'href',
      'https://www.rfc-editor.org/rfc/rfc8446',
    );

    const sources = page.getByRole('region', { name: 'Sources' });
    // RFC 8446 and RFC 9846 share a title, so tell them apart by link target.
    await expect(sources.locator('a[href="https://www.rfc-editor.org/rfc/rfc9846"]')).toHaveText(
      'The Transport Layer Security (TLS) Protocol Version 1.3',
    );
    await expect(sources.locator('a[href="https://www.rfc-editor.org/rfc/rfc8446"]')).toHaveText(
      'The Transport Layer Security (TLS) Protocol Version 1.3',
    );
    await expect(
      sources.getByRole('link', {
        name: 'Post-Quantum Traditional (PQ/T) Hybrid Key Agreement Mechanisms for TLS 1.3',
      }),
    ).toHaveAttribute('href', 'https://www.rfc-editor.org/rfc/rfc10024');
    await expect(
      sources.getByRole('link', { name: 'Hybrid Key Exchange in TLS 1.3' }),
    ).toHaveAttribute('href', 'https://www.rfc-editor.org/rfc/rfc9954');
    await expect(
      sources.getByRole('link', { name: 'A new path for Kyber on the web' }),
    ).toHaveAttribute(
      'href',
      'https://security.googleblog.com/2024/09/a-new-path-for-kyber-on-web.html',
    );
    await expect(
      sources.getByRole('link', { name: 'Q4 2024 Summary from Chrome Security' }),
    ).toHaveAttribute(
      'href',
      'https://groups.google.com/a/chromium.org/g/security-dev/c/c8TwbxJVERk',
    );
    await expect(sources.getByRole('link', { name: 'Chrome 131', exact: true })).toHaveAttribute(
      'href',
      'https://developer.chrome.com/release-notes/131',
    );
    await expect(page.getByText(/Chrome 131 switched/)).toHaveCount(0);
    await expect(
      page.getByText(/Google announced in September 2024 that Chrome 131 would/),
    ).toBeVisible();
    await expect(sources.getByRole('link', { name: 'TLS security' })).toHaveAttribute(
      'href',
      'https://support.apple.com/guide/security/tls-security-sec100a75d12/web',
    );
  });

  test('steps through both handshake columns, including encrypted labels', async ({ page }) => {
    await page.goto(PATH);
    const demo = page.getByRole('region', {
      name: 'Demo 6: Compare a TLS 1.2 handshake with a TLS 1.3 handshake',
    });
    await expect(demo).toBeVisible();
    await expect(
      demo.getByRole('heading', { name: 'TLS 1.2, with RSA key exchange' }),
    ).toBeVisible();
    await expect(demo.getByRole('heading', { name: 'TLS 1.3', exact: true })).toBeVisible();
    await expect(demo.getByText('Step 1 of 5: The client hello')).toBeVisible();
    await expect(demo.getByText('Sent in the clear').first()).toBeVisible();

    const next = demo.getByRole('button', { name: 'Next' });
    await next.click();
    await expect(demo.getByText('Certificate', { exact: true }).first()).toBeVisible();
    await expect(demo.getByText('EncryptedExtensions', { exact: true })).toBeVisible();
    await expect(demo.getByText('Encrypted with handshake keys').first()).toBeVisible();
    await expect(demo.getByText(/The server certificate is encrypted/i)).toBeVisible();

    await next.click();
    await expect(demo.getByText('ClientKeyExchange', { exact: true })).toBeVisible();
    await expect(
      demo.getByText(/This is the static RSA key exchange that TLS 1.3 removed/i),
    ).toBeVisible();
    await expect(demo.getByText(/The 1-RTT handshake is complete/i)).toBeVisible();
    await expect(demo.getByText('Encrypted with the newly negotiated keys')).toBeVisible();
    await expect(
      demo
        .getByRole('region', { name: 'TLS 1.2, with RSA key exchange' })
        .getByText(/handshake keys/i),
    ).toHaveCount(0);

    await next.click();
    await expect(demo.getByText(/second round trip/i).first()).toBeVisible();
    await next.click();
    await expect(demo.getByText('Step 5 of 5: Application data')).toBeVisible();
    await expect(demo.getByText('Encrypted application data').first()).toBeVisible();
    // aria-disabled, not disabled, so the focused button keeps focus when it dims.
    await expect(next).toHaveAttribute('aria-disabled', 'true');
    await expect(next).toBeFocused();

    await demo.getByRole('button', { name: 'Previous' }).click();
    await expect(demo.getByText('Step 4 of 5: The last TLS 1.2 flight')).toBeVisible();
    await demo.getByRole('button', { name: 'Start over' }).click();
    await expect(demo.getByText('Step 1 of 5: The client hello')).toBeVisible();
    await expect(demo.getByText('ClientKeyExchange', { exact: true })).toHaveCount(0);
    await expect(demo.getByRole('button', { name: 'Start over' })).toBeFocused();
    await expect(demo.getByRole('button', { name: 'Previous' })).toHaveAttribute(
      'aria-disabled',
      'true',
    );
  });

  test('Go deeper opens from the keyboard and maps the walk-through to the RFCs', async ({
    page,
  }) => {
    await page.goto(PATH);
    const details = page.locator('details.go-deeper');
    const summary = details.locator('summary');
    const heading = page.getByRole('heading', { name: 'How this maps to the RFCs' });
    await expect(heading).toBeHidden();
    await summary.focus();
    await page.keyboard.press('Enter');
    await expect(heading).toBeVisible();
    await expect(
      page.getByRole('heading', { name: 'Hybrid post-quantum key exchange' }),
    ).toBeVisible();
    await expect(page.getByText(/RFC 9846, Figure 1/i)).toBeVisible();
  });

  test('prose, the open Go deeper section, and the demo stay readable in this theme', async ({
    page,
  }) => {
    await page.goto(PATH);
    await assertReadable(page.getByRole('main'));
    await page.locator('details.go-deeper summary').click();
    await expect(page.getByRole('heading', { name: 'How this maps to the RFCs' })).toBeVisible();
    await assertReadable(page.locator('details.go-deeper'));
    const demo = page.getByRole('region', {
      name: 'Demo 6: Compare a TLS 1.2 handshake with a TLS 1.3 handshake',
    });
    await demo.getByRole('button', { name: 'Next' }).click();
    await demo.getByRole('button', { name: 'Next' }).click();
    await assertReadable(demo);
  });

  test('the page has no axe violations, including with Go deeper open and mid-walk-through', async ({
    page,
  }) => {
    await page.goto(PATH);
    await axeCheck(page);
    await page.locator('details.go-deeper summary').click();
    await expect(page.getByRole('heading', { name: 'How this maps to the RFCs' })).toBeVisible();
    const next = page.getByRole('button', { name: 'Next' });
    await next.click();
    await next.click();
    await axeCheck(page);
  });

  test('the page does not overflow horizontally', async ({ page }) => {
    await page.goto(PATH);
    await page.getByRole('button', { name: 'Next' }).click();
    await page.getByRole('button', { name: 'Next' }).click();
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBeLessThanOrEqual(0);
  });
});
