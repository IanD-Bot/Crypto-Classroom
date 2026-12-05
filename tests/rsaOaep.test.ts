import { webcrypto } from 'node:crypto';
import { beforeAll, describe, expect, it } from 'vitest';
import {
  PublicKeyCannotDecryptError,
  RSA_OAEP_MAX_MESSAGE_BYTES,
  RsaDecryptFailedError,
  RsaOaepError,
  decryptWithPrivateKey,
  encryptWithPublicKey,
  generateRsaOaepKeyPair,
  tryDecryptWithPublicKey,
} from '../src/lib/rsaOaep';

beforeAll(() => {
  if (!globalThis.crypto?.subtle) {
    Object.defineProperty(globalThis, 'crypto', { value: webcrypto, configurable: true });
  }
});

const MESSAGE = 'Meet me at noon';

describe('RSA-OAEP encrypt and decrypt', () => {
  it('round-trips a short message with a generated key pair', async () => {
    const keys = await generateRsaOaepKeyPair();
    expect(keys.publicKey.type).toBe('public');
    expect(keys.privateKey.type).toBe('private');
    const ciphertext = await encryptWithPublicKey(keys.publicKey, MESSAGE);
    expect(ciphertext.length).toBeGreaterThan(0);
    expect(await decryptWithPrivateKey(keys.privateKey, ciphertext)).toBe(MESSAGE);
  });

  it('fails with a different private key', async () => {
    const sender = await generateRsaOaepKeyPair();
    const other = await generateRsaOaepKeyPair();
    const ciphertext = await encryptWithPublicKey(sender.publicKey, MESSAGE);
    await expect(decryptWithPrivateKey(other.privateKey, ciphertext)).rejects.toBeInstanceOf(
      RsaDecryptFailedError,
    );
  });

  it('shows that the public key cannot decrypt', async () => {
    const keys = await generateRsaOaepKeyPair();
    const ciphertext = await encryptWithPublicKey(keys.publicKey, MESSAGE);
    await expect(tryDecryptWithPublicKey(keys.publicKey, ciphertext)).rejects.toBeInstanceOf(
      PublicKeyCannotDecryptError,
    );
    await expect(tryDecryptWithPublicKey(keys.publicKey, ciphertext)).rejects.toThrow(
      'The public key cannot decrypt',
    );
    await expect(decryptWithPrivateKey(keys.publicKey, ciphertext)).rejects.toBeInstanceOf(
      PublicKeyCannotDecryptError,
    );
  });

  it('rejects a message that is too long for the OAEP size bound', async () => {
    const keys = await generateRsaOaepKeyPair();
    const tooLong = 'a'.repeat(RSA_OAEP_MAX_MESSAGE_BYTES + 1);
    await expect(encryptWithPublicKey(keys.publicKey, tooLong)).rejects.toBeInstanceOf(
      RsaOaepError,
    );
  });
});
