import { NextResponse } from "next/server";
import { z } from "zod";
import {
  getMonitoringSnapshot,
  recordMonitoringEvent,
} from "@/lib/monitoring/self-heal";
import { recordLatencyMetric } from "@/lib/observability/logger";

const MonitorEventSchema = z.object({
  type: z.enum(["pageview", "action", "error", "unhandledrejection"]),
  route: z.string().min(1).max(256),
  device: z.enum(["mobile", "desktop"]),
  message: z.string().max(500).optional(),
});

export async function GET() {
  return NextResponse.json(getMonitoringSnapshot());
}

export async function POST(request: Request) {
  const start = Date.now();
  try {
    const body = await request.json();
    const parsed = MonitorEventSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { ok: false, error: "validation_error" },
        { status: 400 }
      );
    }

    const result = recordMonitoringEvent(parsed.data);
    recordLatencyMetric("/api/monitoring", Date.now() - start);

    return NextResponse.json({
      ok: true,
      eventId: result.event.id,
      autoHealed: Boolean(result.autoHeal),
      autoHeal: result.autoHeal ?? null,
    });
  } catch {
    return NextResponse.json(
      { ok: false, error: "monitoring_error" },
      { status: 500 }
    );
  }
}
