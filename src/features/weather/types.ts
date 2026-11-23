export type IMDAlertLevel = "green" | "yellow" | "orange" | "red";

export type WeatherHazardType =
  | "monsoon_flood"
  | "landslide_ghat"
  | "dense_fog"
  | "cyclone_coastal"
  | "extreme_heatwave";

export type TransitMode =
  | "auto_rickshaw"
  | "cab"
  | "night_bus"
  | "metro_train"
  | "walking";

export interface WeatherHotspot {
  id: string;
  region: string;
  state: string;
  locationName: string;
  hazardType: WeatherHazardType;
  typicalSeason: string;
  alertLevel: IMDAlertLevel;
  criticalVulnerability: string;
  soloFemaleAdvice: string;
  alternativeSafeRoute: string;
  emergencyHelpline: string;
}

export interface WeatherSurvivalRule {
  id: string;
  title: string;
  scenario: string;
  rule: string;
  rationale: string;
  urgency: "critical" | "warning" | "advisory";
}

export interface WeatherRiskAssessmentInput {
  region: string;
  hazardType: WeatherHazardType;
  transitMode: TransitMode;
  timeOfDay: "daylight" | "late_night" | "early_morning";
  hasCompanion: boolean;
}

export interface WeatherRiskScoreResult {
  score: number; // 0 to 100
  riskTier: "low" | "moderate" | "high" | "critical";
  primaryWarning: string;
  mitigationSteps: string[];
}
