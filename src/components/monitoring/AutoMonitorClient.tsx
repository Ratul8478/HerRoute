"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

function detectDevice(): "mobile" | "desktop" {
  if (typeof window === "undefined") return "desktop";
  return window.innerWidth < 768 ? "mobile" : "desktop";
}

function sendMonitorBeacon(payload: {
  type: "pageview" | "action" | "error" | "unhandledrejection";
  route: string;
  message?: string;
}) {
  try {
    const body = JSON.stringify({
      ...payload,
      device: detectDevice(),
    });
    if (typeof navigator !== "undefined" && navigator.sendBeacon) {
      navigator.sendBeacon(
        "/api/monitoring",
        new Blob([body], { type: "application/json" })
      );
      return;
    }
    void fetch("/api/monitoring", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body,
      keepalive: true,
    });
  } catch {
    // Non-blocking: monitoring must never crash the user UI
  }
}

/**
 * 24x7 client-side usage & error monitor.
 * Tracks pageviews and catches runtime errors/rejections across both Laptop & Mobile.
 */
export function AutoMonitorClient() {
  const pathname = usePathname() || "/";

  useEffect(() => {
    sendMonitorBeacon({ type: "pageview", route: pathname });
  }, [pathname]);

  useEffect(() => {
    const onError = (event: ErrorEvent) => {
      sendMonitorBeacon({
        type: "error",
        route: window.location.pathname,
        message: event.message || "Unhandled window error",
      });
    };

    const onRejection = (event: PromiseRejectionEvent) => {
      const msg =
        event.reason instanceof Error
          ? event.reason.message
          : String(event.reason || "Unhandled promise rejection");
      sendMonitorBeacon({
        type: "unhandledrejection",
        route: window.location.pathname,
        message: msg,
      });
    };

    window.addEventListener("error", onError);
    window.addEventListener("unhandledrejection", onRejection);
    return () => {
      window.removeEventListener("error", onError);
      window.removeEventListener("unhandledrejection", onRejection);
    };
  }, []);

  return null;
}
