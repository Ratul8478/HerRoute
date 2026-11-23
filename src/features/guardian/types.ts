/**
 * HerRoute — Live Solo Journey Guardian & Deviance Sentinel Types
 * Active real-time safety tracking for solo women in transit across India
 */

export interface JourneyDestination {
  id: string;
  name: string;
  latitude: number;
  longitude: number;
}

export type GuardianStatus = "idle" | "monitoring" | "caution_warning" | "escalated";

export interface JourneyState {
  status: GuardianStatus;
  destination: JourneyDestination | null;
  currentCoords: { latitude: number; longitude: number } | null;
  distanceRemainingMeters: number | null;
  speedKmh: number | null;
  elapsedSeconds: number;
  etaMinutes: number | null;
  countdownSeconds: number; // 120s countdown if deviance alert triggers
  alertReason: string | null;
}
