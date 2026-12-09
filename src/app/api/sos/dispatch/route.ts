import { NextResponse } from "next/server";
import { z } from "zod";
import { generateSosMessageAction } from "@/features/emergency/actions";

const DispatchSchema = z.object({
  latitude: z.number().min(-90).max(90),
  longitude: z.number().min(-180).max(180),
  accuracyMeters: z.number().min(0).max(50000).optional(),
  customNote: z.string().max(140).optional(),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = DispatchSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { ok: false, error: "validation_error", message: "Invalid SOS coordinates." },
        { status: 400 }
      );
    }

    const res = await generateSosMessageAction(parsed.data);
    if (!res.success) {
      return NextResponse.json(
        { ok: false, error: res.error.code, message: res.error.message },
        { status: 400 }
      );
    }

    return NextResponse.json({
      ok: true,
      dispatchedAt: new Date().toISOString(),
      smsUri: res.data.smsUri,
      whatsappUrl: res.data.whatsappUrl,
    });
  } catch {
    return NextResponse.json(
      { ok: false, error: "dispatch_error", message: "Unable to process SOS dispatch." },
      { status: 500 }
    );
  }
}
