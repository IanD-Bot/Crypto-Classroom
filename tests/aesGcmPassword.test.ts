import { webcrypto } from 'node:crypto';
import { beforeAll, describe, expect, it } from 'vitest';
import {
  DEMO_PBKDF2_ITERATIONS,
  DecryptFailedError,
  PackedValueError,
  SALT_BYTES,
  IV_BYTES,
  decryptWithPassword,
  encryptWithPassword,
  pack,
  unpack,
} from '../src/lib/aesGcmPassword';

beforeAll(() => {
  if (!globalThis.crypto?.subtle) {
    Object.defineProperty(globalThis, 'crypto', { value: webcrypto, configurable: true });
  }
});

const TEST_ITERATIONS = 10;
const MESSAGE = 'Meet me at noon';
const PASSWORD = 'correct-horse';

describe('packing of salt, iteration count, nonce, and ciphertext', () => {
  const salt = new Uint8Array(SALT_BYTES).map((_, i) => i + 1);
  const iv = new Uint8Array(IV_BYTES).map((_, i) => i + 20);
  const ciphertext = new Uint8Array(32).map((_, i) => i + 40);

  it('packs a documented five-field string and unpacks the same parts', () => {
    const packed = pack({ iterations: 1000, salt, iv, ciphertext });
    expect(packed.startsWith('cc1.1000.')).toBe(true);
    expect(packed.split('.')).toHaveLength(5);
    const parts = unpack(packed);
    expect(parts.version).toBe('cc1');
    expect(parts.iterations).toBe(1000);
    expect(parts.salt).toEqual(salt);
    expect(parts.iv).toEqual(iv);
    expect(parts.ciphertext).toEqual(ciphertext);
  });

  it('rejects a truncated or rearranged value', () => {
    const packed = pack({ iterations: 1000, salt, iv, ciphertext });
    expect(() => unpack('not-a-packed-value')).toThrow(PackedValueError);
    expect(() => unpack(packed.split('.').slice(0, 4).join('.'))).toThrow(PackedValueError);
    expect(() => unpack('cc2' + packed.slice(3))).toThrow(PackedValueError);
    expect(() => unpack(packed.replace('cc1.1000.', 'cc1.0.'))).toThrow(PackedValueError);
  });
});

describe('password encrypt and decrypt', () => {
  it('round-trips a message with the same password', async () => {
    const packed = await encryptWithPassword(MESSAGE, PASSWORD, { iterations: TEST_ITERATIONS });
    expect(unpack(packed).iterations).toBe(TEST_ITERATIONS);
    expect(unpack(packed).salt.byteLength).toBe(SALT_BYTES);
    expect(await decryptWithPassword(packed, PASSWORD)).toBe(MESSAGE);
  });

  it('uses the teaching default iteration count when none is supplied', async () => {
    const packed = await encryptWithPassword('x', 'y');
    expect(unpack(packed).iterations).toBe(DEMO_PBKDF2_ITERATIONS);
    expect(await decryptWithPassword(packed, 'y')).toBe('x');
  });

  it('fails clearly with a wrong password and does not return plaintext', async () => {
    const packed = await encryptWithPassword(MESSAGE, PASSWORD, { iterations: TEST_ITERATIONS });
    await expect(decryptWithPassword(packed, 'wrong-password')).rejects.toBeInstanceOf(
      DecryptFailedError,
    );
    await expect(decryptWithPassword(packed, 'wrong-password')).rejects.toThrow(
      'The password is wrong, or the packed value was changed.',
    );
  });

  it('fails if the stored salt or iteration count is changed', async () => {
    const packed = await encryptWithPassword(MESSAGE, PASSWORD, { iterations: TEST_ITERATIONS });
    const parts = unpack(packed);
    const otherSalt = new Uint8Array(parts.salt);
    otherSalt[0] = (otherSalt[0] ?? 0) ^ 0xff;
    const changedSalt = pack({ ...parts, salt: otherSalt });
    const changedIters = pack({ ...parts, iterations: TEST_ITERATIONS + 1 });
    await expect(decryptWithPassword(changedSalt, PASSWORD)).rejects.toBeInstanceOf(
      DecryptFailedError,
    );
    await expect(decryptWithPassword(changedIters, PASSWORD)).rejects.toBeInstanceOf(
      DecryptFailedError,
    );
  });

  it('refuses an empty password', async () => {
    await expect(encryptWithPassword(MESSAGE, '')).rejects.toBeInstanceOf(PackedValueError);
    const packed = await encryptWithPassword(MESSAGE, PASSWORD, { iterations: TEST_ITERATIONS });
    await expect(decryptWithPassword(packed, '')).rejects.toBeInstanceOf(PackedValueError);
  });

  it('uses a new salt and nonce each time', async () => {
    const first = unpack(
      await encryptWithPassword(MESSAGE, PASSWORD, { iterations: TEST_ITERATIONS }),
    );
    const second = unpack(
      await encryptWithPassword(MESSAGE, PASSWORD, { iterations: TEST_ITERATIONS }),
    );
    expect(first.salt).not.toEqual(second.salt);
    expect(first.iv).not.toEqual(second.iv);
    expect(first.ciphertext).not.toEqual(second.ciphertext);
  });
});
