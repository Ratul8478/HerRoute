import { NextResponse } from "next/server";
import {
  getDatabaseReadiness,
  pingRedis,
  pingElasticsearch,
  pingMongoDB,
  pingPostgres,
  pingCassandra,
  pingQdrant,
} from "@/lib/db";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const probe = searchParams.get("probe") === "1";

  const databases = getDatabaseReadiness();

  if (!probe) {
    return NextResponse.json({
      status: "ok",
      service: "herroute",
      defaultRegion: "IN-WB-KOL",
      authBackend: "redis",
      databases,
      timestamp: new Date().toISOString(),
    });
  }

  const [redis, elasticsearch, mongodb, postgres, cassandra, qdrant] = await Promise.all([
    pingRedis(),
    pingElasticsearch(),
    pingMongoDB(),
    pingPostgres(),
    pingCassandra(),
    pingQdrant(),
  ]);

  return NextResponse.json({
    status: redis.ok ? "ok" : "degraded",
    service: "herroute",
    defaultRegion: "IN-WB-KOL",
    authBackend: "redis",
    databases,
    liveProbes: {
      redis,
      elasticsearch,
      mongodb,
      supabase: { ok: databases.supabase.configured, configured: databases.supabase.configured },
      postgres,
      cassandra,
      qdrant,
    },
    timestamp: new Date().toISOString(),
  });
}
