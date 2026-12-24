import { isRedisConfigured } from "@/lib/db/config";
import { redisGet, redisSet } from "@/lib/db/redis";

const localIdempotencyStore = new Map<string, { value: string; expiresAt: number }>();

/**
 * Ensures mutating requests with an `Idempotency-Key` execute at most once
 * within the TTL window, backed by Redis `SET NX` when configured.
 */
export async function withIdempotency<T>(
  idempotencyKey: string | null | undefined,
  ttlSeconds: number,
  operation: () => Promise<T>
): Promise<{ result: T; replayed: boolean }> {
  if (!idempotencyKey || !idempotencyKey.trim()) {
    return { result: await operation(), replayed: false };
  }

  const key = `herroute:idem:${idempotencyKey.trim()}`;

  if (isRedisConfigured()) {
    const existing = await redisGet(key);
    if (existing) {
      return { result: JSON.parse(existing) as T, replayed: true };
    }
    const result = await operation();
    await redisSet(key, JSON.stringify(result), { exSeconds: ttlSeconds, nx: true });
    return { result, replayed: false };
  }

  const now = Date.now();
  const local = localIdempotencyStore.get(key);
  if (local && local.expiresAt > now) {
    return { result: JSON.parse(local.value) as T, replayed: true };
  }

  const result = await operation();
  localIdempotencyStore.set(key, {
    value: JSON.stringify(result),
    expiresAt: now + ttlSeconds * 1000,
  });
  return { result, replayed: false };
}
