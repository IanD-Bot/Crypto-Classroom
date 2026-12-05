# Build and test

This is a static site. There is no backend, and the demos run entirely in the browser.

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

`npm run build` type-checks, builds into `dist/`, copies `index.html` to `404.html` (the GitHub Pages single-page-app fallback), and then runs `scripts/check-dist.mjs`, which fails the build if the output is missing a file, loads a third-party script, or contains cookie or analytics code.

## Commands

| Command             | What it does                                                                |
| ------------------- | --------------------------------------------------------------------------- |
| `npm run dev`       | Vite dev server with hot reload.                                            |
| `npm run build`     | Type-check, production build into `dist/`, 404 fallback, and output checks. |
| `npm run preview`   | Serve `dist/` locally.                                                      |
| `npm run typecheck` | TypeScript only.                                                            |
| `npm run lint`      | ESLint, then a Prettier formatting check.                                   |
| `npm run format`    | Rewrite files with Prettier.                                                |
| `npm test`          | Unit tests (Vitest).                                                        |
| `npm run test:e2e`  | Playwright end-to-end tests.                                                |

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

Task 2 adds `e2e/task-2.spec.ts`, which smokes the home page and `/how-encryption-works` in all four projects: it checks the illustrations, keyboard use of "Go deeper," citation links, axe, and that body text, the illustration, and the open disclosure meet WCAG AA contrast.

Task 3 adds `e2e/task-3.spec.ts`, which smokes `/types-and-uses` in all four projects and completes an AES-GCM password encrypt and decrypt round trip plus a wrong-password failure.

Task 4 adds `e2e/task-4.spec.ts`, which smokes `/public-and-private-keys` in all four projects, completes an RSA-OAEP generate-encrypt-decrypt path (including a failed decrypt with the public key), and completes an ECDSA sign-verify path plus a failed check after one character of the message is changed.

Task 5 adds `e2e/task-5.spec.ts`, which smokes `/rsa-key-sizes` in all four projects, factors the known teaching modulus, and checks that the estimate table shows visible “estimate” labels and citations and that NIST’s disallowance of 1024-bit RSA is stated.

Task 6 adds `e2e/task-6.spec.ts`, which smokes `/certificates` in all four projects, checks that the chain-of-trust diagram is visible, and checks citations for roots, revocation, and Certificate Transparency. There is no demo on this page.

Task 7 adds `e2e/task-7.spec.ts`, which smokes `/tls` in all four projects, steps through the TLS 1.2 and TLS 1.3 handshake walk-through, and checks that RSA key exchange removal, forward secrecy, and citations for RFC 9846 and current hybrid post-quantum references are visible.

Task 8 adds `e2e/task-8.spec.ts`, which smokes `/post-quantum` in all four projects, uses the secrecy-period controls on the harvest-now timeline, and checks that uncertainty is visible, citations are present, and the page does not present a single year for a cryptanalytically relevant quantum computer as fact.

Task 9 adds `e2e/task-9.spec.ts`, which smokes `/ml-dsa` in all four projects and checks that FIPS 203, 204, and 205 are covered and cited to the current documents, that the trustworthiness argument and a carefully worded Dual_EC_DRBG contrast are present, and that theme, contrast, and mobile checks pass. There is no demo on this page.

Task 10 adds `e2e/task-10.spec.ts`, which smokes `/practices`, `/demos`, and `/about` in all four projects. It checks that the practices and the glossary are present, that every one of the six demos is reachable from `/demos` and lands on its own heading, that `/about` states how to report a mistake and lists the combined sources, and that theme, contrast, and mobile checks pass. Unit tests check that the glossary covers the terms used on the earlier pages, that every glossary link points to a real page, and that the combined source list contains every source the site exports. Task 10 also folds in follow-up fixes to the TLS demo (focus is kept on the stepper buttons), the tiny-RSA factorizer, the secrecy timeline (a live region and a bar drawn to scale), and several citations.

Each later task adds its page and demo smoke tests to the suite. Run them in light and dark mode and at a mobile viewport (the four projects already do this).

## Continuous integration

`.github/workflows/ci.yml` runs on every pull request and on pushes to `main`:

1. **Lint, unit tests, and build:** `npm ci`, `npm run lint`, `npm test`, `npm run build`.
2. **Playwright:** `npm ci`, `npx playwright install --with-deps chromium`, `npm run test:e2e`. The HTML report is uploaded if the job fails.

Task 11 adds a separate deploy-to-Pages workflow from `main`. Pages itself stays disabled until the accuracy review is done and the site owner enables it.

## GitHub Pages (not enabled yet)

The planned public URL is `https://iand-bot.github.io/Crypto-Classroom/`. Do not enable Pages while building Tasks 1–11. After Task 11, enabling Pages on `main` (GitHub Actions as the source) is the go-live step.

## Accuracy review

Before go-live, every technical claim is checked against its cited primary source, estimates are labeled as estimates, and demos still show the learning-only disclaimer. See Task 11 in `docs/PLAN.md`.

## What not to do

- Do not add analytics, cookies, or third-party scripts that phone home.
- Do not use the demos to protect real secrets.
- Do not put personal information or secrets in the repository.
