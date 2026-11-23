"use client";

import { useState, useEffect, useCallback } from "react";

interface BatteryManager extends EventTarget {
  charging: boolean;
  chargingTime: number;
  dischargingTime: number;
  level: number;
  addEventListener(type: string, listener: EventListenerOrEventListenerObject): void;
  removeEventListener(type: string, listener: EventListenerOrEventListenerObject): void;
}

interface NavigatorWithBattery extends Navigator {
  getBattery?: () => Promise<BatteryManager>;
}

export interface BatterySafetyState {
  batteryLevel: number | null; // 0.0 to 1.0
  isLowBattery: boolean; // < 20%
  isCharging: boolean;
  getOptimizedGeoOptions: () => PositionOptions;
}

/**
 * Battery-conscious GPS tuning for real-world travel survival.
 * Continuous high-precision GPS locks quickly drain device battery.
 * When a solo traveler's battery drops below 20%, switch to power-conserving
 * network/cell triangulation and extended coordinate cache TTL.
 */
export function useBatteryAwareLocation(): BatterySafetyState {
  const [batteryLevel, setBatteryLevel] = useState<number | null>(null);
  const [isCharging, setIsCharging] = useState<boolean>(true);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const nav = navigator as NavigatorWithBattery;
    if (!nav.getBattery) return;

    let batteryManager: BatteryManager | null = null;

    nav.getBattery().then((bm) => {
      batteryManager = bm;
      setBatteryLevel(bm.level);
      setIsCharging(bm.charging);

      const updateBattery = () => {
        setBatteryLevel(bm.level);
        setIsCharging(bm.charging);
      };

      bm.addEventListener("levelchange", updateBattery);
      bm.addEventListener("chargingchange", updateBattery);
    }).catch(() => {
      // Battery API unavailable; keep safe defaults
    });

    return () => {
      if (batteryManager) {
        // Battery cleanup if supported
      }
    };
  }, []);

  const isLowBattery = batteryLevel !== null && batteryLevel <= 0.20 && !isCharging;

  const getOptimizedGeoOptions = useCallback((): PositionOptions => {
    if (isLowBattery) {
      // Power-saver configuration: coarse location, 2-minute cache
      return {
        enableHighAccuracy: false,
        timeout: 15000,
        maximumAge: 120000,
      };
    }

    // Standard high-accuracy configuration
    return {
      enableHighAccuracy: true,
      timeout: 10000,
      maximumAge: 15000,
    };
  }, [isLowBattery]);

  return {
    batteryLevel,
    isLowBattery,
    isCharging,
    getOptimizedGeoOptions,
  };
}
