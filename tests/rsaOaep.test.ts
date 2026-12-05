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
import { Base64Error } from '../src/lib/cryptoBytes';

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
    expect(keys.publicKey.extractable).toBe(true);
    expect(keys.privateKey.extractable).toBe(false);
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

  it('rejects whitespace, unpadded, and non-canonical Base64 ciphertext', async () => {
    const keys = await generateRsaOaepKeyPair();
    const ciphertext = await encryptWithPublicKey(keys.publicKey, MESSAGE);
    await expect(decryptWithPrivateKey(keys.privateKey, ` ${ciphertext}`)).rejects.toBeInstanceOf(
      Base64Error,
    );
    await expect(decryptWithPrivateKey(keys.privateKey, `${ciphertext}\n`)).rejects.toBeInstanceOf(
      Base64Error,
    );
    const unpadded = ciphertext.replace(/=+$/, '');
    expect(unpadded).not.toBe(ciphertext);
    await expect(decryptWithPrivateKey(keys.privateKey, unpadded)).rejects.toBeInstanceOf(
      Base64Error,
    );
    const urlSafe = ciphertext.replace(/\+/g, '-').replace(/\//g, '_');
    expect(urlSafe).not.toBe(ciphertext);
    await expect(decryptWithPrivateKey(keys.privateKey, urlSafe)).rejects.toBeInstanceOf(
      Base64Error,
    );
  });
});
