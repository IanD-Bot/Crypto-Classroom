// Accuracy-review helper: fetches every external link the site ships and reports
// the HTTP status, the final URL after redirects, and the page title.
//
// It needs the network, so it is not part of `npm test` or CI. Run it by hand:
//   node scripts/check-links.mjs            # prints a table
//   node scripts/check-links.mjs --json     # prints JSON, for diffing between reviews
//
// Links go out three at a time, no faster than one request per host every 1.5 seconds,
// and a 429 is retried with a pause. A 202, 403, or 429 that still comes back is reported
// as BLOCKED: some sites refuse scripts, and that is not proof the page is gone. Open those
// links in a browser and record the result in docs/ACCURACY-REVIEW.md. The exit code is 1
// only for links that are missing (404, 410), broken (5xx), or unreachable.
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

const root = new URL('../src/', import.meta.url).pathname;
const asJson = process.argv.includes('--json');

function sourceFiles(dir) {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) return sourceFiles(path);
    return /\.(ts|tsx)$/.test(name) && !/\.test\.tsx?$/.test(name) ? [path] : [];
  });
}

const urls = new Set();
for (const file of sourceFiles(root)) {
  for (const match of readFileSync(file, 'utf8').matchAll(/https?:\/\/[^\s"'`<>)\\}]+/g)) {
    const url = match[0].replace(/[.,;]+$/, '');
    // Placeholder hosts used as examples inside demos are not real links.
    if (!/\.test(\/|$)|example\.(com|org|net)/.test(url)) urls.add(url);
  }
}

const HOST_GAP_MS = 1500;
const nextSlot = new Map();
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/** Waits for this host's next free slot, so no host gets more than one request per gap. */
async function politely(url) {
  const host = new URL(url).host;
  const slot = Math.max(Date.now(), nextSlot.get(host) ?? 0);
  nextSlot.set(host, slot + HOST_GAP_MS);
  await sleep(slot - Date.now());
}

async function attempt(url) {
  await politely(url);
  return fetch(url, {
    redirect: 'follow',
    signal: AbortSignal.timeout(30_000),
    headers: {
      'user-agent': 'Mozilla/5.0 (compatible; CryptoClassroomLinkCheck/1.0)',
      accept: 'text/html,application/pdf,*/*',
    },
  });
}

async function check(url) {
  const started = Date.now();
  try {
    let response = await attempt(url);
    for (let retry = 1; response.status === 429 && retry <= 3; retry += 1) {
      await response.body?.cancel();
      await sleep(retry * 5000);
      response = await attempt(url);
    }
    let title = '';
    const type = response.headers.get('content-type') ?? '';
    if (type.includes('html')) {
      const text = await response.text();
      title = (text.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1] ?? '')
        .replace(/\s+/g, ' ')
        .trim();
    } else {
      await response.body?.cancel();
    }
    const blocked = [202, 403, 429].includes(response.status);
    return {
      url,
      status: response.status,
      blocked,
      finalUrl: response.url,
      type,
      title,
      ms: Date.now() - started,
    };
  } catch (error) {
    return { url, status: 0, blocked: false, error: String(error), ms: Date.now() - started };
  }
}

const queue = [...urls].sort();
const results = [];
await Promise.all(
  Array.from({ length: 3 }, async () => {
    for (let url = queue.shift(); url; url = queue.shift()) results.push(await check(url));
  }),
);
results.sort((a, b) => a.url.localeCompare(b.url));

if (asJson) {
  console.log(JSON.stringify(results, null, 2));
} else {
  for (const r of results) {
    const moved = r.finalUrl && r.finalUrl !== r.url ? `  -> ${r.finalUrl}` : '';
    console.log(`${r.blocked ? 'BLOCKED ' : ''}${r.status || 'ERR'}  ${r.url}${moved}`);
    if (r.title) console.log(`     title: ${r.title}`);
    if (r.error) console.log(`     error: ${r.error}`);
  }
}
const blocked = results.filter((r) => r.blocked);
const bad = results.filter((r) => !r.blocked && (r.status < 200 || r.status >= 400));
console.error(
  `\n${results.length} links checked, ${bad.length} not OK, ${blocked.length} blocked (check by hand).`,
);
process.exit(bad.length > 0 ? 1 : 0);
