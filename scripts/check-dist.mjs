// Sanity checks on the production build, run at the end of `npm run build`.
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  NOT_FOUND_TITLE,
  describeRoute,
  escapeAttribute,
  readRoutes,
  readSiteDescription,
  titleForRoute,
  urlForRoute,
} from './pages.mjs';

const outDir = process.argv[2] ?? 'dist';
// The favicon link as it must appear in every page: the base path, once, then the file name.
const FAVICON_LINK = 'href="/Crypto-Classroom/favicon.svg"';
const problems = [];

function files(dir) {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? files(path) : [path];
  });
}

for (const name of ['index.html', '404.html', 'favicon.svg', 'social-preview.png']) {
  if (!existsSync(join(outDir, name))) problems.push(`missing ${name}`);
}

if (existsSync(join(outDir, 'index.html'))) {
  const html = readFileSync(join(outDir, 'index.html'), 'utf8');
  if (!html.includes('/Crypto-Classroom/assets/')) {
    problems.push('index.html does not load assets from /Crypto-Classroom/assets/');
  }
  if (/<(script|link)[^>]+(src|href)=["']https?:\/\//i.test(html)) {
    problems.push('index.html loads a third-party script or stylesheet');
  }
}

// One static page per route, each with its own title, description, and address.
const routesFile = join(dirname(fileURLToPath(import.meta.url)), '..', 'src', 'routes.ts');
const routes = readRoutes(readFileSync(routesFile, 'utf8'));
if (routes.length === 0) problems.push('found no routes in src/routes.ts');
if (existsSync(join(outDir, 'index.html'))) {
  const siteDescription = readSiteDescription(readFileSync(join(outDir, 'index.html'), 'utf8'));
  for (const route of routes) {
    const page = route.path === '/' ? 'index.html' : join(route.path.slice(1), 'index.html');
    const file = join(outDir, page);
    if (!existsSync(file)) {
      problems.push(`missing ${page}`);
      continue;
    }
    const html = readFileSync(file, 'utf8');
    const title = escapeAttribute(titleForRoute(route));
    if (!html.includes(`<title>${title}</title>`)) problems.push(`${page} has the wrong <title>`);
    if (!html.includes(escapeAttribute(describeRoute(route, siteDescription)))) {
      problems.push(`${page} has the wrong meta description`);
    }
    if (!html.includes(`content="${urlForRoute(route)}"`))
      problems.push(`${page} has the wrong og:url`);
    if (!html.includes(FAVICON_LINK)) problems.push(`${page} has the wrong favicon link`);
  }
}
if (existsSync(join(outDir, '404.html'))) {
  const html = readFileSync(join(outDir, '404.html'), 'utf8');
  if (!html.includes('<meta name="robots" content="noindex" />')) {
    problems.push('404.html does not ask search engines not to index it');
  }
  if (!html.includes(`<title>${NOT_FOUND_TITLE}</title>`))
    problems.push('404.html has the wrong <title>');
  if (!html.includes(FAVICON_LINK)) problems.push('404.html has the wrong favicon link');
}

for (const path of files(outDir).filter((p) => /\.(js|css|html)$/.test(p))) {
  const text = readFileSync(path, 'utf8');
  if (text.includes('Style gallery')) problems.push(`${path} contains the test-only style gallery`);
  if (/document\.cookie|googletagmanager|google-analytics/.test(text)) {
    problems.push(`${path} contains cookie or analytics code`);
  }
}

if (problems.length > 0) {
  console.error(`check-dist failed:\n- ${problems.join('\n- ')}`);
  process.exit(1);
}
console.log(`check-dist: ${outDir} looks right.`);
