import { NextResponse } from "next/server";
import { z } from "zod";
import { recordLocationTelemetry } from "@/lib/geo/tower-telemetry";

const TelemetryPayloadSchema = z.object({
  latitude: z.number().min(-90).max(90),
  longitude: z.number().min(-180).max(180),
  accuracyMeters: z.number().min(0).max(50000).optional(),
  mcc: z.number().int().min(100).max(999).optional(),
  mnc: z.number().int().min(0).max(999).optional(),
  lac: z.number().int().min(0).optional(),
  cellId: z.number().int().min(0).optional(),
  source: z.enum(["sos_dispatch", "journey_guardian", "background_ping"]).optional(),
});

export async function POST(request: Request) {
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
    return NextResponse.json({
      ok: true,
      id: record.id,
      trackedAt: record.trackedAt,
    });
  } catch {
    return NextResponse.json(
      { ok: false, error: "telemetry_error", message: "Failed to record location telemetry." },
      { status: 500 }
    );
  }
}
