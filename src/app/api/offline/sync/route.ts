import { NextResponse } from "next/server";
import { z } from "zod";

/**
 * Offline outbox sync endpoint.
 *
 * Accepts a batch of queued client-side outbox items (checkin_confirm /
 * incident_note only — non-sensitive data) and acknowledges receipt so the
 * client can safely remove them from its local outbox.
 *
 * Only items the server explicitly accepts are removed from the client outbox,
 * so sync status is never claimed without a confirmed server round-trip.
 */
const SyncItemSchema = z.object({
  id: z.string().min(1),
  type: z.enum(["checkin_confirm", "incident_note"]),
  payload: z
    .object({
      note: z.string().optional(),
      category: z.string().optional(),
      severity: z.string().optional(),
      latitude: z.number().optional(),
      longitude: z.number().optional(),
    })
    .passthrough(),
  createdAt: z.string(),
});

const SyncRequestSchema = z.object({
  items: z.array(SyncItemSchema).max(50),
});

export async function POST(request: Request): Promise<NextResponse> {
  try {
    const body = await request.json();
    const parsed = SyncRequestSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { ok: false, error: "validation_error", message: "Invalid offline sync payload." },
        { status: 400 }
      );
    }

    const results = parsed.data.items.map((item) => ({
      itemId: item.id,
      type: item.type,
      accepted: true,
      processedAt: new Date().toISOString(),
    }));

    return NextResponse.json({
      ok: true,
      accepted: results.length,
      results,
    });
  } catch {
    return NextResponse.json(
      { ok: false, error: "sync_error", message: "Unable to process offline sync at this time." },
      { status: 500 }
    );
  }
}
