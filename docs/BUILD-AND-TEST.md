# Build and test

This is a static site built with Vite, TypeScript, and React. There is no backend, and the demos run entirely in the browser.

## Prerequisites

- Node.js 22 or later (the current Node LTS is fine)
- npm (comes with Node)

Nothing else is needed to build or run the unit tests. Playwright downloads its own test browser (see "End-to-end tests").

## Local preview

```bash
npm install
npm run dev
```

Vite prints a local URL (usually `http://localhost:5173/Crypto-Classroom/`). The `/Crypto-Classroom/` prefix is required because the production site is a GitHub Pages project site.

To build and preview the production site:

```bash
npm run build
npm run preview
```

`npm run build` type-checks, builds into `dist/`, and runs `scripts/copy-404.mjs dist --routes`, which writes two things for GitHub Pages: `404.html` (the app shell with a "Page not found" title and a `noindex` request, served for any unknown path) and one `index.html` per page in the site map (for example `dist/tls/index.html`), each with that page's own title, meta description, and `og:url`. GitHub Pages serves those with a 200 status, so deep links and link previews get the right title and description without running scripts. The build then runs `scripts/check-dist.mjs`, which fails if a file, a route page, or a social preview image is missing, if a route page has the wrong title, description, or address, if a script or stylesheet comes from another site, or if the output contains cookie or analytics code. The e2e build (`npm run build:e2e`) writes only `404.html`. Because GitHub Pages serves each page from a directory, a reader can land on `/tls/`; the app replaces that with `/tls` (keeping any query and hash) so the nav marks the right page.

## Commands

| Command               | What it does                                                                |
| --------------------- | --------------------------------------------------------------------------- |
| `npm run dev`         | Vite dev server with hot reload.                                            |
| `npm run build`       | Type-check, production build into `dist/`, 404 fallback, and output checks. |
| `npm run preview`     | Serve `dist/` locally.                                                      |
| `npm run typecheck`   | TypeScript only.                                                            |
| `npm run lint`        | ESLint, then a Prettier formatting check.                                   |
| `npm run format`      | Rewrite files with Prettier.                                                |
| `npm test`            | Unit tests (Vitest).                                                        |
| `npm run test:e2e`    | Playwright end-to-end tests.                                                |
| `npm run check-links` | Fetch every external link the site ships (needs the network; not in CI).    |

## Unit tests

```bash
npm test
```

Vitest runs the tests in `src/**/*.test.{ts,tsx}` (components and routes) and `tests/*.test.ts`. They include:

- shared component tests (Go deeper, Citation, Demo disclaimer);
- a route test that checks every path in the site map exists;
- a theme test that reads `src/styles/theme.css` and checks every color pair against WCAG AA (4.5:1 for text, 3:1 for borders, focus rings, and scrollbars) in light and dark mode;
- a privacy test that fails on analytics, cookie, storage, or third-party script code.

Task 3 adds unit tests for the AES-GCM password demo (round trip, wrong password, and packing of the salt, iteration count, nonce, and ciphertext). Task 4 adds unit tests for the RSA-OAEP demo (round trip, a wrong private key, and an attempt to decrypt with the public key) and the ECDSA P-256 demo (sign and verify, a tampered message or signature, and a wrong public key). Task 5 adds unit tests for the tiny-RSA teaching factorizer (a known modulus factors correctly, and a generated teaching-size modulus factors back to its primes) and for the estimate table data (labels and citations on every cell). Unit tests must not call the network.

## End-to-end tests

```bash
npx playwright install chromium   # once, to download the test browser
npm run test:e2e
```

Playwright builds the site in `e2e` mode into `dist-e2e/`, serves it on `http://localhost:4173/Crypto-Classroom/`, and runs `e2e/*.spec.ts` in four projects: desktop and phone (Pixel 7), each in light and dark mode. The suite:

