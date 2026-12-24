import { getCachedValue, setCachedValue } from "./memory-cache";
import { isRedisConfigured } from "@/lib/db/config";
import { redisGet, redisSet } from "@/lib/db/redis";

/**
 * Two-tier cache: L1 in-memory TTL + L2 Redis HTTP REST (when configured).
 * Never throws on cache read/write failure — falls through to `fetcher`.
 */
export async function getCachedOrFetch<T>(
  key: string,
  fetcher: () => Promise<T>,
  ttlSeconds = 60
): Promise<{ data: T; cacheHit: "memory" | "redis" | "miss" }> {
  const l1 = getCachedValue<T>(key);
  if (l1 !== null) {
    return { data: l1, cacheHit: "memory" };
  }

  if (isRedisConfigured()) {
    try {
      const raw = await redisGet(`herroute:cache:${key}`);
      if (raw) {
        const parsed = JSON.parse(raw) as T;
        setCachedValue(key, parsed, ttlSeconds * 1000);
        return { data: parsed, cacheHit: "redis" };
      }
    } catch {
      // Non-blocking: fall through to origin fetcher
    }
  }

  const fresh = await fetcher();
  setCachedValue(key, fresh, ttlSeconds * 1000);

  if (isRedisConfigured()) {
    try {
      await redisSet(`herroute:cache:${key}`, JSON.stringify(fresh), {
        exSeconds: ttlSeconds,
      });
    } catch {
      // Non-blocking
    }
  }

  return { data: fresh, cacheHit: "miss" };
}
