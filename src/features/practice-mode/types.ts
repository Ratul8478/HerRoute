/**
 * HerRoute — Practice Mode Types
 * Safe sandbox for users to try SOS, journey tracking, and evidence
 * collection without triggering real alerts or sharing location.
 */

export type PracticeModeFeature = "sos" | "journey" | "evidence" | "guardian";

export interface PracticeSession {
  id: string;
  feature: PracticeModeFeature;
  startedAt: string;
  completedAt: string | null;
  actionsTaken: number;
  completed: boolean;
}

export interface PracticeModeState {
  enabled: boolean;
  currentSession: PracticeSession | null;
  completedFeatures: PracticeModeFeature[];
}

export interface PracticeActionResult {
  success: boolean;
  message: string;
  nextStep?: string;
}
