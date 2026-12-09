"use client";

import { useEffect } from "react";
import { Capacitor } from "@capacitor/core";
import { App } from "@capacitor/app";
import { StatusBar, Style } from "@capacitor/status-bar";

/**
 * Lightweight native bridge active only inside Capacitor Android/iOS WebViews.
 * Preserves 100% of existing web UI while wiring hardware back button and status bar.
 */
export function CapacitorBridge() {
  useEffect(() => {
    if (typeof window === "undefined" || !Capacitor.isNativePlatform()) {
      return;
    }

    if (Capacitor.getPlatform() === "android") {
      void StatusBar.setStyle({ style: Style.Light }).catch(() => {});
      void StatusBar.setBackgroundColor({ color: "#0E4D52" }).catch(() => {});
    }

    let listenerHandle: { remove: () => Promise<void> } | null = null;
    void App.addListener("backButton", ({ canGoBack }) => {
      if (canGoBack) {
        window.history.back();
      } else {
        void App.exitApp();
      }
    }).then((handle) => {
      listenerHandle = handle;
    });

    return () => {
      if (listenerHandle) {
        void listenerHandle.remove();
      }
    };
  }, []);

  return null;
}
