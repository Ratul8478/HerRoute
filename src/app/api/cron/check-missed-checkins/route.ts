import { NextResponse } from "next/server";
import { triggerEscalationCheck } from "@/features/checkins/actions";

export async function GET(request: Request) {
  return handleCronExecution(request);
}

export async function POST(request: Request) {
  return handleCronExecution(request);
}

async function handleCronExecution(request: Request) {
  // Authorization verification
  const authHeader = request.headers.get("authorization");
  const cronSecret = process.env.CRON_SECRET;

  if (cronSecret && authHeader !== `Bearer ${cronSecret}`) {
    return NextResponse.json(
      { success: false, error: "Unauthorized cron execution request." },
      { status: 401 }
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
