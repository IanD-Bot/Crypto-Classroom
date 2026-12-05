# Crypto Classroom: Build Plan

## Objective
Build a free public educational website that explains encryption in plain language first, with expandable "Go deeper" sections for technical readers. Visitors can try six in-browser demos that use real Web Crypto (or a clearly labeled toy algorithm for tiny RSA keys). The site is hosted on GitHub Pages, with no server, no accounts, no tracking, and no cookies.

## Decisions
- **Repo:** https://github.com/IanD-Bot/Crypto-Classroom (public, required for free GitHub Pages).
- **Live URL (once Pages is enabled, not in this first commit):** https://iand-bot.github.io/Crypto-Classroom/
- **Stack:** Vite, TypeScript, and React. npm for packages. React Router with a GitHub Pages SPA fallback (`404.html` copies `index.html`) and Vite `base` set to `/Crypto-Classroom/`.
- **Demos:** client-side only. Use the Web Crypto API for AES-GCM, RSA-OAEP, and signatures. The tiny-RSA factoring demo needs a small educational implementation, because Web Crypto will not generate keys short enough to factor live in a browser. Label that implementation as a teaching aid, never as something to reuse for real secrets.
- **Signature demo default:** ECDSA with P-256 via Web Crypto. Mention RSA-PSS in the "Go deeper" section on that page.
- **Theme:** follow `prefers-color-scheme` (light and dark). Both modes must meet WCAG AA contrast, including drop-downs, menus, form controls, and scrollbars. A manual theme toggle may be added if it is a small extra; system preference is the default.
- **Language:** US English spelling.
- **Citations:** every topic page cites primary sources (NIST FIPS and Special Publications, RFCs, and similar). Verify titles, numbers, and dates against the live documents at build time; do not copy dates from this plan unchecked. Today's date during planning was 4 December 2026, so check for guidance published after the 2024 FIPS 203, 204, and 205 standards.
- **License (add in Task 1):** MIT for code and site content.
- **Builders:** Code Writer builds one pull request per task below. Code Tester verifies each pull request against that task's "Done when" checks. Merge only after Tester passes, or after Writer fixes Tester's findings.
- **Go live:** Pages stays off until the accuracy review in Task 11 is done and the site owner says to enable it.

## In scope
- All nine topic areas listed in the site map, each with a plain-language opening, visuals, and a "Go deeper" section.
- All six demos, in context on the pages they illustrate, plus a short `/demos` index that links to them.
- A shared layout: header, footer, topic navigation, citation component, demo disclaimer, and accessible "Go deeper" disclosures.
- Unit tests for demo logic and Playwright smoke tests for every page and demo.
- GitHub Actions: lint and tests on pull requests and on `main`; a Pages deploy workflow from `main` (added in Task 11, enabled only after the accuracy review).
- `docs/BUILD-AND-TEST.md` describing how to build and preview locally (kept up to date as commands land).

## Out of scope
- Any backend, accounts, comments, or server-side cryptography.
- Analytics, tracking pixels, cookies, or third-party fonts or scripts that phone home.
- Protecting real secrets, or any wording that implies the demos are safe for production use.
- Teaching people to roll their own crypto for real systems (the practices page says the opposite).
- Custom domains, a CMS, or a blog.
- Translating the site out of US English.
- Interactive "break TLS" or "impersonate a CA" labs, malware, or exploit walkthroughs.
- Enabling GitHub Pages before Task 11 and the accuracy review are complete.

## Site map
Demos sit on the topic page they illustrate. The `/demos` index is a table of contents, not a second copy of the teaching text.

