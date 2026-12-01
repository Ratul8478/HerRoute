"use client";

export interface VaultContact {
  id: string;
  name: string;
  phone: string;
  relationship: string;
}

export interface VaultMedicalCard {
  fullName?: string;
  bloodGroup?: string;
  allergies?: string;
  emergencyNote?: string;
  updatedAt: string;
}

export interface VaultGpsSnapshot {
  latitude: number;
  longitude: number;
  accuracy?: number;
  updatedAt: string;
}

export interface VaultActiveTrip {
  id?: string;
  title: string;
  destination?: string;
  updatedAt: string;
}

export interface OfflineVaultSnapshot {
  trustedContacts: VaultContact[];
  medicalCard: VaultMedicalCard | null;
  lastKnownGps: VaultGpsSnapshot | null;
  activeTrip: VaultActiveTrip | null;
  lastSyncedAt: string | null;
}

const DB_NAME = "herroute-offline-vault";
const DB_VERSION = 1;
const STORE_VAULT = "vault_data";
const STORE_OUTBOX = "outbox";
const VAULT_KEY = "snapshot";
const LS_FALLBACK_KEY = "herroute:offline_vault_v1";

const EMPTY_SNAPSHOT: OfflineVaultSnapshot = {
  trustedContacts: [],
  medicalCard: null,
  lastKnownGps: null,
  activeTrip: null,
  lastSyncedAt: null,
};

export function openOfflineDb(): Promise<IDBDatabase | null> {
  if (typeof window === "undefined" || typeof indexedDB === "undefined") {
    return Promise.resolve(null);
  }

  return new Promise((resolve) => {
    try {
      const request = indexedDB.open(DB_NAME, DB_VERSION);
      request.onupgradeneeded = () => {
        const db = request.result;
        if (!db.objectStoreNames.contains(STORE_VAULT)) {
          db.createObjectStore(STORE_VAULT);
        }
        if (!db.objectStoreNames.contains(STORE_OUTBOX)) {
          db.createObjectStore(STORE_OUTBOX, { keyPath: "id" });
        }
      };
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

function readLocalStorageFallback(): OfflineVaultSnapshot {
  if (typeof window === "undefined") return { ...EMPTY_SNAPSHOT };
  try {
    const raw = window.localStorage.getItem(LS_FALLBACK_KEY);
    if (!raw) return { ...EMPTY_SNAPSHOT };
    return { ...EMPTY_SNAPSHOT, ...JSON.parse(raw) };
  } catch {
    return { ...EMPTY_SNAPSHOT };
  }
}

function writeLocalStorageFallback(snapshot: OfflineVaultSnapshot): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(LS_FALLBACK_KEY, JSON.stringify(snapshot));
  } catch {
    // Ignore quota errors
  }
}

export async function getVaultSnapshot(): Promise<OfflineVaultSnapshot> {
  const db = await openOfflineDb();
  if (!db) {
    return readLocalStorageFallback();
  }

  return new Promise((resolve) => {
    try {
      const tx = db.transaction(STORE_VAULT, "readonly");
      const req = tx.objectStore(STORE_VAULT).get(VAULT_KEY);
      req.onsuccess = () => {
        db.close();
        if (req.result) {
          resolve({ ...EMPTY_SNAPSHOT, ...req.result });
        } else {
          resolve(readLocalStorageFallback());
        }
      };
      req.onerror = () => {
        db.close();
        resolve(readLocalStorageFallback());
      };
    } catch {
      db.close();
      resolve(readLocalStorageFallback());
    }
  });
}

async function updateVaultSnapshot(
  updater: (current: OfflineVaultSnapshot) => OfflineVaultSnapshot
): Promise<OfflineVaultSnapshot> {
  const current = await getVaultSnapshot();
  const next = updater(current);
  writeLocalStorageFallback(next);

  const db = await openOfflineDb();
  if (!db) return next;

  return new Promise((resolve) => {
    try {
      const tx = db.transaction(STORE_VAULT, "readwrite");
      tx.objectStore(STORE_VAULT).put(next, VAULT_KEY);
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

export async function saveTrustedContactsToVault(
  contacts: VaultContact[]
): Promise<OfflineVaultSnapshot> {
  return updateVaultSnapshot((cur) => ({
    ...cur,
    trustedContacts: contacts.map((c) => ({
      id: c.id,
      name: c.name,
      phone: c.phone,
      relationship: c.relationship,
    })),
    lastSyncedAt: new Date().toISOString(),
  }));
}

export async function saveMedicalCardToVault(
  medical: Omit<VaultMedicalCard, "updatedAt">
): Promise<OfflineVaultSnapshot> {
  return updateVaultSnapshot((cur) => ({
    ...cur,
    medicalCard: {
      ...medical,
      updatedAt: new Date().toISOString(),
    },
    lastSyncedAt: new Date().toISOString(),
  }));
}

export async function saveLastKnownGpsToVault(
  latitude: number,
  longitude: number,
  accuracy?: number
): Promise<OfflineVaultSnapshot> {
  return updateVaultSnapshot((cur) => ({
    ...cur,
    lastKnownGps: {
      latitude,
      longitude,
      accuracy,
      updatedAt: new Date().toISOString(),
    },
  }));
}

export async function saveActiveTripToVault(
  trip: Omit<VaultActiveTrip, "updatedAt"> | null
): Promise<OfflineVaultSnapshot> {
  return updateVaultSnapshot((cur) => ({
    ...cur,
    activeTrip: trip ? { ...trip, updatedAt: new Date().toISOString() } : null,
    lastSyncedAt: new Date().toISOString(),
  }));
}

export async function clearOfflineVault(): Promise<void> {
  if (typeof window !== "undefined") {
    try {
      window.localStorage.removeItem(LS_FALLBACK_KEY);
    } catch {
      // Ignore
    }
  }
  const db = await openOfflineDb();
  if (!db) return;
  await new Promise<void>((resolve) => {
    try {
      const tx = db.transaction(STORE_VAULT, "readwrite");
      tx.objectStore(STORE_VAULT).clear();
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
