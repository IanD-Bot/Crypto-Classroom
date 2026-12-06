import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  NOT_FOUND_TITLE,
  describeRoute,
  readRoutes,
  readSiteDescription,
  renderNotFoundPage,
  renderRoutePage,
  titleForRoute,
  urlForRoute,
} from '../scripts/pages.mjs';
import { SITE_DESCRIPTION, SITE_ROUTES, routeDescription } from '../src/routes';

const root = join(__dirname, '..');
const indexHtml = readFileSync(join(root, 'index.html'), 'utf8');
const routesSource = readFileSync(join(root, 'src', 'routes.ts'), 'utf8');

describe('the per-route static pages written at build time', () => {
  it('read every route from src/routes.ts, exactly as the app has them', () => {
    const parsed = readRoutes(routesSource);
    expect(parsed).toHaveLength(SITE_ROUTES.length);
    SITE_ROUTES.forEach((route, index) => {
      expect(parsed[index]).toEqual({
        path: route.path,
        title: route.title,
        summary: route.summary,
      });
    });
  });

  it('use the same site description as index.html and the app', () => {
    expect(readSiteDescription(indexHtml)).toBe(SITE_DESCRIPTION);
  });

  it('describe each route with the text the app puts in its meta description', () => {
    for (const route of SITE_ROUTES) {
      expect(describeRoute(route, SITE_DESCRIPTION)).toBe(routeDescription(route));
    }
  });

  it('give each route its own title, description, and address, and nothing else changes', () => {
    for (const route of SITE_ROUTES) {
      const page = renderRoutePage(indexHtml, route, SITE_DESCRIPTION);
      expect(page).toContain(`<title>${titleForRoute(route)}</title>`);
      expect(page).toContain(`content="${routeDescription(route)}"`);
      expect(page).toContain(`<meta property="og:url" content="${urlForRoute(route)}" />`);
      expect(page).toContain('<div id="root"></div>');
      expect(page).toMatch(
        /property="og:image"\s+content="https:\/\/iand-bot\.github\.io\/Crypto-Classroom\/social-preview\.png"/,
      );
      expect(page).not.toContain('noindex');
    }
    expect(urlForRoute(SITE_ROUTES[0])).toBe('https://iand-bot.github.io/Crypto-Classroom/');
    expect(urlForRoute({ path: '/tls', title: '', summary: '' })).toBe(
      'https://iand-bot.github.io/Crypto-Classroom/tls/',
    );
  });

  it('write a not-found page that asks search engines not to index it', () => {
    const page = renderNotFoundPage(indexHtml, SITE_DESCRIPTION);
    expect(page).toContain(`<title>${NOT_FOUND_TITLE}</title>`);
    expect(page).toContain('<meta name="robots" content="noindex" />');
    expect(page).toContain('<div id="root"></div>');
  });

  it('keep the social preview and favicon addresses absolute and on the live site', () => {
    expect(indexHtml).toContain(
      'content="https://iand-bot.github.io/Crypto-Classroom/social-preview.png"',
    );
    // A root-relative path to a file in public/: Vite adds the base path itself, once, in dev and
    // in the build. A hand-written %BASE_URL% gets the base added a second time in dev.
    expect(indexHtml).toContain('href="/favicon.svg"');
    expect(indexHtml).not.toContain('%BASE_URL%');
    expect(indexHtml).toContain('name="twitter:card" content="summary_large_image"');
  });
});
