import { NextResponse } from "next/server";

export async function GET() {
  return NextResponse.json({
    status: "ok",
    service: "herroute",
    defaultRegion: "IN-WB-KOL",
    timestamp: new Date().toISOString(),
  });
}
