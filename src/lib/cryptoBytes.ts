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

export function bytesToB64(bytes: Uint8Array): string {
  let binary = '';
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary);
}

export function b64ToBytes(value: string): Uint8Array {
  try {
    const binary = atob(value.trim());
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i);
    return bytes;
  } catch {
    throw new Error('This is not valid Base64.');
  }
}