- loads every page in the site map and checks the layout, theme, no horizontal scrolling, no console errors, no cookies, and that only the site itself is contacted;
- runs axe-core (WCAG 2.0, 2.1, and 2.2 A and AA rules, which include color contrast) on the home page, a page with the "Go deeper" disclosure, and the style gallery;
- checks the phone menu, the skip link, keyboard use of "Go deeper," and the `404.html` fallback.

The `e2e` build also contains a `/_gallery` page that shows every shared component and form control so tests can check them. It is included only in development and in the `e2e` build. The production build (`npm run build`) does not contain it, and `scripts/check-dist.mjs` enforces that.

Three specs cover the page width, the sidebar sections, and the diagrams:

- `e2e/subnav.spec.ts`: the "On this page" list under the current nav entry on every page (entries match the page's h2 headings and link to stable ids), focus moving to the heading, the address and the marked entry, the phone menu closing, keyboard use, the skip link, a heading inside a closed "Go deeper," scrollspy, and axe with an entry marked.
- `e2e/diagrams.spec.ts`: for every flow diagram at 360, 1024, 1280, 1440, and 1920 px wide, measures the real layout. Each arrow sits between its source and target box, in order; 1280 and wider is a row that does not wrap and 360 is a column with downward arrows; nothing overflows.
- `e2e/layout-width.spec.ts`: on every page at 360, 1024, 1440, and 1920 px wide, the page does not scroll sideways, no word in a table cell, glossary entry, diagram box, handshake message, heading, or sidebar entry is broken across lines, and the content column uses the width it is given (reading text stops at 48rem; tables and diagrams go up to 80rem).

Task 2 adds `e2e/task-2.spec.ts`, which smokes the home page and `/how-encryption-works` in all four projects: it checks the illustrations, keyboard use of "Go deeper," citation links, axe, and that body text, the illustration, and the open disclosure meet WCAG AA contrast.

Task 3 adds `e2e/task-3.spec.ts`, which smokes `/types-and-uses` in all four projects and completes an AES-GCM password encrypt and decrypt round trip plus a wrong-password failure.

Task 4 adds `e2e/task-4.spec.ts`, which smokes `/public-and-private-keys` in all four projects, completes an RSA-OAEP generate-encrypt-decrypt path (including a failed decrypt with the public key), and completes an ECDSA sign-verify path plus a failed check after one character of the message is changed.

Task 5 adds `e2e/task-5.spec.ts`, which smokes `/rsa-key-sizes` in all four projects, factors the known teaching modulus, and checks that the estimate table shows visible “estimate” labels and citations and that NIST’s disallowance of 1024-bit RSA is stated.

Task 6 adds `e2e/task-6.spec.ts`, which smokes `/certificates` in all four projects, checks that the chain-of-trust diagram is visible, and checks citations for roots, revocation, and Certificate Transparency. There is no demo on this page.

Task 7 adds `e2e/task-7.spec.ts`, which smokes `/tls` in all four projects, steps through the TLS 1.2 and TLS 1.3 handshake walk-through, and checks that RSA key exchange removal, forward secrecy, and citations for RFC 9846 and current hybrid post-quantum references are visible.

Task 8 adds `e2e/task-8.spec.ts`, which smokes `/post-quantum` in all four projects, uses the secrecy-period controls on the harvest-now timeline, and checks that uncertainty is visible, citations are present, and the page does not present a single year for a cryptanalytically relevant quantum computer as fact.

Task 9 adds `e2e/task-9.spec.ts`, which smokes `/ml-dsa` in all four projects and checks that FIPS 203, 204, and 205 are covered and cited to the current documents, that the trustworthiness argument and a carefully worded Dual_EC_DRBG contrast are present, and that theme, contrast, and mobile checks pass. There is no demo on this page.

Task 10 adds `e2e/task-10.spec.ts`, which smokes `/practices`, `/demos`, and `/about` in all four projects. It checks that the practices and the glossary are present, that every one of the six demos is reachable from `/demos` and lands on its own heading, that `/about` states how to report a mistake and lists the combined sources, and that theme, contrast, and mobile checks pass. Unit tests check that the glossary covers the terms used on the earlier pages, that every glossary link points to a real page, and that the combined source list contains every source the site exports. Task 10 also folds in follow-up fixes to the TLS demo (focus is kept on the stepper buttons), the tiny-RSA factorizer, the secrecy timeline (a live region and a bar drawn to scale), and several citations.

Task 11 adds `e2e/smoke.spec.ts`, the one smoke pass over the whole site. In all four projects it visits every route (heading, document title, meta description, no axe violations, no console errors, only the site contacted, no cookies), the not-found page, a trailing-slash URL, and the keyboard focus ring on the skip link, and then runs the happy path of every demo and checks that each demo shows the learning-only disclaimer and that the buttons keep keyboard focus after they finish. Task 11 also changes the demo buttons that dim while a demo is busy to use `aria-disabled` instead of `disabled`, so a focused button does not lose focus; their handlers ignore activation while busy. Unit tests cover the per-route title and description logic (`tests/prerender.test.ts`, `src/App.test.tsx`) and the focus behavior.

The full suite is `npm run lint`, `npm test`, `npm run build`, and `npm run test:e2e`; these are the same four steps CI runs.

## Continuous integration

`.github/workflows/ci.yml` runs on every pull request and on pushes to `main`:

1. **Lint, unit tests, and build:** `npm ci`, `npm run lint`, `npm test`, `npm run build`.
2. **Playwright:** `npm ci`, `npx playwright install --with-deps chromium`, `npm run test:e2e`. The HTML report is uploaded if the job fails.

`.github/workflows/pages.yml` is the deploy workflow. It runs on pushes to `main` and by hand. It first asks the Pages API whether the site is set up to deploy from GitHub Actions. While Pages is off, the API answers 404 and the run ends green with a notice and deploys nothing. If Pages is on with a different source, it warns and deploys nothing. Any other API error fails the run. Only when the source is GitHub Actions does it lint, test, build, upload `dist/`, and deploy. The workflow never enables Pages and never changes repository settings.

## GitHub Pages

The site is live at `https://iand-bot.github.io/Crypto-Classroom/`. Pages Source is set to GitHub Actions, and the deploy workflow publishes `dist/` on every push to `main`. The steps below are how the owner turned it on, and how to turn it off again.

### Go-live steps (done; owner only)

1. Merge the open Task PRs (#10 and the Task 11 PR) into `main`, so `main` has the final site and the deploy workflow.
2. In the repository, open Settings, then Pages, and set Source to **GitHub Actions**. Nothing else on that page needs to change.
3. Run the **Deploy to GitHub Pages** workflow from the Actions tab (Run workflow on `main`), or push any commit to `main`. The `check` job should now report Pages as enabled, and `build` and `deploy` should run.
4. Open the URL the `deploy` job prints, and confirm the home page, one deep link such as `/Crypto-Classroom/tls/`, an unknown path, and the favicon load.
5. Optional: in GitHub account settings, Emails, turn on "Keep my email addresses private" before merging more pull requests by the web button, so merge commits use the noreply address (see "Personal information" in `docs/ACCURACY-REVIEW.md`).

To take the site down again, set Pages Source to "None" or disable Pages in Settings.

## Accuracy review

The Task 11 accuracy review is written up in [`docs/ACCURACY-REVIEW.md`](ACCURACY-REVIEW.md): what was checked against live sources and when, the findings and how each was resolved, the claims that are estimates, and the items left open for the owner and for Code Tester. Rerun `npm run check-links` before any later go-live, and repeat the claim checks for pages whose sources are living documents (NIST planning notes, OWASP, MDN, browser and CA/B Forum policies).

## What not to do

- Do not add analytics, cookies, or third-party scripts that phone home.
- Do not use the demos to protect real secrets.
- Do not put personal information or secrets in the repository.
