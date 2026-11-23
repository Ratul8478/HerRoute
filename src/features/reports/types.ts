import type { SafetyCategory } from "@/types/database.types";

export type ReportStatus = "pending" | "approved" | "rejected" | "quarantined";

export type FlagReason =
  | "misinformation"
  | "abusive_language"
  | "spam"
  | "privacy_violation"
  | "outdated";

export interface SafetyReportItem {
  id: string;
  userId: string;
  destinationId?: string | null;
  category: SafetyCategory;
  severity: 1 | 2 | 3 | 4 | 5;
  title: string;
  description: string;
  latitude: number;
  longitude: number;
  isVerified: boolean;
  status: ReportStatus;
  upvotesCount: number;
  flagsCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface ReportFlagItem {
  id: string;
  reportId: string;
  flaggerId: string;
  reason: FlagReason;
  notes?: string | null;
  createdAt: string;
}

export interface SafetyReportsFeedResult {
  reports: SafetyReportItem[];
  totalCount: number;
}
