// Sanity checks on the production build, run at the end of `npm run build`.
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

const outDir = process.argv[2] ?? 'dist';
const problems = [];

function files(dir) {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? files(path) : [path];
  });
}

for (const name of ['index.html', '404.html', 'favicon.svg']) {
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
