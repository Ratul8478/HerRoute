export type CircuitState = "closed" | "open" | "half_open";

export class CircuitOpenError extends Error {
  constructor(service: string) {
    super(`Circuit breaker is OPEN for ${service}; failing fast.`);
    this.name = "CircuitOpenError";
  }
}

export class CircuitBreaker {
  private failures = 0;
  private state: CircuitState = "closed";
  private openedAt = 0;

  constructor(
    private readonly serviceName: string,
    private readonly failureThreshold = 5,
    private readonly resetTimeoutMs = 30_000
  ) {}

  getState(): CircuitState {
    if (this.state === "open" && Date.now() - this.openedAt >= this.resetTimeoutMs) {
      this.state = "half_open";
    }
    return this.state;
  }

  async execute<T>(fn: () => Promise<T>): Promise<T> {
    const current = this.getState();
    if (current === "open") {
      throw new CircuitOpenError(this.serviceName);
    }

    try {
      const result = await fn();
      this.failures = 0;
      this.state = "closed";
      return result;
    } catch (err) {
      this.failures += 1;
      if (this.failures >= this.failureThreshold || current === "half_open") {
        this.state = "open";
        this.openedAt = Date.now();
      }
      throw err;
    }
  }
}

/**
 * Fetch wrapper with strict AbortController timeout so upstream hangs
 * never exhaust Cloudflare Worker CPU/wall limits.
 */
export async function fetchWithTimeout(
  url: string,
  init: RequestInit = {},
  timeoutMs = 5000
): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { ...init, signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}
