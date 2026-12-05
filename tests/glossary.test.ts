import { describe, expect, it } from 'vitest';
import { GLOSSARY, glossaryId } from '../src/lib/glossary';
import { DEMOS } from '../src/lib/demos';
import { SITE_ROUTES } from '../src/routes';

const PATHS: readonly string[] = SITE_ROUTES.map((route) => route.path);

function sentenceCount(text: string): number {
  // A sentence ends after a lowercase letter, digit, or ')' (so "U.S. Agency" is not a break).
  return text.split(/(?<=[a-z0-9)][.!?])\s+(?=[A-Z0-9(])/).length;
}

describe('glossary data', () => {
  it('is alphabetical, with no repeated term or fragment id', () => {
    const terms = GLOSSARY.map((entry) => entry.term);
    const sorted = [...terms].sort((a, b) =>
      a.localeCompare(b, 'en', { sensitivity: 'base', ignorePunctuation: true }),
    );
    expect(terms).toEqual(sorted);
    expect(new Set(terms.map((term) => term.toLowerCase())).size).toBe(terms.length);
    expect(new Set(terms.map(glossaryId)).size).toBe(terms.length);
  });

  it('gives every term one or two plain sentences and a link back to a real topic page', () => {
    for (const entry of GLOSSARY) {
      expect(entry.definition.trim(), entry.term).toBe(entry.definition);
      expect(entry.definition.length, entry.term).toBeGreaterThan(10);
      expect(entry.definition, entry.term).toMatch(/[.!?:]$/);
      expect(sentenceCount(entry.definition), entry.term).toBeLessThanOrEqual(2);
      expect(entry.see.length, entry.term).toBeGreaterThan(0);
      for (const path of entry.see) {
        expect(PATHS, `${entry.term} links to ${path}`).toContain(path);
        expect(path, entry.term).not.toBe('/');
      }
    }
  });

  it('contains no personal information or placeholder text', () => {
    const all = JSON.stringify(GLOSSARY);
    expect(all).not.toMatch(/[\w.+-]+@[\w-]+\.[\w.]+/);
    expect(all).not.toMatch(/TODO|TBD|lorem ipsum/i);
  });
});

/**
 * Terms that the earlier pages use. Each one must be defined in the glossary,
 * either as the term itself or as one of its listed alternative spellings.
 */
const TERMS_USED_ON_EARLIER_PAGES = [
  'plaintext',
  'ciphertext',
  'key',
  'encryption',
  'decryption',
  'Base64',
  'encoding',
  'ASCII',
  'symmetric',
  'asymmetric',
  'hash',
  'SHA-256',
  'HMAC',
  'public key',
  'private key',
  'key pair',
  'AES',
  'AES-GCM',
  'AEAD',
  'nonce',
  'IV',
  'salt',
  'PBKDF2',
  'Argon2id',
  'RSA',
  'OAEP',
  'RSA-OAEP',
  'RSA-PSS',
  'PKCS',
  'ECDSA',
  'EdDSA',
  'DSA',
  'elliptic curve',
  'P-256',
  'ASN.1',
  'DER',
  'IEEE P1363',
  'digital signature',
  'Diffie–Hellman',
  'DHE',
  'ECDHE',
  'key exchange',
  'forward secrecy',
  'ephemeral',
  'premaster',
  'replay',
  'TLS',
  'SSL',
  'HTTPS',
  'handshake',
  'ClientHello',
  'ServerHello',
  'cipher suite',
  'round trip',
  '0-RTT',
  'key share',
  'certificate',
  'X.509',
  'CA',
  'CAs',
  'root store',
  'intermediate',
  'leaf',
  'chain of trust',
  'OCSP',
  'soft-fail',
  'CRL',
  'CRLs',
  'CRLite',
  'CRLSets',
  'revocation',
  'Certificate Transparency',
  'SCT',
  'domain-validated',
  'Baseline Requirements',
  'CA/Browser Forum',
  'security strength',
  'bits of security',
  'modulus',
  'GNFS',
  'SNFS',
  'RSA-768',
  'NIST',
  'NIST IR',
  'FIPS',
  'SP',
  'RFC',
  'IETF',
  'IEEE',
  'IACR',
  'OWASP',
  'OMB',
  'CISA',
  'NSA',
  'S/MIME',
  'VPN',
  'MiB',
  'quantum computer',
  'CRQC',
  'Shor',
  'harvest now, decrypt later',
  'post-quantum cryptography',
  'PQC',
  'Mosca',
  'hybrid',
  'X25519',
  'X25519MLKEM768',
  'KEM',
  'ML-KEM',
  'ML-DSA',
  'SLH-DSA',
  'FALCON',
  'HQC',
  'CRYSTALS-Dilithium',
  'CRYSTALS-KYBER',
  'SPHINCS+',
  'lattice',
  'LWE',
  'MLWE',
  'SIS',
  'MSIS',
  'SelfTargetMSIS',
  'stateful',
  'SP 800-208',
  'Dual_EC_DRBG',
  'BSAFE',
  'USENIX',
  'random bit generator',
  'Web Crypto',
  'end-to-end',
  'in transit',
  'at rest',
  'API',
];

describe('glossary coverage of terms used on earlier pages', () => {
  const known = new Set(
    GLOSSARY.flatMap((entry) => [entry.term, ...(entry.aka ?? [])]).map((name) =>
      name.toLowerCase(),
    ),
  );

  it('defines every term in the used-terms list', () => {
    const missing = TERMS_USED_ON_EARLIER_PAGES.filter((term) => !known.has(term.toLowerCase()));
    expect(missing).toEqual([]);
  });

  it('keeps every used term in the demo index consistent with the routes', () => {
    expect(DEMOS.map((demo) => demo.number)).toEqual([1, 2, 3, 4, 5, 6]);
    for (const demo of DEMOS) {
      expect(PATHS).toContain(demo.path);
      expect(demo.headingId).toBe(`demo-${demo.number}-heading`);
    }
  });
});