| Path | Page | Main topics and demos |
|---|---|---|
| `/` | Home | What the site is, who it is for, how to use "Go deeper", and links into the topic sequence. A short plain-language illustration of "locking a message so only the intended reader can open it." |
| `/how-encryption-works` | How encryption works | Topic 1. A simple illustrated walkthrough of plaintext, a key, ciphertext, and decryption. Contrast with encoding and obfuscation (those are not encryption). |
| `/types-and-uses` | Where it is used, and the types | Topic 2. Everyday uses (HTTPS, messaging, disks, email, IDs). Symmetric vs asymmetric vs hashing (hashing is not encryption). Authenticated encryption. Demo 1: AES-GCM password encrypt and decrypt (PBKDF2). |
| `/public-and-private-keys` | Public and private keys | Topic 3. Key pairs, encrypt with the public key, decrypt with the private key, and signatures (the other direction). Demo 2: RSA-OAEP generate, encrypt, decrypt. Demo 3: ECDSA sign and catch tampering. |
| `/rsa-key-sizes` | RSA key sizes | Topic 4. 1024, 2048, 3072, and 4096: work factor, NIST guidance, and why 1024 is deprecated. Demo 4: factor tiny RSA keys live, then show clearly labeled time estimates for 1024–4096 with cited sources. |
| `/certificates` | Certificate authorities | Topic 8. Roots and intermediates, the chain of trust, why roots stay offline, root stores, revocation, Certificate Transparency, and shorter certificate lifetimes. |
| `/tls` | From SSL and TLS 1.0 to TLS 1.3 | Topic 6. What was removed or changed: no RSA key exchange, forward secrecy, 1-RTT, weak ciphers gone, more of the handshake encrypted, and hybrid post-quantum key exchange such as X25519MLKEM768. Demo 6: step-through of a TLS 1.2 handshake vs a TLS 1.3 handshake. |
| `/post-quantum` | Post-quantum cryptography | Topic 5. Shor's algorithm, harvest now and decrypt later, timelines with honest uncertainty, and the impact on people and on the wider world. Demo 5: interactive harvest-now-decrypt-later timeline. |
| `/ml-dsa` | ML-DSA, ML-KEM, and SLH-DSA | Topic 7. Where ML-DSA came from (CRYSTALS-Dilithium, the NIST PQC competition, FIPS 204), why it matters, and why it is trustworthy (a public multi-year global competition, open analysis, published parameters, no hidden constants). Contrast with the Dual_EC_DRBG history. Also cover ML-KEM (FIPS 203) and SLH-DSA (FIPS 205). |
| `/practices` | Good practices and glossary | Topic 9. Never roll your own crypto; key management; randomness; end-to-end vs in transit vs at rest; a glossary of terms used on the site. |
| `/demos` | Demo index | Short descriptions and links to the six demos on their topic pages. Each entry repeats that the demos are for learning, not for protecting real secrets. |
| `/about` | About and sources | Purpose, how to report a mistake, and a combined source list. No personal contact details and no personal information about private individuals. |

## Build tasks

### Task 1: Site scaffold and shared chrome
Create the Vite, TypeScript, and React app with React Router, ESLint, a formatter (Prettier), Vitest, and Playwright. Set `base` to `/Crypto-Classroom/`. Add the MIT license, a basic accessible layout (header, main, footer, topic nav that works on a phone), system light and dark themes with WCAG AA contrast including form controls and scrollbars, and three shared components:

- **Go deeper:** an accessible disclosure (native `<details>`/`<summary>` is fine) for the technical section on each page.
- **Citation:** a consistent way to cite and link a source (title, body, year or document number, and URL).
- **Demo disclaimer:** visible on every demo: the demo is for learning, runs in the browser, and must not be used to protect real secrets.

Add GitHub Actions that run lint, unit tests, and Playwright on pull requests and on `main`. Do not add a Pages deploy workflow yet and do not enable Pages. Update `README.md` and `docs/BUILD-AND-TEST.md` with the real commands. Include a placeholder route for each path in the site map so the nav works, even if the page body is a short stub until its task lands.

