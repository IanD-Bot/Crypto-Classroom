import type { TopicPath } from './glossary';

export interface DemoEntry {
  readonly number: 1 | 2 | 3 | 4 | 5 | 6;
  /** The demo's name, without the "Demo N" prefix. */
  readonly title: string;
  /** One plain sentence about what the visitor does. */
  readonly description: string;
  /** The topic page that holds the demo. */
  readonly path: TopicPath;
  /** The id of the demo's heading on that page, used to link straight to it. */
  readonly headingId: string;
}

export const DEMOS: readonly DemoEntry[] = [
  {
    number: 1,
    title: 'Encrypt and decrypt with a password',
    description:
      'Turn a password into a key, encrypt a short message with AES-GCM, and see a wrong password or a changed value fail clearly.',
    path: '/types-and-uses',
    headingId: 'demo-1-heading',
  },
  {
    number: 2,
    title: 'Encrypt with a public key, decrypt with a private key',
    description:
      'Make an RSA key pair, encrypt a short message with the public key, and see that only the private key can decrypt it.',
    path: '/public-and-private-keys',
    headingId: 'demo-2-heading',
  },
  {
    number: 3,
    title: 'Sign with a private key, verify with a public key',
    description:
      'Make an ECDSA key pair, sign a message, verify it, then change one character and watch the check fail.',
    path: '/public-and-private-keys',
    headingId: 'demo-3-heading',
  },
  {
    number: 4,
    title: 'Factor a tiny teaching modulus',
    description:
      'Break a deliberately tiny RSA modulus in your browser to see why real RSA keys use enormous ones.',
    path: '/rsa-key-sizes',
    headingId: 'demo-4-heading',
  },
  {
    number: 5,
    title: 'How long must this stay secret?',
    description:
      'Choose a secrecy period and see why data recorded today can matter later, without any year picked for a quantum computer.',
    path: '/post-quantum',
    headingId: 'demo-5-heading',
  },
  {
    number: 6,
    title: 'Compare a TLS 1.2 handshake with a TLS 1.3 handshake',
    description: 'Step through the two handshakes side by side and see what TLS 1.3 changed.',
    path: '/tls',
    headingId: 'demo-6-heading',
  },
];
