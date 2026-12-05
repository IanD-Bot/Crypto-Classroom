import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

const root = join(__dirname, '..');

function files(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? files(path) : [path];
  });
}

const sourceFiles = files(join(root, 'src')).filter(
  (path) => /\.(ts|tsx|css)$/.test(path) && !path.endsWith('no-tracking.test.ts'),
);
const html = readFileSync(join(root, 'index.html'), 'utf8');

describe('privacy', () => {
  it('has no analytics, tracking, or cookie code in the source', () => {
    const banned = [
      /google-analytics|googletagmanager|gtag\(|\bga\(/i,
      /plausible|matomo|mixpanel|segment\.com|hotjar|clarity\.ms|fullstory|sentry/i,
      /connect\.facebook|fbq\(|twq\(|snaptr|pixel/i,
      /document\.cookie/,
      /navigator\.sendBeacon/,
    ];
    for (const path of sourceFiles) {
      const text = readFileSync(path, 'utf8');
      for (const pattern of banned) {
        expect(text, `${path} matches ${pattern}`).not.toMatch(pattern);
      }
    }
  });

  it('loads no third-party scripts, styles, or fonts from index.html', () => {
    expect(html).not.toMatch(/<(script|link)[^>]+(src|href)=["']https?:\/\//i);
    expect(html).not.toMatch(/fonts\.googleapis|fonts\.gstatic|cdn\./i);
  });

  it('has no cookie banner', () => {
    for (const path of sourceFiles) {
      expect(readFileSync(path, 'utf8')).not.toMatch(/cookie (banner|consent)/i);
    }
  });

  it('does not use storage APIs', () => {
    for (const path of sourceFiles) {
      expect(readFileSync(path, 'utf8')).not.toMatch(/localStorage|sessionStorage|indexedDB/);
    }
  });
});
