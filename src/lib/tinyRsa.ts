// EDUCATIONAL ONLY. This is a teaching aid for tiny RSA moduli of a few tens of
// bits. It is not the Web Crypto API, it is not a general-purpose factoring
// library, and it must never be reused to generate or break real RSA keys.

const PRIME_BITS = 20;
const MIN_MODULUS_BITS = 36;
export const MAX_MODULUS_BITS = 42;

/** Two 20-bit primes whose product is a 39-bit teaching modulus. */
export const KNOWN_TEACHING_P = 700001n;
export const KNOWN_TEACHING_Q = 700057n;
export const KNOWN_TEACHING_MODULUS = KNOWN_TEACHING_P * KNOWN_TEACHING_Q;

export class TinyRsaError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'TinyRsaError';
  }
}

export interface TinyFactors {
  readonly p: bigint;
  readonly q: bigint;
}

export interface TinyModulus {
  readonly n: bigint;
  readonly bitLength: number;
}

export function bitLength(value: bigint): number {
  if (value <= 0n) return 0;
  return value.toString(2).length;
}

function isPrime(value: bigint): boolean {
  if (value < 2n) return false;
  if (value === 2n || value === 3n) return true;
  if (value % 2n === 0n || value % 3n === 0n) return false;
  let d = 5n;
  while (d * d <= value) {
    if (value % d === 0n || value % (d + 2n) === 0n) return false;
    d += 6n;
  }
  return true;
}

function randomOddCandidate(bits: number): bigint {
  const bytes = Math.ceil(bits / 8);
  const buffer = new Uint8Array(bytes);
  if (!globalThis.crypto?.getRandomValues) {
    throw new TinyRsaError('This browser does not provide a source of random bits.');
  }
  globalThis.crypto.getRandomValues(buffer);
  let value = 0n;
  for (const byte of buffer) value = (value << 8n) | BigInt(byte);
  const mask = (1n << BigInt(bits)) - 1n;
  value &= mask;
  value |= 1n << BigInt(bits - 1);
  value |= 1n;
  return value;
}

function randomPrime(bits: number): bigint {
  for (let attempt = 0; attempt < 10_000; attempt += 1) {
    const candidate = randomOddCandidate(bits);
    if (isPrime(candidate)) return candidate;
  }
  throw new TinyRsaError('Could not find a tiny prime in a reasonable number of tries.');
}

/** Generate a teaching-size RSA modulus n = p × q, with p and q distinct primes. */
export function generateTinyModulus(): TinyModulus & TinyFactors {
  let p = randomPrime(PRIME_BITS);
  let q = randomPrime(PRIME_BITS);
  while (q === p) q = randomPrime(PRIME_BITS);
  if (p > q) [p, q] = [q, p];
  const n = p * q;
  const length = bitLength(n);
  if (length < MIN_MODULUS_BITS || length > MAX_MODULUS_BITS) {
    throw new TinyRsaError('The generated modulus was not in the expected teaching size range.');
  }
  return { n, p, q, bitLength: length };
}

/**
 * Factor a tiny composite n that is a product of two primes, by trial division.
 * This is feasible only because teaching moduli here are a few tens of bits.
 */
export function factorTinyModulus(n: bigint): TinyFactors {
  if (typeof n !== 'bigint') throw new TinyRsaError('The modulus must be a BigInt.');
  if (n < 2n) throw new TinyRsaError('The value is too small to be an RSA modulus.');
  if (bitLength(n) > MAX_MODULUS_BITS) {
    throw new TinyRsaError(
      `This teaching factorizer only handles tiny moduli of at most ${MAX_MODULUS_BITS} bits.`,
    );
  }
  if (isPrime(n))
    throw new TinyRsaError('This value is prime, so it has no two-prime factorization.');

  let p: bigint | null = null;
  if (n % 2n === 0n) {
    p = 2n;
  } else {
    let d = 3n;
    while (d * d <= n) {
      if (n % d === 0n) {
        p = d;
        break;
      }
      d += 2n;
    }
  }
  if (p === null) throw new TinyRsaError('No factor was found.');
  const q = n / p;
  if (p * q !== n) throw new TinyRsaError('The division did not recover the original modulus.');
  if (!isPrime(p) || !isPrime(q)) {
    throw new TinyRsaError('This teaching factorizer only handles a product of two primes.');
  }
  if (p === q) {
    throw new TinyRsaError(
      'This value is the square of a prime. A real RSA modulus uses two different primes.',
    );
  }
  return p < q ? { p, q } : { p: q, q: p };
}

export function formatDecimal(value: bigint): string {
  return value.toString(10);
}