**Done when:** `npm install && npm run dev` serves the site locally, `npm test` and `npm run build` pass, Playwright can load the home page in light and dark mode and at a mobile viewport, CI is green on the pull request, contrast of the shared chrome meets WCAG AA in both themes, and there is no analytics, cookie banner, or third-party tracking script.

### Task 2: Home and how encryption works
Write the home page and `/how-encryption-works`. Open with a plain-language illustration (diagram or short stepped animation is fine; prefer inline SVG so it follows the theme) of plaintext, key, ciphertext, and decryption. Explain what a key is, why the algorithm can be public, and how encoding or scrambling text is not encryption. The "Go deeper" section may introduce bits, key space, and the difference between hiding a message and authenticating one. Cite sources.

**Done when:** both pages render in the layout, "Go deeper" expands and collapses with keyboard and a screen-reader-friendly control, citations are present and link out, Playwright smokes both pages in light and dark mode and at a mobile width, and the prose stays readable (no light-on-light or dark-on-dark text, including in disclosures).

### Task 3: Types, everyday uses, and the AES demo
Build `/types-and-uses`. Cover where encryption shows up in ordinary life (websites, phones, disks, messaging, email, VPNs, and ID documents) and the main types: symmetric, asymmetric, and hashing compared with encryption. Mention authenticated encryption (AES-GCM) in the plain-language section, with AEAD detail in "Go deeper."

**Demo 1:** password encrypt and decrypt with PBKDF2 and AES-GCM through the Web Crypto API. The visitor types a message and a password, sees ciphertext, and decrypts with the same password. A wrong password fails clearly. Show that the salt and iteration count are needed to decrypt (store them with the ciphertext in a simple documented layout). Unit-test the round trip, a wrong-password failure, and the packing of salt and ciphertext. Show the demo disclaimer.

**Done when:** unit tests for the demo logic pass, a Playwright test completes an encrypt and decrypt round trip and a wrong-password case, the hashing-vs-encryption distinction is accurate, citations are present, and the page meets the same theme, contrast, and mobile checks as Task 2.

### Task 4: Public and private keys, encrypt, and sign
Build `/public-and-private-keys`. Explain a key pair in plain language, then how the public key encrypts data only the private key can open, and how the private key signs data anyone can verify with the public key. A small diagram should show the two directions. "Go deeper" can cover padding (OAEP, PSS), why you do not encrypt large payloads directly with RSA, and why ECDSA is used for the signature demo.

**Demo 2:** generate an RSA-OAEP key pair in Web Crypto, encrypt a short message with the public key, decrypt with the private key. Show that the public key cannot decrypt.

**Demo 3:** sign a message with ECDSA P-256, verify the signature, then change one character of the message (or the signature) and show that verification fails. "Go deeper" mentions RSA-PSS as the RSA alternative.

Unit-test both happy paths and the failure cases (wrong key, tampered message). Show the demo disclaimer on both demos.

**Done when:** unit tests pass, Playwright covers generate-encrypt-decrypt and sign-verify-tamper, the two directions are not confused in the prose, and theme, contrast, citation, and mobile checks pass.

### Task 5: RSA key sizes and the factoring demo
Build `/rsa-key-sizes`. Explain, in plain language, that a longer RSA key is not "a bit more secure" in a straight line: the work to factor the modulus grows very quickly. Cover 1024, 2048, 3072, and 4096, and cite current NIST guidance. State clearly that 1024-bit RSA is deprecated and must not be used. "Go deeper" may cover modulus size, generic-field vs special-number-field sieve history, and how these sizes compare to symmetric and elliptic-curve security levels, using published estimates only.

**Demo 4:** generate and factor tiny RSA moduli live in the browser (teaching sizes only, such as a few tens of bits, small enough to finish in about a second). Then show extrapolated time estimates for 1024, 2048, 3072, and 4096. Every extrapolated figure must be labeled as an estimate, not a measurement, and must cite its source. Do not invent a precise "years to crack" number with no citation. If published sources disagree or are dated, say so. The toy RSA code must be isolated, commented as educational only, and covered by unit tests (known moduli factor correctly; the estimate table renders its labels and citations).

