/**
 * Structured JSON logger + OpenTelemetry-compatible trace IDs + P95 latency tracker.
 */

export type LogLevel = "info" | "warn" | "error";

export function generateTraceId(): string {
  const bytes = new Uint8Array(16);
  globalThis.crypto.getRandomValues(bytes);
  return Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
}

export function logStructured(
  level: LogLevel,
  event: string,
  meta: Record<string, unknown> = {}
): void {
  const entry = {
    timestamp: new Date().toISOString(),
    level,
    event,
    service: "herroute",
    ...meta,
  };
  const line = JSON.stringify(entry);
  if (level === "error") {
    console.error(line);
  } else if (level === "warn") {
    console.warn(line);
  } else {
    console.info(line);
  }
}

const latencySamples = new Map<string, number[]>();
const MAX_SAMPLES = 200;

export function recordLatencyMetric(route: string, durationMs: number): void {
  const list = latencySamples.get(route) ?? [];
  list.push(durationMs);
  if (list.length > MAX_SAMPLES) {
    list.shift();
  }
  latencySamples.set(route, list);
}

export function getLatencySummary(): Record<string, { count: number; p95Ms: number }> {
  const summary: Record<string, { count: number; p95Ms: number }> = {};
  for (const [route, samples] of latencySamples.entries()) {
    if (samples.length === 0) continue;
    const sorted = [...samples].sort((a, b) => a - b);
    const idx = Math.min(sorted.length - 1, Math.floor(sorted.length * 0.95));
    summary[route] = {
      count: sorted.length,
      p95Ms: Math.round(sorted[idx] * 100) / 100,
    };
  }
  return summary;
}
