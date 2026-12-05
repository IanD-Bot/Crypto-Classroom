import { webcrypto } from 'node:crypto';
import { beforeAll, describe, expect, it } from 'vitest';
import {
  generateEcdsaP256KeyPair,
  signMessage,
  verifySignature,
} from '../src/lib/ecdsaP256';

beforeAll(() => {
  if (!globalThis.crypto?.subtle) {
    Object.defineProperty(globalThis, 'crypto', { value: webcrypto, configurable: true });
  }
});

const MESSAGE = 'Meet me at noon';

describe('ECDSA P-256 sign and verify', () => {
  it('signs a message and verifies the signature with the matching public key', async () => {
    const keys = await generateEcdsaP256KeyPair();
    expect(keys.publicKey.type).toBe('public');
    expect(keys.privateKey.type).toBe('private');
    const signature = await signMessage(keys.privateKey, MESSAGE);
    expect(signature.length).toBeGreaterThan(0);
    expect(await verifySignature(keys.publicKey, MESSAGE, signature)).toBe(true);
  });

  it('fails verification if one character of the message is changed', async () => {
    const keys = await generateEcdsaP256KeyPair();
    const signature = await signMessage(keys.privateKey, MESSAGE);
    expect(await verifySignature(keys.publicKey, 'Meet me at nooo', signature)).toBe(false);
    expect(await verifySignature(keys.publicKey, MESSAGE, signature)).toBe(true);
  });

  it('fails verification if the signature is changed', async () => {
    const keys = await generateEcdsaP256KeyPair();
    const signature = await signMessage(keys.privateKey, MESSAGE);
    const bytes = atob(signature);
    const tweaked = btoa(
      String.fromCharCode(bytes.charCodeAt(0) ^ 0xff) + bytes.slice(1),
    );
    expect(await verifySignature(keys.publicKey, MESSAGE, tweaked)).toBe(false);
  });

  it('fails verification with a different public key', async () => {
    const signer = await generateEcdsaP256KeyPair();
    const other = await generateEcdsaP256KeyPair();
    const signature = await signMessage(signer.privateKey, MESSAGE);
    expect(await verifySignature(other.publicKey, MESSAGE, signature)).toBe(false);
  });
});
