"use client";

import { useEffect } from "react";

/**
 * Registers HerRoute PWA Service Worker for offline survival in Indian transit routes
 */
export function ServiceWorkerRegister() {
  useEffect(() => {
    if (
      typeof window !== "undefined" &&
      "serviceWorker" in navigator
    ) {
      window.addEventListener("load", () => {
        navigator.serviceWorker
          .register("/sw.js")
          .then((registration) => {
            if (process.env.NODE_ENV === "development") {
              console.log("HerRoute SW registered:", registration.scope);
            }
          })
          .catch((error) => {
            console.warn("HerRoute SW registration notice:", error);
          });
      });
    }
  }, []);

  return null;
}
