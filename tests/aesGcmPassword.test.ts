import { webcrypto } from 'node:crypto';
import { beforeAll, describe, expect, it } from 'vitest';
import {
  DEMO_PBKDF2_ITERATIONS,
  DecryptFailedError,
  MAX_PBKDF2_ITERATIONS,
  MIN_PBKDF2_ITERATIONS,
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

const TEST_ITERATIONS = 1_000;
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

  it('refuses an iteration count outside 1,000 to 1,000,000 when encrypting', async () => {
    await expect(encryptWithPassword(MESSAGE, PASSWORD, { iterations: 10 })).rejects.toBeInstanceOf(
      PackedValueError,
    );
    await expect(
      encryptWithPassword(MESSAGE, PASSWORD, { iterations: 4_294_967_296 }),
    ).rejects.toBeInstanceOf(PackedValueError);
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

describe('iteration count in the packed value', () => {
  const salt = new Uint8Array(SALT_BYTES).map((_, i) => i + 1);
  const iv = new Uint8Array(IV_BYTES).map((_, i) => i + 20);
  const ciphertext = new Uint8Array(32).map((_, i) => i + 40);
  const valid = pack({ iterations: MIN_PBKDF2_ITERATIONS, salt, iv, ciphertext });

  function withIterations(field: string): string {
    const fields = valid.split('.');
    fields[1] = field;
    return fields.join('.');
  }

  it('accepts the inclusive bounds 1,000 and 1,000,000', () => {
    expect(unpack(withIterations('1000')).iterations).toBe(MIN_PBKDF2_ITERATIONS);
    expect(unpack(withIterations('1000000')).iterations).toBe(MAX_PBKDF2_ITERATIONS);
  });

  it('rejects values below 1,000 and above 1,000,000 as PackedValueError', () => {
    for (const field of ['1', '999', '1000001']) {
      expect(() => unpack(withIterations(field))).toThrow(PackedValueError);
      expect(() => unpack(withIterations(field))).toThrow(
        'The iteration count must be a whole number from 1,000 to 1,000,000.',
      );
    }
  });

  it('rejects 2^32 and other values that would overflow Web Crypto', async () => {
    for (const field of ['4294967296', '4294967295', '9007199254740993', '99999999999999999999']) {
      expect(() => unpack(withIterations(field))).toThrow(PackedValueError);
      await expect(decryptWithPassword(withIterations(field), PASSWORD)).rejects.toBeInstanceOf(
        PackedValueError,
      );
      await expect(decryptWithPassword(withIterations(field), PASSWORD)).rejects.not.toBeInstanceOf(
        TypeError,
      );
    }
  });

  it('rejects each non-canonical iteration form', () => {
    const rejected = [
      '1e5',
      '0x186a0',
      '+100000',
      ' 100000',
      '100000 ',
      '0100000',
      '0b11000011010100000',
    ];
    for (const field of rejected) {
      expect(() => unpack(withIterations(field)), field).toThrow(PackedValueError);
      expect(() => unpack(withIterations(field)), field).toThrow(
        'The iteration count must be a whole number from 1,000 to 1,000,000.',
      );
    }
  });
});

describe('canonical packed-value encoding', () => {
  const salt = new Uint8Array(SALT_BYTES).map((_, i) => i + 1);
  const iv = new Uint8Array(IV_BYTES).map((_, i) => i + 20);
  const ciphertext = new Uint8Array(32).map((_, i) => i + 40);
  const valid = pack({ iterations: MIN_PBKDF2_ITERATIONS, salt, iv, ciphertext });

  it('tolerates a trailing newline and leading or trailing whitespace on the packed value', () => {
    const expected = unpack(valid);
    for (const padded of [
      ` ${valid}`,
      `${valid} `,
      `\n${valid}`,
      `${valid}\n`,
      `\t ${valid}\r\n`,
    ]) {
      const parts = unpack(padded);
      expect(parts.version).toBe(expected.version);
      expect(parts.iterations).toBe(expected.iterations);
      expect(parts.salt).toEqual(expected.salt);
      expect(parts.iv).toEqual(expected.iv);
      expect(parts.ciphertext).toEqual(expected.ciphertext);
    }
  });

  it('rejects whitespace inside a Base64 field', () => {
    const fields = valid.split('.');
    const cipher = fields[4] ?? '';
    fields[4] = `${cipher.slice(0, 4)} ${cipher.slice(4)}`;
    expect(() => unpack(fields.join('.'))).toThrow(PackedValueError);
  });

  it('rejects unpadded or non-canonical Base64', () => {
    const fields = valid.split('.');
    const saltField = fields[1 + 1] ?? '';
    expect(saltField.endsWith('==') || saltField.endsWith('=') || saltField.length % 4 === 0).toBe(
      true,
    );
    const stripped = saltField.replace(/=+$/, '');
    expect(stripped).not.toBe(saltField);
    fields[2] = stripped;
    expect(() => unpack(fields.join('.'))).toThrow(PackedValueError);

    const urlSafe = valid.split('.');
    urlSafe[2] = (urlSafe[2] ?? '').replaceAll('+', '-').replaceAll('/', '_');
    if (urlSafe[2] !== valid.split('.')[2]) {
      expect(() => unpack(urlSafe.join('.'))).toThrow(PackedValueError);
    }
  });
});

describe('password Unicode normalization', () => {
  it('treats NFC and NFD forms of the same password as the same', async () => {
    const nfc = '\u00e9'; // e acute
    const nfd = 'e\u0301';
    expect(nfc.normalize('NFC')).toBe(nfd.normalize('NFC'));
    expect(nfc).not.toBe(nfd);
    const packed = await encryptWithPassword(MESSAGE, nfd, { iterations: TEST_ITERATIONS });
    expect(await decryptWithPassword(packed, nfc)).toBe(MESSAGE);
    expect(await decryptWithPassword(packed, nfd)).toBe(MESSAGE);
  });
});
