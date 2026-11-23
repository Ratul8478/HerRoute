"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import type { JourneyDestination, GuardianStatus, JourneyState } from "./types";
import { calculateHaversineDistance } from "@/lib/geo/haversine";

export function useJourneyGuardian() {
  const [status, setStatus] = useState<GuardianStatus>("idle");
  const [destination, setDestination] = useState<JourneyDestination | null>(null);
  const [currentCoords, setCurrentCoords] = useState<{ latitude: number; longitude: number } | null>(null);
  const [distanceRemainingMeters, setDistanceRemainingMeters] = useState<number | null>(null);
  const [speedKmh, setSpeedKmh] = useState<number | null>(null);
  const [elapsedSeconds, setElapsedSeconds] = useState<number>(0);
  const [etaMinutes, setEtaMinutes] = useState<number | null>(null);
  const [countdownSeconds, setCountdownSeconds] = useState<number>(120);
  const [alertReason, setAlertReason] = useState<string | null>(null);

  const watchIdRef = useRef<number | null>(null);
  const timerIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const countdownIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const previousDistanceRef = useRef<number | null>(null);
  const initialDistanceRef = useRef<number | null>(null);

  const startJourney = useCallback((dest: JourneyDestination) => {
    setDestination(dest);
    setStatus("monitoring");
    setElapsedSeconds(0);
    setAlertReason(null);
    setCountdownSeconds(120);

    // Start elapsed journey timer
    if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
    timerIntervalRef.current = setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);

    // Start live GPS tracking
    if (typeof window !== "undefined" && "geolocation" in navigator) {
      if (watchIdRef.current !== null) {
        navigator.geolocation.clearWatch(watchIdRef.current);
      }

      watchIdRef.current = navigator.geolocation.watchPosition(
        (pos) => {
          const lat = pos.coords.latitude;
          const lng = pos.coords.longitude;
          setCurrentCoords({ latitude: lat, longitude: lng });

          // Speed in km/h
          const speed = pos.coords.speed != null && pos.coords.speed >= 0
            ? Math.round(pos.coords.speed * 3.6)
            : 0;
          setSpeedKmh(speed);

          // Distance remaining
          const dist = calculateHaversineDistance(lat, lng, dest.latitude, dest.longitude);
          setDistanceRemainingMeters(dist);

          if (initialDistanceRef.current === null) {
            initialDistanceRef.current = dist;
            previousDistanceRef.current = dist;
          }

          // ETA calculation
          if (speed > 5) {
            const etaMin = Math.round((dist / (speed * 1000)) * 60);
            setEtaMinutes(Math.max(1, etaMin));
          } else {
            // Rough 30 km/h city average fallback
            const estMin = Math.round((dist / 30000) * 60);
            setEtaMinutes(Math.max(1, estMin));
          }

          // Deviance check: If distance from destination increased by > 3000m compared to previous check
          if (previousDistanceRef.current !== null && dist > previousDistanceRef.current + 3000) {
            triggerDevianceAlert("Significant route deviation detected: Moving away from your designated destination.");
          }
          previousDistanceRef.current = dist;
        },
        (err) => {
          console.warn("Guardian GPS warning:", err.message);
        },
        { enableHighAccuracy: true, maximumAge: 10000, timeout: 15000 }
      );
    }
  }, []);

  const triggerDevianceAlert = (reason: string) => {
    setStatus((prev) => {
      if (prev === "monitoring") {
        setAlertReason(reason);
        setCountdownSeconds(120);

        if (countdownIntervalRef.current) clearInterval(countdownIntervalRef.current);
        countdownIntervalRef.current = setInterval(() => {
          setCountdownSeconds((c) => {
            if (c <= 1) {
              if (countdownIntervalRef.current) clearInterval(countdownIntervalRef.current);
              setStatus("escalated");
              return 0;
            }
            return c - 1;
          });
        }, 1000);

        return "caution_warning";
      }
      return prev;
    });
  };

  const confirmSafe = () => {
    if (countdownIntervalRef.current) {
      clearInterval(countdownIntervalRef.current);
      countdownIntervalRef.current = null;
    }
    setStatus("monitoring");
    setAlertReason(null);
    setCountdownSeconds(120);
  };

  const endJourney = useCallback(() => {
    if (watchIdRef.current !== null && typeof window !== "undefined") {
      navigator.geolocation.clearWatch(watchIdRef.current);
      watchIdRef.current = null;
    }
    if (timerIntervalRef.current) {
      clearInterval(timerIntervalRef.current);
      timerIntervalRef.current = null;
    }
    if (countdownIntervalRef.current) {
      clearInterval(countdownIntervalRef.current);
      countdownIntervalRef.current = null;
    }
    setStatus("idle");
    setDestination(null);
    setDistanceRemainingMeters(null);
    setSpeedKmh(null);
    setElapsedSeconds(0);
    setEtaMinutes(null);
    setAlertReason(null);
    initialDistanceRef.current = null;
    previousDistanceRef.current = null;
  }, []);

  useEffect(() => {
    return () => {
      endJourney();
    };
  }, [endJourney]);

  return {
    state: {
      status,
      destination,
      currentCoords,
      distanceRemainingMeters,
      speedKmh,
      elapsedSeconds,
      etaMinutes,
      countdownSeconds,
      alertReason,
    } as JourneyState,
    startJourney,
    confirmSafe,
    endJourney,
    triggerDevianceAlert,
  };
}
