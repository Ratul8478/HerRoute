/**
 * Open Redirect Prevention (CWE-601).
 * Ensures that redirect destination URLs are strictly internal, relative paths.
 */
export function sanitizeRedirectUrl(
  target: string | null | undefined,
  fallback = "/dashboard"
): string {
  if (!target || typeof target !== "string") {
    return fallback;
  }

  const trimmed = target.trim();

  // Must begin with a single '/'
  // Must NOT begin with '//' (protocol-relative URL leading to external domain)
  // Must NOT begin with '/\' (Windows path normalization evasion in some browsers)
  // Must NOT contain colon ':' (prevents scheme exploitation e.g. javascript:, data:, https:)
  // Must NOT contain control characters (\r, \n, \t, \0)
  if (
    !trimmed.startsWith("/") ||
    trimmed.startsWith("//") ||
    trimmed.startsWith("/\\") ||
    trimmed.includes(":") ||
    /[\r\n\t\0]/.test(trimmed)
  ) {
    return fallback;
  }

  return trimmed;
}
