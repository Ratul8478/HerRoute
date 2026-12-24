import { NextResponse } from "next/server";
import { z } from "zod";
import { recordLocationTelemetry, getRecentTelemetry } from "@/lib/geo/tower-telemetry";
import { checkRateLimit } from "@/lib/security/rate-limit";
import {
  isCassandraConfigured,
  insertLiveTrackPing,
  getLiveTrackHistory,
} from "@/lib/db/cassandra";

const TelemetryPayloadSchema = z.object({
  userId: z.string().min(1).max(128).optional(),
  journeyId: z.string().min(1).max(128).optional(),
  latitude: z.number().min(-90).max(90),
  longitude: z.number().min(-180).max(180),
  accuracyMeters: z.number().min(0).max(50000).optional(),
  mcc: z.number().int().min(100).max(999).optional(),
  mnc: z.number().int().min(0).max(999).optional(),
  lac: z.number().int().min(0).optional(),
  cellId: z.number().int().min(0).optional(),
  source: z.enum(["sos_dispatch", "journey_guardian", "background_ping"]).optional(),
});

function getClientKey(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  return (forwarded?.split(",")[0] || "local").trim();
}

/**
 * High-write live tracking ingestion.
 * Persists time-series pings to Apache Cassandra when configured.
 */
export async function POST(request: Request) {
  const rate = checkRateLimit(`api:telemetry:${getClientKey(request)}`, 60, 60 * 1000);
  if (!rate.allowed) {
    return NextResponse.json(
      { ok: false, error: "rate_limited", message: "Too many telemetry requests." },
      { status: 429, headers: { "Retry-After": String(rate.retryAfterSeconds) } }
    );
  }

  try {
    const body = await request.json();
    const parsed = TelemetryPayloadSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { ok: false, error: "validation_error", message: "Invalid telemetry coordinates." },
        { status: 400 }
      );
    }

    const record = recordLocationTelemetry(parsed.data);
    let storedIn: "cassandra" | "memory_buffer" = "memory_buffer";

    if (isCassandraConfigured()) {
      await insertLiveTrackPing({
        userId: parsed.data.userId ?? getClientKey(request),
        journeyId: parsed.data.journeyId,
        trackedAt: record.trackedAt,
        latitude: parsed.data.latitude,
        longitude: parsed.data.longitude,
        accuracyMeters: parsed.data.accuracyMeters,
        mcc: parsed.data.mcc,
        mnc: parsed.data.mnc,
        lac: parsed.data.lac,
        cellId: parsed.data.cellId,
        source: parsed.data.source,
      });
      storedIn = "cassandra";
    }

    return NextResponse.json({
      ok: true,
      id: record.id,
      trackedAt: record.trackedAt,
      storedIn,
    });
  } catch {
    return NextResponse.json(
      { ok: false, error: "telemetry_error", message: "Failed to record location telemetry." },
      { status: 500 }
    );
  }
}

/**
 * Reads live tracking history from Apache Cassandra (when configured).
 */
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const userId = searchParams.get("userId")?.trim();
  const limitRaw = Number.parseInt(searchParams.get("limit") || "50", 10);
  const limit = Number.isFinite(limitRaw) ? Math.min(Math.max(limitRaw, 1), 200) : 50;

  try {
    if (isCassandraConfigured() && userId) {
      const pings = await getLiveTrackHistory(userId, limit);
      return NextResponse.json({
        ok: true,
        source: "cassandra",
        count: pings.length,
        pings,
      });
    }

    const pings = getRecentTelemetry(limit);
    return NextResponse.json({
      ok: true,
      source: "memory_buffer",
      count: pings.length,
      pings,
    });
  } catch {
    return NextResponse.json(
      { ok: false, error: "cassandra_read_error", message: "Failed to read live track history." },
      { status: 500 }
    );
  }
}