**Done when:** the tiny-key demo factors a known test modulus, Playwright walks through a live tiny factor and shows the estimate table with visible "estimate" labels and citations, NIST deprecation of 1024 is stated and cited, and theme, contrast, and mobile checks pass.

### Task 6: Certificate authorities, roots, and intermediates
Build `/certificates`. Explain the chain of trust: a site certificate is signed by an intermediate, which is signed by a root that already lives in the device's root store. Cover why roots are kept offline, what a root store is, why revocation exists (and its limits: CRL, OCSP, and what browsers actually do), Certificate Transparency, and why certificate lifetimes have been getting shorter. "Go deeper" can walk a sample chain and name the relevant RFCs and CA/Browser Forum rules, verified at build time. No demo is required on this page. Cite sources. Do not include any real private keys, and do not use anyone's personal certificates or personal information.

**Done when:** Playwright smokes the page in both themes and at a mobile width, the chain-of-trust diagram is readable in light and dark mode, citations cover roots, revocation, and Certificate Transparency, and the prose does not claim revocation is perfect.

### Task 7: TLS history and the handshake walkthrough
Build `/tls`. In plain language, tell the story from SSL and TLS 1.0 through TLS 1.3, focusing on what changed and why it matters to a visitor: RSA key exchange removed, forward secrecy, a 1-RTT handshake, weak ciphers removed, more of the handshake encrypted, and hybrid post-quantum key exchange such as X25519MLKEM768 (confirm the current name and deployment status in browsers and in the IETF drafts or RFCs at build time). "Go deeper" can map this to RFC 8446 and later documents.

**Demo 6:** an interactive step-through comparing a TLS 1.2 handshake with a TLS 1.3 handshake (not a live protocol implementation). The visitor can step forward and back, see which messages travel in each, and see which parts are encrypted. Keep it accurate; if a detail is simplified, say so in the UI or in "Go deeper."

**Done when:** Playwright steps through both handshakes, the RSA-key-exchange removal and forward secrecy are explained accurately, citations include RFC 8446 (and current hybrid-PQ references), and theme, contrast, and mobile checks pass.

### Task 8: Post-quantum cryptography and harvest now, decrypt later
Build `/post-quantum`. Explain Shor's algorithm in plain language (a large quantum computer of a certain kind could break the public-key systems we rely on today; symmetric crypto is affected less, and mostly by needing longer keys). Explain harvest now and decrypt later: an attacker can record ciphertext today and wait. Be honest about timelines: nobody can give a certain year, published estimates disagree, and the risk depends on how long the secret must stay secret. Cover the impact on ordinary people (private messages, health and financial records, state and corporate secrets) and on the world (a long transition, not a single switch). Cite sources and label uncertainty as uncertainty.

**Demo 5:** an interactive timeline where the visitor can set a "how long must this stay secret" period and see why data encrypted today with a quantum-vulnerable key exchange can be at risk later. Do not present a single "Q-day" date as fact.

**Done when:** Playwright uses the timeline controls and checks that uncertainty is visible in the UI, citations are present, the page does not over-claim dates, and theme, contrast, and mobile checks pass.

### Task 9: ML-DSA, ML-KEM, and SLH-DSA
Build `/ml-dsa`. Cover ML-DSA in the plain-language opening: it is a digital signature standard from the NIST post-quantum competition, based on CRYSTALS-Dilithium, published as FIPS 204 (verify the current document at build time). Explain why new signatures matter, and why this process is designed to be trustworthy: a public, multi-year, global competition; open analysis; published parameters; no hidden constants. Contrast that history with Dual_EC_DRBG (a generator with a serious trust failure; do not over-claim a legal finding, just explain why hidden or unexplained constants are a problem). Also explain ML-KEM (FIPS 203, from CRYSTALS-Kyber) as the key-encapsulation companion, and SLH-DSA (FIPS 205, from SPHINCS+) as a conservative hash-based signature alternative. "Go deeper" may outline module-LWE / module-SIS and hash-based signatures at a high level, without presenting a homemade implementation as a standard.

