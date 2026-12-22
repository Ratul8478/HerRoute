"use client";

import type { EvidenceItem } from "@/features/evidence-vault/types";

/**
 * Client-side encrypted evidence storage for the Secure Evidence Vault.
 *
 * Stores evidence items (metadata + encrypted content payload) in IndexedDB
 * with a localStorage fallback, following the same pattern as
 * lib/offline/vault.ts and lib/offline/outbox.ts. This keeps the vault
 * fully offline-capable: nothing is written to a server unless the user
 * explicitly chooses to sync via the evidence-vault server actions.
 *
 * Content (the actual media bytes) is stored as an encrypted payload
 * (AES-GCM, see lib/security/evidence-encryption). Metadata such as title,
 * timestamps, mime type, and consent flags is stored plaintext so the vault
 * can be listed and sorted without decrypting every item.
 */

const DB_NAME = "herroute-evidence-items";
const DB_VERSION = 1;
const STORE_ITEMS = "evidence_items";
const LS_KEY = "herroute:evidence_items_v1";

function readLsItems(): EvidenceItem[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(LS_KEY);
    return raw ? (JSON.parse(raw) as EvidenceItem[]) : [];
  } catch {
    return [];
  }
}

function writeLsItems(items: EvidenceItem[]): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(LS_KEY, JSON.stringify(items));
  } catch {
    // Ignore quota errors
  }
}

function generateId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `ev-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function openEvidenceDb(): Promise<IDBDatabase | null> {
  if (typeof window === "undefined" || typeof indexedDB === "undefined") {
    return Promise.resolve(null);
  }
  return new Promise((resolve) => {
    try {
      const request = indexedDB.open(DB_NAME, DB_VERSION);
      request.onupgradeneeded = () => {
        const db = request.result;
        if (!db.objectStoreNames.contains(STORE_ITEMS)) {
          db.createObjectStore(STORE_ITEMS, { keyPath: "id" });
        }
      };
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

/** Lists all evidence items (newest first), IndexedDB with localStorage fallback. */
export async function listEvidenceItems(): Promise<EvidenceItem[]> {
  const db = await openEvidenceDb();
  if (!db) return readLsItems();

  return new Promise((resolve) => {
    try {
      const tx = db.transaction(STORE_ITEMS, "readonly");
      const req = tx.objectStore(STORE_ITEMS).getAll();
      req.onsuccess = () => {
        db.close();
        const items = (req.result as EvidenceItem[]) || [];
        resolve(
          items.sort(
            (a, b) =>
              new Date(b.recorded_at).getTime() -
              new Date(a.recorded_at).getTime()
          )
        );
      };
      req.onerror = () => {
        db.close();
        resolve(readLsItems());
      };
    } catch {
      db.close();
      resolve(readLsItems());
    }
  });
}

/** Gets a single evidence item by id. */
export async function getEvidenceItem(
  id: string
): Promise<EvidenceItem | null> {
  const db = await openEvidenceDb();
  if (!db) {
    const ls = readLsItems();
    return ls.find((i) => i.id === id) || null;
  }

  return new Promise((resolve) => {
    try {
      const tx = db.transaction(STORE_ITEMS, "readonly");
      const req = tx.objectStore(STORE_ITEMS).get(id);
      req.onsuccess = () => {
        db.close();
        resolve((req.result as EvidenceItem | undefined) || null);
      };
      req.onerror = () => {
        db.close();
        resolve(readLsItems().find((i) => i.id === id) || null);
      };
    } catch {
      db.close();
      resolve(readLsItems().find((i) => i.id === id) || null);
    }
  });
}

/**
 * Upserts an evidence item. The encryptedPayload (client-side encrypted media
 * bytes) is preserved locally; it is never sent to a server action.
 */
export async function saveEvidenceItem(
  item: EvidenceItem
): Promise<EvidenceItem> {
  const current = readLsItems();
  const next = {
    ...item,
    updated_at: new Date().toISOString(),
  };
  const updated = current.some((i) => i.id === item.id)
    ? current.map((i) => (i.id === item.id ? next : i))
    : [...current, next];
  writeLsItems(updated);

  const db = await openEvidenceDb();
  if (!db) return next;

  return new Promise((resolve) => {
    try {
      const tx = db.transaction(STORE_ITEMS, "readwrite");
      tx.objectStore(STORE_ITEMS).put(next);
      tx.oncomplete = () => {
        db.close();
        resolve(next);
      };
      tx.onerror = () => {
        db.close();
        resolve(next);
      };
    } catch {
      db.close();
      resolve(next);
    }
  });
}

/** Soft-deletes an evidence item (sets is_deleted + deleted_at). */
export async function deleteEvidenceItem(
  id: string
): Promise<{ id: string; deleted_at: string } | null> {
  const current = readLsItems();
  const item = current.find((i) => i.id === id);
  if (!item) return null;

  const deleted_at = new Date().toISOString();
  const next: EvidenceItem = {
    ...item,
    is_deleted: true,
    deleted_at,
    updated_at: deleted_at,
  };
  const updated = current.map((i) => (i.id === id ? next : i));
  writeLsItems(updated);

  const db = await openEvidenceDb();
  if (!db) return { id, deleted_at };

  return new Promise((resolve) => {
    try {
      const tx = db.transaction(STORE_ITEMS, "readwrite");
      tx.objectStore(STORE_ITEMS).put(next);
      tx.oncomplete = () => {
        db.close();
        resolve({ id, deleted_at });
      };
      tx.onerror = () => {
        db.close();
        resolve({ id, deleted_at });
      };
    } catch {
      db.close();
      resolve({ id, deleted_at });
    }
  });
}

/** Removes an evidence item entirely from client storage. */
export async function removeEvidenceItem(id: string): Promise<void> {
  const current = readLsItems().filter((i) => i.id !== id);
  writeLsItems(current);

  const db = await openEvidenceDb();
  if (!db) return;
  await new Promise<void>((resolve) => {
    try {
      const tx = db.transaction(STORE_ITEMS, "readwrite");
      tx.objectStore(STORE_ITEMS).delete(id);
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

/** Clears all evidence items from client storage. */
export async function clearEvidenceItems(): Promise<void> {
  if (typeof window !== "undefined") {
    try {
      window.localStorage.removeItem(LS_KEY);
    } catch {
      // Ignore
    }
  }
  const db = await openEvidenceDb();
  if (!db) return;
  await new Promise<void>((resolve) => {
    try {
      const tx = db.transaction(STORE_ITEMS, "readwrite");
      tx.objectStore(STORE_ITEMS).clear();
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
