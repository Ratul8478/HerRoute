import { describe, it, expect, vi, afterEach } from "vitest";
import { getCachedValue, setCachedValue } from "@/lib/cache/memory-cache";
import { withRetry } from "@/lib/utils/retry";
import { recordLocationTelemetry, getRecentTelemetry } from "@/lib/geo/tower-telemetry";
import { generateSosMessageAction } from "@/features/emergency/actions";
import { inspectUserText } from "@/lib/security/spam-guard";

describe("Memory Cache & Retry Resilience", () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it("returns cached values within TTL and expires them after TTL", () => {
    vi.useFakeTimers();
    setCachedValue("test:key", { ok: true }, 1000);
    expect(getCachedValue<{ ok: boolean }>("test:key")).toEqual({ ok: true });

    vi.advanceTimersByTime(1001);
    expect(getCachedValue("test:key")).toBeNull();
  });

  it("throws after exhausting maxTries in withRetry", async () => {
    let calls = 0;
    await expect(
      withRetry(
        async () => {
          calls += 1;
          throw new Error("Persistent failure");
        },
        { maxTries: 2, waitBetweenTriesMs: 10 }
      )
    ).rejects.toThrow("Persistent failure");
    expect(calls).toBe(2);
  });

  it("records backend GPS/tower telemetry and rejects invalid coordinates", () => {
    const rec = recordLocationTelemetry({
      latitude: 22.50946,
      longitude: 88.37901,
      accuracyMeters: 128,
      mcc: 404,
      mnc: 30,
      source: "sos_dispatch",
    });
    expect(rec.id).toMatch(/^tel-/);
    expect(getRecentTelemetry(1)[0]?.mcc).toBe(404);
    expect(() =>
      recordLocationTelemetry({ latitude: 999, longitude: 88.37 })
    ).toThrow("Invalid GPS coordinates");
  });

  it("includes nearest Police Station and Hospital in Kolkata SOS dispatch", async () => {
    const res = await generateSosMessageAction({
      latitude: 22.50946,
      longitude: 88.37901,
      accuracyMeters: 128,
    });
    expect(res.success).toBe(true);
    if (!res.success) return;
    expect(res.data.formattedSmsText).toContain("Nearest Police:");
    expect(res.data.formattedSmsText).toContain("Nearest Hospital:");
  });

  it("blocks SQLi, XSS, URL flood, and repetitive spam via inspectUserText", () => {
    expect(inspectUserText("Cab near Park Street Metro, please call")).toEqual({ safe: true });
    expect(inspectUserText("'; DROP TABLE users; --")).toEqual({ safe: false, reason: "sqli_pattern" });
    expect(inspectUserText("<script>alert(1)</script>")).toEqual({ safe: false, reason: "xss_pattern" });
    expect(inspectUserText("http://a.com http://b.com http://c.com")).toEqual({ safe: false, reason: "spam_url_flood" });
    expect(inspectUserText("aaaaaaaaaaaaaaa")).toEqual({ safe: false, reason: "spam_repetition" });
  });
});
