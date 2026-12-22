import { NextResponse } from "next/server";
import { z } from "zod";
import { generateSosMessageAction } from "@/features/emergency/actions";
import { checkRateLimit } from "@/lib/security/rate-limit";
import { inspectUserText } from "@/lib/security/spam-guard";

const DispatchSchema = z.object({
  latitude: z.number().min(-90).max(90),
  longitude: z.number().min(-180).max(180),
  accuracyMeters: z.number().min(0).max(50000).optional(),
  customNote: z.string().max(140).optional(),
});

function getClientKey(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  return (forwarded?.split(",")[0] || "local").trim();
}

export async function POST(request: Request) {
  const rate = checkRateLimit(`api:sos:${getClientKey(request)}`, 10, 15 * 60 * 1000);
  if (!rate.allowed) {
    return NextResponse.json(
      { ok: false, error: "rate_limited", message: "Too many SOS dispatch requests." },
      { status: 429, headers: { "Retry-After": String(rate.retryAfterSeconds) } }
    );
  }

  try {
    const body = await request.json();
    const parsed = DispatchSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { ok: false, error: "validation_error", message: "Invalid SOS coordinates." },
        { status: 400 }
      );
    }

    if (parsed.data.customNote) {
      const check = inspectUserText(parsed.data.customNote);
      if (!check.safe) {
        return NextResponse.json(
          { ok: false, error: check.reason, message: "Blocked unsafe or spam content." },
          { status: 400 }
        );
      }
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
