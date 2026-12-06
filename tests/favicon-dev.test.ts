import { readFileSync } from 'node:fs';
import { createServer } from 'vite';
import { describe, expect, it } from 'vitest';

// `npm run dev` rewrites root-relative URLs in index.html by adding the base path. A favicon
// written as %BASE_URL%favicon.svg got the base twice (/Crypto-Classroom/Crypto-Classroom/...),
// which returned the app shell instead of the icon. The build and the prerendered pages are
// checked by scripts/check-dist.mjs, which runs at the end of `npm run build`.
describe('favicon link in the dev server', () => {
  it('points at the icon under the base path, once', async () => {
    const server = await createServer({
      mode: 'development',
      appType: 'custom',
      logLevel: 'silent',
      server: { middlewareMode: true },
    });
    try {
      const html = await server.transformIndexHtml(
        '/Crypto-Classroom/',
        readFileSync('index.html', 'utf8'),
      );
      expect(html).toContain('href="/Crypto-Classroom/favicon.svg"');
      expect(html).not.toContain('/Crypto-Classroom/Crypto-Classroom/');
      expect(html).not.toContain('%BASE_URL%');
    } finally {
      await server.close();
    }
  }, 30_000);
});
