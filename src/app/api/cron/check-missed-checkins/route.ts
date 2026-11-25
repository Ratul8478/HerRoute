import { NextResponse } from "next/server";
import { triggerEscalationCheck } from "@/features/checkins/escalation";
import { timingSafeEqualString } from "@/lib/security/crypto";

export async function GET(request: Request) {
  return handleCronExecution(request);
}

export async function POST(request: Request) {
  return handleCronExecution(request);
}

async function handleCronExecution(request: Request) {
  const authHeader = request.headers.get("authorization") || "";
  const cronSecret = process.env.CRON_SECRET?.trim();

  // Fail closed whenever outside test environment if CRON_SECRET is missing
  if (!cronSecret) {
    if (process.env.NODE_ENV !== "test") {
      console.error("Security Alert: CRON_SECRET is not configured.");
      return NextResponse.json(
        { success: false, error: "Cron execution disabled: CRON_SECRET is not configured." },
        { status: 403 }
      );
    }
  } else {
    const expectedAuth = `Bearer ${cronSecret}`;
    if (!timingSafeEqualString(authHeader, expectedAuth)) {
      return NextResponse.json(
        { success: false, error: "Unauthorized cron execution request." },
        { status: 401 }
      );
    }
  }

  try {
    const result = await triggerEscalationCheck();

    // Never leak PII / emergency phone numbers in HTTP cron JSON response
    return NextResponse.json({
      success: true,
      timestamp: new Date().toISOString(),
      processed: result.processed,
      escalatedCount: result.escalatedCount,
      alertsDispatchedCount: result.alertsDispatched.length,
    });
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : "Internal Cron Error",
      },
      { status: 500 }
    );
  }
}
