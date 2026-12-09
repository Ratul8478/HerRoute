export interface RetryOptions {
  maxTries?: number;
  waitBetweenTriesMs?: number;
}

/**
 * Self-healing retry wrapper for transient network, DB, or GPS operations
 * (/n8n-error-handling-official pattern: absorb transient blips before surfacing errors).
 */
export async function withRetry<T>(
  operation: () => Promise<T>,
  options: RetryOptions = {}
): Promise<T> {
  const maxTries = Math.max(1, options.maxTries ?? 3);
  const waitMs = Math.max(100, options.waitBetweenTriesMs ?? 1200);

  let lastError: unknown;
  for (let attempt = 1; attempt <= maxTries; attempt++) {
    try {
      return await operation();
    } catch (error) {
      lastError = error;
      if (attempt < maxTries) {
        await new Promise((resolve) => setTimeout(resolve, waitMs * attempt));
      }
    }
  }
  throw lastError instanceof Error ? lastError : new Error("Operation failed after retries");
}
