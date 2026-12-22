"use client";

import { openOfflineDb } from "./vault";

export type OfflineActionType = "checkin_confirm" | "incident_note";

export interface OfflineOutboxItem {
  id: string;
  type: OfflineActionType;
  payload: {
    note?: string;
    category?: string;
    severity?: string;
    latitude?: number;
    longitude?: number;
  };
  createdAt: string;
}

const STORE_OUTBOX = "outbox";
const LS_OUTBOX_KEY = "herroute:offline_outbox_v1";

function readLsOutbox(): OfflineOutboxItem[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(LS_OUTBOX_KEY);
    return raw ? (JSON.parse(raw) as OfflineOutboxItem[]) : [];
  } catch {
    return [];
  }
}

function writeLsOutbox(items: OfflineOutboxItem[]): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(LS_OUTBOX_KEY, JSON.stringify(items));
  } catch {
    // Ignore quota errors
  }
}

function generateId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `off-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export async function listPendingOfflineActions(): Promise<OfflineOutboxItem[]> {
  const db = await openOfflineDb();
  if (!db) return readLsOutbox();

  return new Promise((resolve) => {
    try {
      const tx = db.transaction(STORE_OUTBOX, "readonly");
      const req = tx.objectStore(STORE_OUTBOX).getAll();
      req.onsuccess = () => {
        db.close();
        const items = (req.result as OfflineOutboxItem[]) || [];
        resolve(items.sort((a, b) => a.createdAt.localeCompare(b.createdAt)));
      };
      req.onerror = () => {
        db.close();
        resolve(readLsOutbox());
      };
    } catch {
      db.close();
      resolve(readLsOutbox());
    }
  });
}

export async function enqueueOfflineAction(
  type: OfflineActionType,
  payload: OfflineOutboxItem["payload"]
): Promise<OfflineOutboxItem> {
  const item: OfflineOutboxItem = {
    id: generateId(),
    type,
    payload,
    createdAt: new Date().toISOString(),
  };

  const currentLs = readLsOutbox();
  writeLsOutbox([...currentLs, item]);

  const db = await openOfflineDb();
  if (!db) return item;

  return new Promise((resolve) => {
    try {
      const tx = db.transaction(STORE_OUTBOX, "readwrite");
      tx.objectStore(STORE_OUTBOX).put(item);
      tx.oncomplete = () => {
        db.close();
        resolve(item);
      };
      tx.onerror = () => {
        db.close();
        resolve(item);
      };
    } catch {
      db.close();
      resolve(item);
    }
  });
}

export async function removeOfflineAction(id: string): Promise<void> {
  const currentLs = readLsOutbox().filter((i) => i.id !== id);
  writeLsOutbox(currentLs);

  const db = await openOfflineDb();
  if (!db) return;

  await new Promise<void>((resolve) => {
    try {
      const tx = db.transaction(STORE_OUTBOX, "readwrite");
      tx.objectStore(STORE_OUTBOX).delete(id);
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

export async function flushOfflineOutbox(
  handler: (item: OfflineOutboxItem) => Promise<boolean>
): Promise<{ synced: number; failed: number }> {
  if (!isNetworkOnline()) {
    return { synced: 0, failed: 0 };
  }
  const items = await listPendingOfflineActions();
  let synced = 0;
  let failed = 0;

  for (const item of items) {
    try {
      const ok = await handler(item);
      if (ok) {
        await removeOfflineAction(item.id);
        synced += 1;
      } else {
        failed += 1;
      }
    } catch {
      failed += 1;
    }
  }

  return { synced, failed };
}

export function isNetworkOnline(): boolean {
  if (typeof navigator === "undefined") return true;
  return navigator.onLine;
}
