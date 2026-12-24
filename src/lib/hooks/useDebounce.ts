"use client";

import { useEffect, useState } from "react";

/**
 * Debounces a rapidly changing value (e.g. search input) so API requests
 * only fire after the user pauses typing.
 */
export function useDebounce<T>(value: T, delayMs = 300): T {
  const [debounced, setDebounced] = useState<T>(value);

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delayMs);
    return () => clearTimeout(timer);
  }, [value, delayMs]);

  return debounced;
}
