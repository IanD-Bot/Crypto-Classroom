// ECDSA P-256 teaching demo only. Not a recommendation for protecting real secrets.

import { bytesToB64, b64ToBytes, getSubtle, TEXT, toCryptoBytes } from './cryptoBytes';

export const ECDSA_CURVE = 'P-256';
export const ECDSA_HASH = 'SHA-256';

export class EcdsaError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'EcdsaError';
  }
}

export interface EcdsaKeyPair {
  readonly publicKey: CryptoKey;
  readonly privateKey: CryptoKey;
}

export async function generateEcdsaP256KeyPair(): Promise<EcdsaKeyPair> {
  const pair = (await getSubtle().generateKey(
    { name: 'ECDSA', namedCurve: ECDSA_CURVE },
    true,
    ['sign', 'verify'],
  )) as CryptoKeyPair;
  return { publicKey: pair.publicKey, privateKey: pair.privateKey };
}

export async function signMessage(privateKey: CryptoKey, message: string): Promise<string> {
  if (privateKey.type !== 'private') {
    throw new EcdsaError('Signing needs the private key.');
  }
  const signature = new Uint8Array(
    await getSubtle().sign({ name: 'ECDSA', hash: ECDSA_HASH }, privateKey, TEXT.encode(message)),
  );
  return bytesToB64(signature);
}

export async function verifySignature(
  publicKey: CryptoKey,
  message: string,
  packedSignature: string,
): Promise<boolean> {
  if (publicKey.type !== 'public') {
    throw new EcdsaError('Verification needs the public key.');
  }
  try {
    return await getSubtle().verify(
      { name: 'ECDSA', hash: ECDSA_HASH },
      publicKey,
      toCryptoBytes(b64ToBytes(packedSignature)),
      TEXT.encode(message),
    );
  } catch {
    return false;
  }
}

export async function exportPublicKeySpki(publicKey: CryptoKey): Promise<string> {
  const spki = new Uint8Array(await getSubtle().exportKey('spki', publicKey));
  return bytesToB64(spki);
}
