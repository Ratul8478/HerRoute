import { describe, it, expect, vi } from "vitest";
import { getCachedOrFetch } from "@/lib/cache/redis-cache";
import { parsePaginationParams, paginateArray } from "@/lib/utils/pagination";
import { CircuitBreaker, CircuitOpenError } from "@/lib/resilience/circuit-breaker";
import { withIdempotency } from "@/lib/resilience/idempotency";
import { recordLatencyMetric, getLatencySummary } from "@/lib/observability/logger";

describe("Phase 1-4 Performance, Resilience & Observability", () => {
  it("caches repeated reads via getCachedOrFetch", async () => {
    const fetcher = vi.fn(async () => ({ items: [1, 2, 3] }));
    const key = `test-cache-${Date.now()}`;

    const first = await getCachedOrFetch(key, fetcher, 30);
    expect(first.cacheHit).toBe("miss");
    expect(fetcher).toHaveBeenCalledTimes(1);

    const second = await getCachedOrFetch(key, fetcher, 30);
    expect(second.cacheHit).toBe("memory");
    expect(fetcher).toHaveBeenCalledTimes(1);
  });

  it("paginates API results cleanly", () => {
    const params = parsePaginationParams(new URLSearchParams("page=2&limit=3"));
    const page = paginateArray([1, 2, 3, 4, 5, 6, 7], params);
    expect(page.items).toEqual([4, 5, 6]);
    expect(page.total).toBe(7);
    expect(page.totalPages).toBe(3);
    expect(page.hasNext).toBe(true);
  });

  it("opens circuit breaker after threshold failures", async () => {
    const cb = new CircuitBreaker("test-service", 2, 10_000);
    await expect(cb.execute(async () => { throw new Error("boom"); })).rejects.toThrow("boom");
    await expect(cb.execute(async () => { throw new Error("boom"); })).rejects.toThrow("boom");
    expect(cb.getState()).toBe("open");
    await expect(cb.execute(async () => "ok")).rejects.toThrow(CircuitOpenError);
  });

  it("enforces idempotency keys without duplicate execution", async () => {
    const op = vi.fn(async () => ({ dispatched: true }));
    const key = `idem-${Date.now()}`;

    const first = await withIdempotency(key, 60, op);
    expect(first.replayed).toBe(false);
    expect(op).toHaveBeenCalledTimes(1);

    const second = await withIdempotency(key, 60, op);
    expect(second.replayed).toBe(true);
    expect(op).toHaveBeenCalledTimes(1);
  });

  it("computes P95 latency per route", () => {
    const route = `/api/test-${Date.now()}`;
    for (let i = 1; i <= 20; i++) {
      recordLatencyMetric(route, i * 10);
    }
    const summary = getLatencySummary();
    expect(summary[route].count).toBe(20);
    expect(summary[route].p95Ms).toBe(200);
  });
});
