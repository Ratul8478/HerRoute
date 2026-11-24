import { NextResponse } from "next/server";
import { triggerEscalationCheck } from "@/features/checkins/actions";
import { timingSafeEqualString } from "@/lib/security/crypto";

export async function GET(request: Request) {
  return handleCronExecution(request);
}

export async function POST(request: Request) {
  return handleCronExecution(request);
}

async function handleCronExecution(request: Request) {
  const authHeader = request.headers.get("authorization") || "";
  const cronSecret = process.env.CRON_SECRET;

  // If a CRON_SECRET is configured, enforce constant-time bearer authentication
  if (cronSecret) {
    const expectedAuth = `Bearer ${cronSecret}`;
    if (!timingSafeEqualString(authHeader, expectedAuth)) {
      return NextResponse.json(
        { success: false, error: "Unauthorized cron execution request." },
        { status: 401 }
      );
    }
  } else if (process.env.NODE_ENV === "production") {
    // In strict production, prevent unauthenticated invocation
    console.error("Security Alert: CRON_SECRET is not configured in production environment.");
    return NextResponse.json(
      { success: false, error: "Cron execution disabled: secret missing in production." },
      { status: 403 }
    );
  }

  try {
    const result = await triggerEscalationCheck();

    return NextResponse.json({
      success: true,
      timestamp: new Date().toISOString(),
      processed: result.processed,
      escalatedCount: result.escalatedCount,
      alertsDispatchedCount: result.alertsDispatched.length,
      alerts: result.alertsDispatched,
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
