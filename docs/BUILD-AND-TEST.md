# Build and test

This is a static site. There is no backend, and the demos run entirely in the browser.

Until Task 1 lands, this repository holds only the plan and these docs. The commands below are the ones Task 1 must implement and this file must then match exactly if a command name changes.

## Prerequisites
- Node.js 22 or later (the current Node LTS is fine)
- npm (comes with Node)

## Local preview
```bash
npm install
npm run dev
```
Vite prints a local URL (usually `http://localhost:5173/Crypto-Classroom/`). The `/Crypto-Classroom/` prefix is required because the production site is a GitHub Pages project site.

To preview the production build:
```bash
npm run build
npm run preview
```

## Tests
```bash
npm test          # unit tests (Vitest), including demo logic
npm run lint      # lint and formatting check
npx playwright test   # or `npm run test:e2e` if Task 1 defines that script
```

Unit tests cover the demo helpers (encrypt and decrypt round trips, signature verify and tamper, tiny-RSA factoring, and any pure estimate-table helpers). They must not call the network.

Playwright smokes each route and each demo's happy path. Run them in light and dark mode and at a mobile viewport as the suite expands (Tasks 2–11).

## Continuous integration
GitHub Actions runs lint, unit tests, and Playwright on every pull request and on pushes to `main`. Task 1 adds that workflow. Task 11 adds a separate deploy-to-Pages workflow from `main`; Pages itself stays disabled until the accuracy review is done and the site owner enables it.

## GitHub Pages (not enabled yet)
The planned public URL is `https://iand-bot.github.io/Crypto-Classroom/`. Do not enable Pages while building Tasks 1–11. After Task 11, enabling Pages on `main` (GitHub Actions as the source) is the go-live step.

## Accuracy review
Before go-live, every technical claim is checked against its cited primary source, estimates are labeled as estimates, and demos still show the learning-only disclaimer. See Task 11 in `docs/PLAN.md`.

## What not to do
- Do not add analytics, cookies, or third-party scripts that phone home.
- Do not use the demos to protect real secrets.
- Do not put personal information or secrets in the repository.