**Done when:** Playwright smokes the page, FIPS 203, 204, and 205 are all covered and cited to the current documents, the trustworthiness argument and the Dual_EC_DRBG contrast are present and carefully worded, and theme, contrast, and mobile checks pass.

### Task 10: Good practices, glossary, about, and demo index
Build `/practices`, `/about`, and `/demos`. Practices must include: never roll your own crypto for real systems; use well-reviewed libraries and high-level APIs; key management and storage matter as much as the algorithm; randomness must come from a cryptographic generator (in the browser, Web Crypto); end-to-end vs in-transit (TLS) vs at-rest encryption, and what each does and does not protect. The glossary defines the terms used on the site in one or two plain sentences each, with links back to the topic pages. `/demos` lists all six demos with links and the learning-only disclaimer. `/about` states the purpose, how to report a mistake (a GitHub issue on this public repo is enough), and a combined source list. No personal contact details and no personal information.

**Done when:** Playwright smokes all three pages, every demo is reachable from `/demos`, the glossary covers the terms used in earlier pages, and theme, contrast, and mobile checks pass.

### Task 11: Polish, full smoke suite, deploy workflow, and accuracy review
Finish anything stubby: page titles, meta description, an unplated favicon and simple social preview image that work in light and dark, a sensible 404 page, focus states, and skipped-link navigation. Add the GitHub Actions workflow that deploys the production build from `main` to GitHub Pages, but leave Pages disabled in repository settings until the accuracy review passes and the site owner says to enable it. Expand Playwright so one smoke pass covers every route and every demo's happy path, in light and dark mode, at desktop and mobile widths.

Then run the **accuracy review** (required before go-live):

1. Every technical claim on every page has a citation, and the citation still matches the live source.
2. No estimate is presented as a measurement.
3. NIST and IETF names, numbers, and dates match the current documents.
4. Demos match their descriptions and still show the learning-only disclaimer.
5. No personal information, no tracking, and no secrets in the repo.
6. Code Tester reports no open high-severity factual or accessibility issues.

**Done when:** CI is green on `main`, the full Playwright suite passes, the accuracy review findings are written up and resolved or explicitly accepted, `docs/BUILD-AND-TEST.md` matches the final commands, and the only remaining go-live step is for the site owner to enable Pages.

## Verification (whole site)
- A non-technical visitor can read the home page and the first two topics and use the AES demo without needing the "Go deeper" sections.
- A technical visitor can open "Go deeper" on each topic and find cited, current terminology.
- All six demos complete their happy path in a current desktop browser, with no network calls except loading the site itself.
- The site is readable and usable in system light mode, system dark mode, and on a phone.
- `npm test`, Playwright, and CI pass from a fresh clone using only `docs/BUILD-AND-TEST.md`.

## Done means
The site is ready to go live on GitHub Pages: every topic and demo in this plan is built and tested, the accuracy review has passed, and the site owner can enable Pages on `main` with no further feature work.

## Notes for Code Writer and Code Tester
- One pull request per task. Do not bundle the next task into the current one.
- Prefer boring, readable code over clever crypto. The only custom arithmetic allowed is the tiny-RSA teaching demo, isolated and labeled.
- Do not put personal information, secrets, or real private keys in the repo, in fixtures, or in screenshots.
- When a source and this plan disagree, follow the current primary source and note the change in the pull request.
- Tester should try both themes, a mobile viewport, keyboard-only navigation, and a wrong-input path on each demo, not only the happy path.
- Do not enable GitHub Pages, change repository visibility, or add collaborators as part of a task.
