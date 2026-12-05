/** Copy into an ArrayBuffer-backed view so Web Crypto typings accept the bytes. */
export function toCryptoBytes(bytes: Uint8Array): Uint8Array<ArrayBuffer> {
  const copy = new Uint8Array(bytes.byteLength);
  copy.set(bytes);
  return copy;
}

export function getSubtle(): SubtleCrypto {
  const subtle = globalThis.crypto?.subtle;
  if (!subtle || !globalThis.crypto.getRandomValues) {
    throw new Error('This browser does not provide the Web Crypto API.');
  }
  return subtle;
}

export const TEXT = new TextEncoder();
export const TEXT_OUT = new TextDecoder();

/**
 * Canonical Base64 (RFC 4648 section 4): A–Z, a–z, 0–9, +, /, and the required
 * padding. No whitespace, no missing padding, no URL-safe alphabet.
 */
const CANONICAL_B64 =
  /^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=|[A-Za-z0-9+/]{4})$/;

export class Base64Error extends Error {
  constructor() {
    super('This is not valid Base64.');
    this.name = 'Base64Error';
  }
}

export function bytesToB64(bytes: Uint8Array): string {
  let binary = '';
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary);
}

/** Decode a canonical Base64 string. Rejects whitespace, missing padding, and a non-canonical alphabet. */
export function b64ToBytes(value: string): Uint8Array {
  if (!CANONICAL_B64.test(value)) {
    throw new Base64Error();
  }
  let binary: string;
  try {
    binary = atob(value);
  } catch {
    throw new Base64Error();
  }
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i);
  if (bytesToB64(bytes) !== value) {
    throw new Base64Error();
  }
  return bytes;
}
