// One entry per path in the site map (docs/PLAN.md). Order here is the order
// of the topic nav.
export interface SiteRoute {
  /** URL path below the app base, for example "/tls". */
  readonly path: string;
  /** Full page title, used for the heading and the document title. */
  readonly title: string;
  /** Short label for the topic nav. */
  readonly navLabel: string;
  /** One plain-language sentence about the page. */
  readonly summary: string;
}

export const SITE_ROUTES = [
  {
    path: '/',
    title: 'Crypto Classroom',
    navLabel: 'Home',
    summary: 'A plain-language guide to how encryption works, with optional technical detail.',
  },
  {
    path: '/how-encryption-works',
    title: 'How encryption works',
    navLabel: 'How encryption works',
    summary: 'Plaintext, a key, ciphertext, and decryption, and why encoding is not encryption.',
  },
  {
    path: '/types-and-uses',
    title: 'Where it is used, and the types',
    navLabel: 'Uses and types',
    summary: 'Everyday uses of encryption, and symmetric, asymmetric, and hashing compared.',
  },
  {
    path: '/public-and-private-keys',
    title: 'Public and private keys',
    navLabel: 'Public and private keys',
    summary: 'Key pairs, encrypting with a public key, and signing with a private key.',
  },
  {
    path: '/rsa-key-sizes',
    title: 'RSA key sizes',
    navLabel: 'RSA key sizes',
    summary: 'Why a longer RSA key is much harder to break, and what 1024 to 4096 bits mean.',
  },
  {
    path: '/certificates',
    title: 'Certificate authorities',
    navLabel: 'Certificate authorities',
    summary: 'Roots, intermediates, and the chain of trust behind the padlock.',
  },
  {
    path: '/tls',
    title: 'From SSL and TLS 1.0 to TLS 1.3',
    navLabel: 'SSL to TLS 1.3',
    summary: 'What changed in the protocol that secures the web, and why it matters.',
  },
  {
    path: '/post-quantum',
    title: 'Post-quantum cryptography',
    navLabel: 'Post-quantum',
    summary: 'Quantum computers, harvest now and decrypt later, and the move to new algorithms.',
  },
  {
    path: '/ml-dsa',
    title: 'ML-DSA, ML-KEM, and SLH-DSA',
    navLabel: 'ML-DSA, ML-KEM, SLH-DSA',
    summary: 'The new NIST post-quantum standards and why they can be trusted.',
  },
  {
    path: '/practices',
    title: 'Good practices and glossary',
    navLabel: 'Practices and glossary',
    summary: 'Never roll your own crypto, key management, randomness, and a glossary.',
  },
  {
    path: '/demos',
    title: 'Demo index',
    navLabel: 'Demos',
    summary: 'All six in-browser demos, with links to the pages they belong to.',
  },
  {
    path: '/about',
    title: 'About and sources',
    navLabel: 'About and sources',
    summary: 'Why this site exists, how to report a mistake, and the combined source list.',
  },
] as const satisfies readonly SiteRoute[];

/** The site-wide meta description. index.html carries the same text for readers without scripts. */
export const SITE_DESCRIPTION =
  'A free, plain-language guide to encryption, certificates, TLS, and post-quantum cryptography, with in-browser demos.';

/**
 * The meta description for a route. Keep in step with describeRoute() in
 * scripts/pages.mjs, which writes the same text into each page's static HTML.
 */
export function routeDescription(route: SiteRoute): string {
  return route.path === '/'
    ? SITE_DESCRIPTION
    : `${route.summary} Part of Crypto Classroom, a free plain-language guide to encryption.`;
}

/** The route for a pathname below the app base. A trailing slash is ignored. */
export function findRoute(pathname: string): SiteRoute | undefined {
  const path = pathname.length > 1 ? pathname.replace(/\/+$/, '') : pathname;
  return SITE_ROUTES.find((route) => route.path === path);
}

export const HOME_ROUTE = SITE_ROUTES[0];

/** Every route except Home, in nav order. */
export const TOPIC_ROUTES = SITE_ROUTES.slice(1);
