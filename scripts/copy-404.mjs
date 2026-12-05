// GitHub Pages serves 404.html for any path it does not know. Copying index.html
// to 404.html makes deep links such as /Crypto-Classroom/tls load the single-page
// app, and React Router then renders the right page.
import { copyFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';

const outDir = process.argv[2] ?? 'dist';
const source = join(outDir, 'index.html');

if (!existsSync(source)) {
  console.error(`copy-404: ${source} not found. Run the build first.`);
  process.exit(1);
}

copyFileSync(source, join(outDir, '404.html'));
console.log(`copy-404: wrote ${join(outDir, '404.html')}`);
