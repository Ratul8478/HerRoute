import { createClient } from "@/lib/supabase/server";
import { VERIFIED_SAFETY_REPORTS } from "@/features/map/seedData";
import type { SafetyReportItem, ReportFlagItem } from "./types";

function buildInitialReports(): SafetyReportItem[] {
  return VERIFIED_SAFETY_REPORTS.map((r, idx) => ({
    id: r.id.startsWith("rep-")
      ? `10000000-0000-0000-0000-00000000000${idx + 1}`
      : r.id,
    userId: "00000000-0000-0000-0000-000000000001",
    destinationId: null,
    category: r.category,
    severity: Math.min(Math.max(r.severity, 1), 5) as 1 | 2 | 3 | 4 | 5,
    title: r.title,
    description: r.description,
    latitude: r.latitude,
    longitude: r.longitude,
    isVerified: r.isVerified,
    status: "approved",
    upvotesCount: 3 + idx * 2,
    flagsCount: 0,
    createdAt: r.createdAt,
    updatedAt: r.createdAt,
  }));
}

export let mockReportsStore: SafetyReportItem[] = buildInitialReports();
export let mockFlagsStore: ReportFlagItem[] = [];
export let mockUpvotesStore = new Set<string>(); // `${reportId}:${userId}`

export function resetMockReportsStore(): void {
  mockReportsStore = buildInitialReports();
  mockFlagsStore = [];
  mockUpvotesStore = new Set<string>();
}

export function setMockFlagsStore(flags: ReportFlagItem[]): void {
  mockFlagsStore = flags;
}

export async function fetchAllReportsInternal(
  useSupabase: boolean
): Promise<SafetyReportItem[]> {
  if (useSupabase) {
    try {
      const supabase = await createClient();
      const { data, error } = await supabase
        .from("safety_reports")
        .select("*")
        .order("created_at", { ascending: false });

      if (!error && data && data.length > 0) {
        return data.map((d) => ({
          id: d.id,
          userId: d.user_id,
          destinationId: d.destination_id,
          category: d.category,
          severity: d.severity as 1 | 2 | 3 | 4 | 5,
          title: d.title,
          description: d.description,
          // Coordinates are stored as PostGIS POINT and not parsed here; use the
          // Kolkata fallback centre (same default the previous code fell back to).
          latitude: 22.5726,
          longitude: 88.3639,
          isVerified: d.is_verified,
          status: d.status,
          upvotesCount: d.upvotes_count,
          flagsCount: 0,
          createdAt: d.created_at,
          updatedAt: d.updated_at,
        }));
      }
    } catch {
      // Fallback
    }
  }
  return [...mockReportsStore];
}

export async function updateReportStatusInternal(
  reportId: string,
  status: "pending" | "approved" | "rejected" | "quarantined",
  isVerified: boolean,
  useSupabase: boolean
): Promise<boolean> {
  if (useSupabase) {
    try {
      const supabase = await createClient();
      await supabase
        .from("safety_reports")
        .update({
          status,
          is_verified: isVerified,
          updated_at: new Date().toISOString(),
        })
        .eq("id", reportId);
    } catch {
      // Fallback
    }
  }

  const found = mockReportsStore.find((r) => r.id === reportId);
  if (found) {
    found.status = status;
    found.isVerified = isVerified;
    found.updatedAt = new Date().toISOString();
    return true;
  }
  return false;
}
