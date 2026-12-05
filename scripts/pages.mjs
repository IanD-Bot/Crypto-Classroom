// Helpers that turn the built index.html into one static page per route and a
// 404 page. The site is a single-page app, so the browser still runs React, but
// crawlers and link previews that do not run scripts see the right title,
// description, and address for each page. GitHub Pages serves /tls/ from
// tls/index.html with a 200 status, and serves 404.html for any unknown path.

/** Where the site is served once GitHub Pages is enabled (see docs/BUILD-AND-TEST.md). */
export const SITE_ORIGIN = 'https://iand-bot.github.io';
export const SITE_BASE = '/Crypto-Classroom/';
export const SITE_NAME = 'Crypto Classroom';
export const NOT_FOUND_TITLE = `Page not found | ${SITE_NAME}`;

const DESCRIPTION_SUFFIX = 'Part of Crypto Classroom, a free plain-language guide to encryption.';

/**
 * Reads { path, title, summary } for every entry in src/routes.ts. The file is
 * TypeScript, so this reads its text; tests/prerender.test.ts keeps the two in step.
 */
export function readRoutes(routesSource) {
  const entry =
    /path:\s*'([^']*)',\s*title:\s*'([^']*)',\s*navLabel:\s*'[^']*',\s*summary:\s*'([^']*)',/g;
  return [...routesSource.matchAll(entry)].map((match) => ({
    path: match[1],
    title: match[2],
    summary: match[3],
  }));
}

/** The meta description for a route. Keep in step with routeDescription() in src/routes.ts. */
export function describeRoute(route, siteDescription) {
  return route.path === '/' ? siteDescription : `${route.summary} ${DESCRIPTION_SUFFIX}`;
}

/** The document title for a route. Home is just the site name. */
export function titleForRoute(route) {
  return route.path === '/' ? route.title : `${route.title} | ${SITE_NAME}`;
}

/** The public address of a route, with a trailing slash like GitHub Pages serves it. */
export function urlForRoute(route) {
  const tail = route.path === '/' ? '' : `${route.path.slice(1)}/`;
  return `${SITE_ORIGIN}${SITE_BASE}${tail}`;
}

export function escapeAttribute(value) {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('"', '&quot;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;');
}

function replaceOnce(html, pattern, replace, label) {
  if (!pattern.test(html)) throw new Error(`pages: could not find ${label} in index.html`);
  return html.replace(pattern, replace);
}

function setMeta(html, attribute, name, value) {
  const pattern = new RegExp(`(<meta\\s+${attribute}="${name}"\\s+content=")[^"]*(")`);
  return replaceOnce(
    html,
    pattern,
    (_match, before, after) => `${before}${escapeAttribute(value)}${after}`,
    `meta ${name}`,
  );
}

function setTitle(html, title) {
  return replaceOnce(
    html,
    /<title>[^<]*<\/title>/,
    () => `<title>${escapeAttribute(title)}</title>`,
    'title',
  );
}

/** A copy of index.html with this route's title, description, and address. */
export function renderRoutePage(html, route, siteDescription) {
  const title = titleForRoute(route);
  const description = describeRoute(route, siteDescription);
  let out = setTitle(html, title);
  out = setMeta(out, 'name', 'description', description);
  out = setMeta(out, 'property', 'og:title', title);
  out = setMeta(out, 'property', 'og:description', description);
  out = setMeta(out, 'property', 'og:url', urlForRoute(route));
  return out;
}

/** A copy of index.html for 404.html: a clear title, and a request not to be indexed. */
export function renderNotFoundPage(html, siteDescription) {
  let out = setTitle(html, NOT_FOUND_TITLE);
  out = setMeta(out, 'property', 'og:title', NOT_FOUND_TITLE);
  out = setMeta(out, 'name', 'description', siteDescription);
  return replaceOnce(
    out,
    /<\/head>/,
    () => '  <meta name="robots" content="noindex" />\n  </head>',
    'closing head tag',
  );
}

/** Reads the site-wide description from index.html. */
export function readSiteDescription(html) {
  const match = /<meta\s+name="description"\s+content="([^"]*)"/.exec(html);
  if (!match) throw new Error('pages: index.html has no meta description');
  return match[1];
}
