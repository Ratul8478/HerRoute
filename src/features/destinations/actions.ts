"use server";

import { createClient } from "@/lib/supabase/server";
import { CURATED_DESTINATIONS } from "./seedData";
import type { ActionResult } from "@/types/actions";
import type { DestinationSummary, DestinationDetail } from "./types";

/**
 * Fetches all destinations matching optional search query or state filter.
 */
export async function getDestinations(
  searchQuery?: string,
  stateFilter?: string,
  regionFilter?: string
): Promise<ActionResult<DestinationSummary[]>> {
  try {
    const supabase = await createClient();

    let query = supabase
      .from("destinations")
      .select("id, name, state, country, overview_text, last_verified_at");

    if (stateFilter && stateFilter !== "all" && stateFilter !== "All") {
      query = query.eq("state", stateFilter);
    }

    if (searchQuery && searchQuery.trim().length > 0) {
      query = query.ilike("name", `%${searchQuery.trim()}%`);
    }

    const { data, error } = await query;

    if (!error && data && data.length > 0) {
      // Map database rows and augment with curated safety intelligence scores
      let summaries: DestinationSummary[] = data.map((row) => {
        const curated = CURATED_DESTINATIONS.find((d) => d.name.toLowerCase() === row.name.toLowerCase());
        const slug = curated ? curated.slug : row.name.toLowerCase().replace(/\s+/g, "-");

        return {
          id: row.id,
          name: row.name,
          slug,
          state: row.state,
          region: curated?.region,
          country: row.country,
          latitude: curated ? curated.latitude : 20.5937,
          longitude: curated ? curated.longitude : 78.9629,
          overviewText: row.overview_text,
          safetyScore: curated ? curated.safetyScore : 8.5,
          nightLightingScore: curated ? curated.nightLightingScore : 8.0,
          soloTravelRating: curated ? curated.soloTravelRating : 8.8,
          transitReliability: curated ? curated.transitReliability : 8.5,
          verifiedResourcesCount: curated ? curated.verifiedResourcesCount : 2,
          lastVerifiedAt: row.last_verified_at,
        };
      });

      if (regionFilter && regionFilter !== "All" && regionFilter !== "all") {
        summaries = summaries.filter((s) => s.region?.toLowerCase() === regionFilter.toLowerCase());
      }

      return { success: true, data: summaries };
    }
  } catch {
    // Fallback to seed data
  }

  // Resilient fallback with filtering
  let results = [...CURATED_DESTINATIONS];

  if (regionFilter && regionFilter !== "All" && regionFilter !== "all") {
    results = results.filter((d) => d.region?.toLowerCase() === regionFilter.toLowerCase());
  }

  if (stateFilter && stateFilter !== "All" && stateFilter !== "all") {
    results = results.filter((d) => d.state.toLowerCase() === stateFilter.toLowerCase());
  }

  if (searchQuery && searchQuery.trim().length > 0) {
    const q = searchQuery.toLowerCase().trim();
    results = results.filter(
      (d) =>
        d.name.toLowerCase().includes(q) ||
        d.state.toLowerCase().includes(q) ||
        (d.region && d.region.toLowerCase().includes(q)) ||
        d.overviewText.toLowerCase().includes(q)
    );
  }

  const summaries: DestinationSummary[] = results.map((d) => ({
    id: d.id,
    name: d.name,
    slug: d.slug,
    state: d.state,
    region: d.region,
    country: d.country,
    latitude: d.latitude,
    longitude: d.longitude,
    overviewText: d.overviewText,
    safetyScore: d.safetyScore,
    nightLightingScore: d.nightLightingScore,
    soloTravelRating: d.soloTravelRating,
    transitReliability: d.transitReliability,
    verifiedResourcesCount: d.verifiedResourcesCount,
    lastVerifiedAt: d.lastVerifiedAt,
  }));

  return { success: true, data: summaries };
}

/**
 * Fetches full destination safety dossier by URL slug.
 */
export async function getDestinationBySlug(slug: string): Promise<ActionResult<DestinationDetail>> {
  if (!slug || slug.trim().length === 0) {
    return {
      success: false,
      error: {
        code: "VALIDATION_FAILED",
        message: "Invalid destination identifier.",
      },
    };
  }

  const normalized = slug.trim().toLowerCase();
  const matched = CURATED_DESTINATIONS.find((d) => d.slug === normalized);

  if (!matched) {
    return {
      success: false,
      error: {
        code: "NOT_FOUND",
        message: `Destination '${slug}' not found in directory.`,
      },
    };
  }

  return { success: true, data: matched };
}
