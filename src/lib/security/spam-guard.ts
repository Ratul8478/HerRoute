export interface TextInspectionResult {
  safe: boolean;
  reason?: "sqli_pattern" | "xss_pattern" | "spam_url_flood" | "spam_repetition";
}

const SQLI_REGEX =
  /(\b(union\s+select|drop\s+table|delete\s+from|insert\s+into|update\s+\w+\s+set)\b|--\s|;\s*drop\b|'\s*or\s+'?1'?\s*=\s*'?1)/i;

const XSS_REGEX = /(<script\b|javascript:|onerror\s*=|onload\s*=|<iframe\b)/i;

const URL_REGEX = /https?:\/\/\S+/gi;

const REPETITION_REGEX = /(.)\1{9,}/;

/**
 * Lightweight guard against SQLi/XSS payloads, URL flooding, and repetitive spam.
 */
export function inspectUserText(input: string): TextInspectionResult {
  const text = input.trim();
  if (!text) return { safe: true };

  if (SQLI_REGEX.test(text)) {
    return { safe: false, reason: "sqli_pattern" };
  }
  if (XSS_REGEX.test(text)) {
    return { safe: false, reason: "xss_pattern" };
  }
  const urls = text.match(URL_REGEX);
  if (urls && urls.length >= 3) {
    return { safe: false, reason: "spam_url_flood" };
  }
  if (REPETITION_REGEX.test(text)) {
    return { safe: false, reason: "spam_repetition" };
  }

  return { safe: true };
}
