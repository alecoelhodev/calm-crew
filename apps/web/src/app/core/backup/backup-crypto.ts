// Each ZIP entry is encrypted on its own (AES-GCM, entry name as associated data), so restore
// decrypts one file at a time instead of holding the whole backup in memory, and entries can't be swapped.

const IV_BYTES = 12;
/** OWASP's 2023 figure for PBKDF2-HMAC-SHA256. */
export const PBKDF2_ITERATIONS = 600_000;

export interface EncryptionInfo {
  kdf: 'PBKDF2-SHA256';
  iterations: number;
  /** Base64. */
  salt: string;
}

export function newEncryptionInfo(iterations = PBKDF2_ITERATIONS): EncryptionInfo {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  return { kdf: 'PBKDF2-SHA256', iterations, salt: btoa(String.fromCharCode(...salt)) };
}

export async function deriveKey(password: string, info: EncryptionInfo): Promise<CryptoKey> {
  const material = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(password),
    'PBKDF2',
    false,
    ['deriveKey'],
  );
  const salt = Uint8Array.from(atob(info.salt), (c) => c.charCodeAt(0));
  return crypto.subtle.deriveKey(
    { name: 'PBKDF2', hash: 'SHA-256', salt, iterations: info.iterations },
    material,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt'],
  );
}

/** IV followed by ciphertext and tag. */
export async function encryptEntry(
  key: CryptoKey,
  name: string,
  data: Uint8Array<ArrayBuffer>,
): Promise<Blob> {
  const iv = crypto.getRandomValues(new Uint8Array(IV_BYTES));
  const sealed = await crypto.subtle.encrypt(
    { name: 'AES-GCM', iv, additionalData: new TextEncoder().encode(name) },
    key,
    data,
  );
  return new Blob([iv, sealed]);
}

/** Rejects with an `OperationError` for a wrong key or edited data. */
export async function decryptEntry(
  key: CryptoKey,
  name: string,
  sealed: Uint8Array<ArrayBuffer>,
): Promise<Uint8Array<ArrayBuffer>> {
  const plain = await crypto.subtle.decrypt(
    {
      name: 'AES-GCM',
      iv: sealed.subarray(0, IV_BYTES),
      additionalData: new TextEncoder().encode(name),
    },
    key,
    sealed.subarray(IV_BYTES),
  );
  return new Uint8Array(plain);
}
