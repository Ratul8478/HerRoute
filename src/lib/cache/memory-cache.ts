type CacheEntry<T> = {
  value: T;
  expiresAt: number;
};

const globalCache = globalThis as unknown as {
  __herrouteMemoryCache?: Map<string, CacheEntry<unknown>>;
};

function getStore(): Map<string, CacheEntry<unknown>> {
  if (!globalCache.__herrouteMemoryCache) {
    globalCache.__herrouteMemoryCache = new Map();
  }
  return globalCache.__herrouteMemoryCache;
}

/**
 * Bounded in-memory TTL cache for fast repeated reads (map resources, safety scores).
 */
export function getCachedValue<T>(key: string): T | null {
  const store = getStore();
  const entry = store.get(key);
  if (!entry) return null;
  if (Date.now() > entry.expiresAt) {
    store.delete(key);
    return null;
  }
  return entry.value as T;
}

export function setCachedValue<T>(key: string, value: T, ttlMs = 60_000): void {
  const store = getStore();
  if (store.size >= 200) {
    const oldestKey = store.keys().next().value;
    if (oldestKey) store.delete(oldestKey);
  }
  store.set(key, { value, expiresAt: Date.now() + ttlMs });
}
