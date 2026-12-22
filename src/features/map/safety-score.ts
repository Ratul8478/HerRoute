import type { NearbyResource, NearbySafetyReport } from "./types";

export interface AreaSafetyBreakdown {
  score: number; // 0.0 - 10.0
  /**
   * Neutral description of verified infrastructure coverage. Never labels an
   * area absolutely "safe" or "dangerous" — the score only reflects the
   * density of verified resources and community reports in the radius.
   */
  label: "Good verified coverage" | "Moderate verified coverage" | "Limited verified data";
  policeCount: number;
  medicalCount: number;
  transitCount: number;
  hazardCount: number;
}

/**
 * Computes a transparent 0-10 composite safety score for the current map radius
 * using nearby verified infrastructure (police, 24/7 medical, transit hubs) and
 * active community hazard reports.
 */
export function computeAreaSafetyScore(
  resources: NearbyResource[],
  reports: NearbySafetyReport[]
): AreaSafetyBreakdown {
  const policeCount = resources.filter(
    (r) => r.resourceType === "police_station" || r.resourceType === "women_help_desk"
  ).length;
  const medicalCount = resources.filter(
    (r) => r.resourceType === "hospital_24x7" || r.resourceType === "pharmacy_24x7"
  ).length;
  const transitCount = resources.filter((r) => r.resourceType === "transit_hub").length;
  const hazardCount = reports.length;

  const base = 6.2;
  const infraBoost =
    Math.min(policeCount, 3) * 0.75 +
    Math.min(medicalCount, 3) * 0.55 +
    Math.min(transitCount, 2) * 0.35;

  const hazardPenalty = reports.reduce((acc, r) => {
    const weight = r.severity >= 4 ? 0.65 : r.severity >= 3 ? 0.45 : 0.25;
    return acc + weight;
  }, 0);

  const raw = Math.max(1.5, Math.min(9.8, base + infraBoost - Math.min(hazardPenalty, 3.5)));
  const score = Math.round(raw * 10) / 10;

  const label: AreaSafetyBreakdown["label"] =
    score >= 7.8 ? "Good verified coverage" : score >= 5.8 ? "Moderate verified coverage" : "Limited verified data";

  return {
    score,
    label,
    policeCount,
    medicalCount,
    transitCount,
    hazardCount,
  };
}
