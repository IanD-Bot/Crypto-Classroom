import { webcrypto } from 'node:crypto';
import { beforeAll, describe, expect, it } from 'vitest';
import {
  KNOWN_TEACHING_MODULUS,
  KNOWN_TEACHING_P,
  KNOWN_TEACHING_Q,
  bitLength,
  MAX_MODULUS_BITS,
  TinyRsaError,
  factorTinyModulus,
  generateTinyModulus,
} from '../src/lib/tinyRsa';
import { RSA_SIZE_ROWS, assertEstimateTableIntegrity } from '../src/lib/rsaSizeEstimates';

beforeAll(() => {
  if (!globalThis.crypto?.subtle) {
    Object.defineProperty(globalThis, 'crypto', { value: webcrypto, configurable: true });
  }
});

describe('tiny RSA teaching factorizer', () => {
  it('factors the known teaching modulus into the documented primes', () => {
    expect(KNOWN_TEACHING_P * KNOWN_TEACHING_Q).toBe(KNOWN_TEACHING_MODULUS);
    expect(bitLength(KNOWN_TEACHING_MODULUS)).toBe(39);
    const factors = factorTinyModulus(KNOWN_TEACHING_MODULUS);
    expect(factors.p).toBe(KNOWN_TEACHING_P);
    expect(factors.q).toBe(KNOWN_TEACHING_Q);
  });

  it('factors a generated teaching-size modulus back into two primes that multiply to n', () => {
    const generated = generateTinyModulus();
    expect(generated.bitLength).toBeGreaterThanOrEqual(36);
    expect(generated.bitLength).toBeLessThanOrEqual(42);
    expect(generated.p * generated.q).toBe(generated.n);
    const factors = factorTinyModulus(generated.n);
    expect(factors.p).toBe(generated.p);
    expect(factors.q).toBe(generated.q);
  });

  it('refuses a modulus larger than the teaching bit cap', () => {
    const tooLarge = 2n ** BigInt(MAX_MODULUS_BITS);
    expect(bitLength(tooLarge)).toBeGreaterThan(MAX_MODULUS_BITS);
    expect(() => factorTinyModulus(tooLarge)).toThrow(TinyRsaError);
    expect(() => factorTinyModulus(tooLarge)).toThrow(/at most 42 bits/i);
    expect(() => factorTinyModulus(KNOWN_TEACHING_MODULUS)).not.toThrow();
  });

  it('rejects the square of a prime, because a real modulus uses two different primes', () => {
    for (const square of [4n, 9n, 25n, 49n, 65537n * 65537n]) {
      expect(() => factorTinyModulus(square)).toThrow(TinyRsaError);
      expect(() => factorTinyModulus(square)).toThrow(/square of a prime/i);
    }
    expect(factorTinyModulus(15n)).toEqual({ p: 3n, q: 5n });
  });

  it('throws TinyRsaError, not TypeError, when the input is not a BigInt', () => {
    for (const bad of [15, '15', null, undefined, {}]) {
      expect(() => factorTinyModulus(bad as unknown as bigint)).toThrow(TinyRsaError);
    }
  });
});

describe('RSA size estimate table data', () => {
  it('covers 1024, 2048, 3072, and 4096 with labels and citations', () => {
    expect(() => assertEstimateTableIntegrity()).not.toThrow();
    expect(RSA_SIZE_ROWS.map((row) => row.bits)).toEqual([1024, 2048, 3072, 4096]);
    for (const row of RSA_SIZE_ROWS) {
      for (const figure of [row.securityStrength, row.approvalStatus, row.workEstimate]) {
        expect(figure.label.length).toBeGreaterThan(0);
        expect(figure.text.length).toBeGreaterThan(0);
        expect(figure.sources.length).toBeGreaterThan(0);
        for (const source of figure.sources) {
          expect(source.url.startsWith('https://')).toBe(true);
        }
      }
      if (row.workEstimate.kind === 'estimate') {
        expect(row.workEstimate.label).toBe('Estimate');
      }
    }
    expect(RSA_SIZE_ROWS[2]?.workEstimate.kind).toBe('not-published');
    expect(RSA_SIZE_ROWS[3]?.workEstimate.kind).toBe('not-published');
    expect(RSA_SIZE_ROWS[3]?.securityStrength.kind).toBe('not-published');
  });
});
