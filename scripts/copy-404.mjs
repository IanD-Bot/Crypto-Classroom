// Post-build step for the GitHub Pages project site.
//
// - 404.html is a copy of index.html with a "Page not found" title and a noindex
//   request. GitHub Pages serves it for any path it does not know, and the app
//   then shows its own not-found page.
// - With --routes, every page in src/routes.ts also gets its own directory, such as
//   tls/index.html, with that page's title, description, and address in the HTML.
//   GitHub Pages serves those with a 200 status. Without it (the e2e build), only
//   404.html is written.
//
// Usage: node scripts/copy-404.mjs [outDir] [--routes]
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { readRoutes, readSiteDescription, renderNotFoundPage, renderRoutePage } from './pages.mjs';

const args = process.argv.slice(2);
const withRoutes = args.includes('--routes');
const outDir = args.find((arg) => !arg.startsWith('--')) ?? 'dist';
const source = join(outDir, 'index.html');

if (!existsSync(source)) {
  console.error(`copy-404: ${source} not found. Run the build first.`);
  process.exit(1);
}

const html = readFileSync(source, 'utf8');
const siteDescription = readSiteDescription(html);

writeFileSync(join(outDir, '404.html'), renderNotFoundPage(html, siteDescription));
console.log(`copy-404: wrote ${join(outDir, '404.html')}`);

if (withRoutes) {
  const routesFile = join(dirname(fileURLToPath(import.meta.url)), '..', 'src', 'routes.ts');
  const routes = readRoutes(readFileSync(routesFile, 'utf8'));
  if (routes.length === 0) {
    console.error('copy-404: found no routes in src/routes.ts.');
    process.exit(1);
  }
  for (const route of routes) {
    if (route.path === '/') {
      writeFileSync(source, renderRoutePage(html, route, siteDescription));
      continue;
    }
    const dir = join(outDir, route.path.slice(1));
    mkdirSync(dir, { recursive: true });
    writeFileSync(join(dir, 'index.html'), renderRoutePage(html, route, siteDescription));
  }
  console.log(`copy-404: wrote ${routes.length} route pages in ${outDir}`);
}
