// RSA-OAEP teaching demo only. Not a recommendation for protecting real secrets.

import {
  Base64Error,
  bytesToB64,
  b64ToBytes,
  getSubtle,
  TEXT,
  TEXT_OUT,
  toCryptoBytes,
} from './cryptoBytes';

export const RSA_MODULUS_BITS = 2048;
export const RSA_HASH = 'SHA-256';
/** SHA-256 digest length in bytes, used in the OAEP size bound from RFC 8017. */
const HASH_LEN = 32;
const MODULUS_BYTES = RSA_MODULUS_BITS / 8;

/** Maximum plaintext length for RSAES-OAEP with a 2048-bit key and SHA-256 (RFC 8017): k - 2hLen - 2. */
export const RSA_OAEP_MAX_MESSAGE_BYTES = MODULUS_BYTES - 2 * HASH_LEN - 2;

export class RsaOaepError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'RsaOaepError';
  }
}

export class PublicKeyCannotDecryptError extends Error {
  constructor() {
    super('The public key cannot decrypt. Only the matching private key can open this ciphertext.');
    this.name = 'PublicKeyCannotDecryptError';
  }
}

export class RsaDecryptFailedError extends Error {
  constructor() {
    super(
      'Decryption failed. This is not the matching private key, or the ciphertext was changed.',
    );
    this.name = 'RsaDecryptFailedError';
  }
}

export interface RsaOaepKeyPair {
  readonly publicKey: CryptoKey;
  readonly privateKey: CryptoKey;
}

export async function generateRsaOaepKeyPair(): Promise<RsaOaepKeyPair> {
  const pair = (await getSubtle().generateKey(
    {
      name: 'RSA-OAEP',
      modulusLength: RSA_MODULUS_BITS,
      publicExponent: new Uint8Array([1, 0, 1]),
      hash: RSA_HASH,
    },
    false,
    ['encrypt', 'decrypt'],
  )) as CryptoKeyPair;
  return { publicKey: pair.publicKey, privateKey: pair.privateKey };
}

export async function encryptWithPublicKey(
  publicKey: CryptoKey,
  plaintext: string,
): Promise<string> {
  if (publicKey.type !== 'public') {
    throw new RsaOaepError('Encryption needs the public key.');
  }
  const message = TEXT.encode(plaintext);
  if (message.byteLength > RSA_OAEP_MAX_MESSAGE_BYTES) {
    throw new RsaOaepError(
      `This message is too long for a ${RSA_MODULUS_BITS}-bit RSA-OAEP key with ${RSA_HASH}. The limit is ${RSA_OAEP_MAX_MESSAGE_BYTES} bytes.`,
    );
  }
  const ciphertext = new Uint8Array(
    await getSubtle().encrypt({ name: 'RSA-OAEP' }, publicKey, message),
  );
  return bytesToB64(ciphertext);
}

export async function decryptWithPrivateKey(
  privateKey: CryptoKey,
  packedCiphertext: string,
): Promise<string> {
  if (privateKey.type !== 'private') {
    throw new PublicKeyCannotDecryptError();
  }
  try {
    const plaintext = await getSubtle().decrypt(
      { name: 'RSA-OAEP' },
      privateKey,
      toCryptoBytes(b64ToBytes(packedCiphertext)),
    );
    return TEXT_OUT.decode(plaintext);
  } catch (error) {
    if (
      error instanceof PublicKeyCannotDecryptError ||
      error instanceof RsaOaepError ||
      error instanceof Base64Error
    ) {
      throw error;
    }
    throw new RsaDecryptFailedError();
  }
}

/**
 * Attempts decryption with the public key. Web Crypto rejects this because a
 * public RSA-OAEP key is generated for encrypt only; even if an API allowed it,
 * the public key is not the key that can reverse RSA-OAEP.
 */
export async function tryDecryptWithPublicKey(
  publicKey: CryptoKey,
  packedCiphertext: string,
): Promise<string> {
  if (publicKey.type === 'public') {
    // Attempt the operation so the failure is visible in the demo, then throw a clear error.
    let ciphertextBytes: Uint8Array;
    try {
      ciphertextBytes = b64ToBytes(packedCiphertext);
    } catch (error) {
      if (error instanceof Base64Error) throw error;
      throw new PublicKeyCannotDecryptError();
    }
    try {
      await getSubtle().decrypt(
        { name: 'RSA-OAEP' },
        publicKey,
        toCryptoBytes(ciphertextBytes),
      );
    } catch {
      throw new PublicKeyCannotDecryptError();
    }
    throw new PublicKeyCannotDecryptError();
  }
  return decryptWithPrivateKey(publicKey, packedCiphertext);
}

