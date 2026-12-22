"use client";

/**
 * Client-side encryption for Secure Evidence Vault content.
 *
 * Uses the Web Crypto API (AES-GCM) with a device-bound symmetric key. The key
 * is persisted in IndexedDB (with localStorage and in-memory fallbacks) so that
 * evidence can be encrypted/decrypted entirely on the client — offline capable.
 *
 * Nothing is ever sent to a server in plaintext. Server actions store metadata
 * only (recordEvidence is metadata-only per the feature spec).
 */

const DB_NAME = "herroute-evidence-encryption";
const DB_VERSION = 1;
const STORE_KEYS = "evidence_keys";
const KEY_ID = "herroute-evidence-aes-gcm-key";
const LS_KEY = "herroute:evidence_encryption_key_v1";

export interface EncryptedPayload {
  /** Base64-encoded AES-GCM ciphertext. */
  ciphertext: string;
  /** Base64-encoded 96-bit IV. */
  iv: string;
  /** Base64-encoded SHA-256 of the plaintext (integrity reference). */
  plaintextSha256: string;
  /** Algorithm identifier for audit. */
  algorithm: "AES-GCM";
}

let memoryKey: CryptoKey | null = null;

function openKeyDb(): Promise<IDBDatabase | null> {
  if (typeof window === "undefined" || typeof indexedDB === "undefined") {
    return Promise.resolve(null);
  }
  return new Promise((resolve) => {
    try {
      const request = indexedDB.open(DB_NAME, DB_VERSION);
      request.onupgradeneeded = () => {
        const db = request.result;
        if (!db.objectStoreNames.contains(STORE_KEYS)) {
          db.createObjectStore(STORE_KEYS, { keyPath: "id" });
        }
      };
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

function readStoredKeyJwk(): JsonWebKey | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(LS_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as JsonWebKey;
  } catch {
    return null;
  }
}

function writeStoredKeyJwk(jwk: JsonWebKey): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(LS_KEY, JSON.stringify(jwk));
  } catch {
    // Ignore quota errors
  }
}

async function loadOrCreateKeyFromDb(): Promise<CryptoKey | null> {
  const db = await openKeyDb();
  if (!db) return null;

  return new Promise((resolve) => {
    try {
      const tx = db.transaction(STORE_KEYS, "readonly");
      const req = tx.objectStore(STORE_KEYS).get(KEY_ID);
      req.onsuccess = () => {
        db.close();
        const row = req.result as { jwk?: JsonWebKey } | undefined;
        if (row?.jwk) {
          resolve(importJwk(row.jwk));
        } else {
          resolve(null);
        }
      };
      req.onerror = () => {
        db.close();
        resolve(null);
      };
    } catch {
      db.close();
      resolve(null);
    }
  });
}

async function persistKeyToDb(key: CryptoKey): Promise<void> {
  const db = await openKeyDb();
  if (!db) return;

  return new Promise((resolve) => {
    try {
      const tx = db.transaction(STORE_KEYS, "readwrite");
      const store = tx.objectStore(STORE_KEYS);
      const getReq = store.get(KEY_ID);
      getReq.onsuccess = async () => {
        const jwk = (await crypto.subtle.exportKey("jwk", key)) as JsonWebKey;
        store.put({ id: KEY_ID, jwk });
        tx.oncomplete = () => {
          db.close();
          resolve();
        };
        tx.onerror = () => {
          db.close();
          resolve();
        };
      };
      getReq.onerror = () => {
        db.close();
        resolve();
      };
    } catch {
      db.close();
      resolve();
    }
  });
}

async function importJwk(jwk: JsonWebKey): Promise<CryptoKey | null> {
  if (typeof crypto.subtle === "undefined") return null;
  try {
    return await crypto.subtle.importKey(
      "jwk",
      jwk,
      { name: "AES-GCM", length: 256 },
      true,
      ["encrypt", "decrypt"]
    );
  } catch {
    return null;
  }
}

/**
 * Obtains (creating if necessary) the device-bound AES-GCM encryption key.
 * Prefers IndexedDB, falls back to localStorage, then an in-memory key.
 */
export async function getOrCreateEncryptionKey(): Promise<CryptoKey> {
  if (memoryKey) return memoryKey;

  // 1. IndexedDB
  const fromDb = await loadOrCreateKeyFromDb();
  if (fromDb) {
    memoryKey = fromDb;
    return memoryKey;
  }

  // 2. localStorage JWK
  const jwk = readStoredKeyJwk();
  if (jwk && typeof crypto.subtle !== "undefined") {
    try {
      const imported = await crypto.subtle.importKey(
        "jwk",
        jwk,
        { name: "AES-GCM", length: 256 },
        true,
        ["encrypt", "decrypt"]
      );
      memoryKey = imported;
      await persistKeyToDb(imported).catch(() => {});
      return imported;
    } catch {
      // Fall through to generation
    }
  }

  // 3. Generate a new key
  let generated: CryptoKey;
  if (typeof crypto.subtle !== "undefined") {
    generated = await crypto.subtle.generateKey(
      { name: "AES-GCM", length: 256 },
      true,
      ["encrypt", "decrypt"]
    );
  } else {
    throw new Error(
      "Web Crypto API (crypto.subtle) is unavailable in this environment."
    );
  }
  memoryKey = generated;
  await persistKeyToDb(generated).catch(() => {});
  try {
    const jwk = (await crypto.subtle.exportKey("jwk", generated)) as JsonWebKey;
    writeStoredKeyJwk(jwk);
  } catch {
    // Non-blocking
  }
  return generated;
}

function arrayBufferToBase64(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  let binary = "";
  for (let i = 0; i < bytes.byteLength; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

function base64ToArrayBuffer(base64: string): ArrayBuffer {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes.buffer;
}

/**
 * Encrypts a plaintext string with AES-GCM. Returns a storable payload.
 */
export async function encryptEvidence(
  plaintext: string
): Promise<EncryptedPayload> {
  const key = await getOrCreateEncryptionKey();
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const encoded = new TextEncoder().encode(plaintext);
  const ciphertext = await crypto.subtle.encrypt(
    { name: "AES-GCM", iv },
    key,
    encoded
  );
  const plaintextSha256 = await crypto.subtle.digest("SHA-256", encoded);
  return {
    ciphertext: arrayBufferToBase64(ciphertext),
    iv: arrayBufferToBase64(iv.buffer.slice(iv.byteOffset, iv.byteOffset + iv.byteLength)),
    plaintextSha256: arrayBufferToBase64(plaintextSha256),
    algorithm: "AES-GCM",
  };
}

/**
 * Decrypts an EncryptedPayload back to the original plaintext string.
 */
export async function decryptEvidence(
  payload: EncryptedPayload
): Promise<string> {
  const key = await getOrCreateEncryptionKey();
  const decrypted = await crypto.subtle.decrypt(
    { name: "AES-GCM", iv: base64ToArrayBuffer(payload.iv) },
    key,
    base64ToArrayBuffer(payload.ciphertext)
  );
  return new TextDecoder().decode(decrypted);
}

/**
 * Clears all persisted encryption keys (used by tests / account deletion).
 */
export async function clearEvidenceEncryptionKeys(): Promise<void> {
  memoryKey = null;
  if (typeof window !== "undefined") {
    try {
      window.localStorage.removeItem(LS_KEY);
    } catch {
      // Ignore
    }
  }
  const db = await openKeyDb();
  if (!db) return;
  await new Promise<void>((resolve) => {
    try {
      const tx = db.transaction(STORE_KEYS, "readwrite");
      tx.objectStore(STORE_KEYS).clear();
      tx.oncomplete = () => {
        db.close();
        resolve();
      };
      tx.onerror = () => {
        db.close();
        resolve();
      };
    } catch {
      db.close();
      resolve();
    }
  });
}
