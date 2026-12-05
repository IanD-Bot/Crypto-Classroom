# Crypto Classroom

A free educational website about encryption, certificates, TLS, and post-quantum cryptography. It is written so a non-technical reader can follow the main text, with expandable "Go deeper" sections for technical detail. Six in-browser demos use the Web Crypto API (and one clearly labeled toy RSA implementation for tiny keys). There is no server, no tracking, and no cookies.

The planned public URL is [https://iand-bot.github.io/Crypto-Classroom/](https://iand-bot.github.io/Crypto-Classroom/). The site is not live yet.

## Status

The site scaffold is in place: the layout, light and dark themes, the shared components (Go deeper, Citation, and Demo disclaimer), and every page in the site map: the topic pages, good practices with a glossary, the demo index, and the about page with a combined source list. The site is still under review for accuracy before it is published; the build plan is in [`docs/PLAN.md`](docs/PLAN.md). To report a mistake, [open an issue](https://github.com/IanD-Bot/Crypto-Classroom/issues).

## Quick start

You need Node.js 22 or later.

```bash
npm install
npm run dev      # http://localhost:5173/Crypto-Classroom/
npm test         # unit tests
npm run build    # production build into dist/
```

See [Build and test](docs/BUILD-AND-TEST.md) for the full command list, the Playwright tests, and CI.

## Docs

- [Build plan](docs/PLAN.md) — objective, scope, site map, and the task-by-task work for Code Writer and Code Tester
- [Build and test](docs/BUILD-AND-TEST.md) — how to run, preview, and test locally

## License

[MIT](LICENSE), for the code and the site content.
