// Password-based AES-GCM for the teaching demo only. This is not a
// recommendation for protecting real secrets. See docs on the types-and-uses page.

const VERSION = 'cc1';
const TEXT = new TextEncoder();
const TEXT_OUT = new TextDecoder();

/** Teaching default. Stored in the packed value so decryption can use it. Not a recommendation. */
export const DEMO_PBKDF2_ITERATIONS = 100_000;

/** 128-bit salt, the minimum random salt length in NIST SP 800-132. */
export const SALT_BYTES = 16;

/** 96-bit nonce, the IV length recommended for GCM in NIST SP 800-38D. */
export const IV_BYTES = 12;

export const AES_KEY_BITS = 256;
export const PBKDF2_HASH = 'SHA-256';

export class PackedValueError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'PackedValueError';
  }
}

export class DecryptFailedError extends Error {
  constructor() {
    super('The password is wrong, or the packed value was changed.');
    this.name = 'DecryptFailedError';
  }
}

export interface PackedParts {
  readonly version: string;
  readonly iterations: number;
  readonly salt: Uint8Array;
  readonly iv: Uint8Array;
  readonly ciphertext: Uint8Array;
}

function toCryptoBytes(bytes: Uint8Array): Uint8Array<ArrayBuffer> {
  const copy = new Uint8Array(bytes.byteLength);
  copy.set(bytes);
  return copy;
}

function getSubtle(): SubtleCrypto {
  const subtle = globalThis.crypto?.subtle;
  if (!subtle || !globalThis.crypto.getRandomValues) {
    throw new Error('This browser does not provide the Web Crypto API.');
  }
  return subtle;
}

function bytesToB64(bytes: Uint8Array): string {
  let binary = '';
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary);
}

function b64ToBytes(value: string): Uint8Array {
  try {
    const binary = atob(value);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i);
    return bytes;
  } catch {
    throw new PackedValueError('This is not a valid packed value.');
  }
}

/**
 * Pack the iteration count, salt, nonce, and ciphertext into one documented
 * string. All four are required to decrypt.
 *
 * Format: cc1.<iterations>.<salt-base64>.<nonce-base64>.<ciphertext-base64>
 */
export function pack(parts: Omit<PackedParts, 'version'> & { version?: string }): string {
  const version = parts.version ?? VERSION;
  if (parts.iterations <= 0 || !Number.isInteger(parts.iterations)) {
    throw new PackedValueError('The iteration count must be a positive integer.');
  }
  return [
    version,
    String(parts.iterations),
    bytesToB64(parts.salt),
    bytesToB64(parts.iv),
    bytesToB64(parts.ciphertext),
  ].join('.');
}

export function unpack(packed: string): PackedParts {
  const fields = packed.trim().split('.');
  if (fields.length !== 5) {
    throw new PackedValueError('This is not a valid packed value.');
  }
  const [version, iterationField, saltField, ivField, cipherField] = fields as [
    string,
    string,
    string,
    string,
    string,
  ];
  if (version !== VERSION) {
    throw new PackedValueError('This packed value uses an unknown version.');
  }
  const iterations = Number(iterationField);
  if (!Number.isInteger(iterations) || iterations <= 0) {
    throw new PackedValueError('This is not a valid packed value.');
  }
  const salt = b64ToBytes(saltField);
  const iv = b64ToBytes(ivField);
  const ciphertext = b64ToBytes(cipherField);
  if (salt.byteLength !== SALT_BYTES || iv.byteLength !== IV_BYTES || ciphertext.byteLength < 16) {
    throw new PackedValueError('This is not a valid packed value.');
  }
  return { version, iterations, salt, iv, ciphertext };
}

async function deriveKey(
  password: string,
  salt: Uint8Array,
  iterations: number,
  usage: 'encrypt' | 'decrypt',
): Promise<CryptoKey> {
  const subtle = getSubtle();
  const material = await subtle.importKey('raw', TEXT.encode(password), 'PBKDF2', false, [
    'deriveKey',
  ]);
  return subtle.deriveKey(
    { name: 'PBKDF2', salt: toCryptoBytes(salt), iterations, hash: PBKDF2_HASH },
    material,
    { name: 'AES-GCM', length: AES_KEY_BITS },
    false,
    [usage],
  );
}

export interface EncryptOptions {
  /** Override the teaching default. The value is stored in the packed output. */
  readonly iterations?: number;
  /** Test hook: supply a fixed salt. */
  readonly salt?: Uint8Array;
  /** Test hook: supply a fixed nonce. */
  readonly iv?: Uint8Array;
}

export async function encryptWithPassword(
  plaintext: string,
  password: string,
  options: EncryptOptions = {},
): Promise<string> {
  if (password.length === 0) {
    throw new PackedValueError('Enter a password.');
  }
  const subtle = getSubtle();
  const iterations = options.iterations ?? DEMO_PBKDF2_ITERATIONS;
  const salt = options.salt ?? globalThis.crypto.getRandomValues(new Uint8Array(SALT_BYTES));
  const iv = options.iv ?? globalThis.crypto.getRandomValues(new Uint8Array(IV_BYTES));
  if (salt.byteLength !== SALT_BYTES || iv.byteLength !== IV_BYTES) {
    throw new PackedValueError('The salt or nonce has the wrong length.');
  }
  const key = await deriveKey(password, salt, iterations, 'encrypt');
  const ciphertext = new Uint8Array(
    await subtle.encrypt({ name: 'AES-GCM', iv: toCryptoBytes(iv) }, key, TEXT.encode(plaintext)),
  );
  return pack({ iterations, salt, iv, ciphertext });
}

export async function decryptWithPassword(packed: string, password: string): Promise<string> {
  if (password.length === 0) {
    throw new PackedValueError('Enter a password.');
  }
  const parts = unpack(packed);
  const key = await deriveKey(password, parts.salt, parts.iterations, 'decrypt');
  try {
    const plaintext = await getSubtle().decrypt(
      { name: 'AES-GCM', iv: toCryptoBytes(parts.iv) },
      key,
      toCryptoBytes(parts.ciphertext),
    );
    return TEXT_OUT.decode(plaintext);
  } catch {
    throw new DecryptFailedError();
  }
}
