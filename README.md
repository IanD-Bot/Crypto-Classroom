# Crypto Classroom

A free educational website about encryption, certificates, TLS, and post-quantum cryptography. It is written so a non-technical reader can follow the main text, with expandable "Go deeper" sections for technical detail. Six in-browser demos use the Web Crypto API (and one clearly labeled toy RSA implementation for tiny keys). There is no server, no tracking, and no cookies.

The planned public URL is [https://iand-bot.github.io/Crypto-Classroom/](https://iand-bot.github.io/Crypto-Classroom/). The site is not live yet: the deploy workflow is ready and GitHub Pages is switched off until the owner goes live (see [Build and test](docs/BUILD-AND-TEST.md)).

## Status

The site scaffold is in place: the layout, light and dark themes, the shared components (Go deeper, Citation, and Demo disclaimer), and every page in the site map: the topic pages, good practices with a glossary, the demo index, and the about page with a combined source list. The accuracy review is written up in [`docs/ACCURACY-REVIEW.md`](docs/ACCURACY-REVIEW.md); the build plan is in [`docs/PLAN.md`](docs/PLAN.md). To report a mistake, [open an issue](https://github.com/IanD-Bot/Crypto-Classroom/issues).

## Run it locally

You need Node.js 22 or later. In the repository folder:

```bash
npm install
npm run dev
```

The dev server prints a local URL, usually `http://localhost:5173/Crypto-Classroom/`. Open that address, including the `/Crypto-Classroom/` path.

To build the production site and preview it:

```bash
npm run build
npm run preview
```

The preview server is usually `http://localhost:4173/Crypto-Classroom/`.

Opening `index.html` directly (a `file://` address) shows a blank page. The site is built for the `/Crypto-Classroom/` base path and loads JavaScript modules that browsers block over `file://`. Use the commands above instead.

See [Build and test](docs/BUILD-AND-TEST.md) for the full command list, the Playwright tests, and CI.

## Docs

- [Build plan](docs/PLAN.md) — objective, scope, site map, and the task-by-task work for Code Writer and Code Tester
- [Build and test](docs/BUILD-AND-TEST.md) — how to run, preview, and test locally, and the go-live steps
- [Accuracy review](docs/ACCURACY-REVIEW.md) — what was checked against primary sources, what was found, and what is left open

## License

[MIT](LICENSE), for the code and the site content.
