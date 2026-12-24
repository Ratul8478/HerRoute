import { NextResponse } from "next/server";
import { z } from "zod";
import { getAuthenticatedUser } from "@/lib/auth/session";
import { isMongoDbConfigured, mongoFindMany, mongoInsertOne } from "@/lib/db/mongodb";

const ALLOWED_COLLECTIONS = new Set([
  "incident_details",
  "trip_dossiers",
  "evidence_metadata",
  "ai_guidance_logs",
  "partner_applications",
]);

const CreateDocSchema = z.object({
  collection: z.string().min(1).max(64),
  document: z.record(z.unknown()),
});

export async function GET(request: Request) {
  const user = await getAuthenticatedUser();
  if (!user) {
    return NextResponse.json({ ok: false, error: "unauthenticated" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const collection = searchParams.get("collection") || "trip_dossiers";
  if (!ALLOWED_COLLECTIONS.has(collection)) {
    return NextResponse.json({ ok: false, error: "invalid_collection" }, { status: 400 });
  }

  if (!isMongoDbConfigured()) {
    return NextResponse.json(
      {
        ok: false,
        error: "service_unavailable",
        message: "MongoDB Data API is not configured.",
      },
      { status: 503 }
    );
  }

  try {
    const documents = await mongoFindMany(collection, { ownerUserId: user.id }, { limit: 50 });
    return NextResponse.json({
      ok: true,
      engine: "mongodb",
      collection,
      count: documents.length,
      documents,
    });
  } catch {
    return NextResponse.json(
      { ok: false, error: "mongodb_read_error", message: "Failed to query MongoDB." },
      { status: 502 }
    );
  }
}

export async function POST(request: Request) {
  const user = await getAuthenticatedUser();
  if (!user) {
    return NextResponse.json({ ok: false, error: "unauthenticated" }, { status: 401 });
  }

  if (!isMongoDbConfigured()) {
    return NextResponse.json(
      {
        ok: false,
        error: "service_unavailable",
        message: "MongoDB Data API is not configured.",
      },
      { status: 503 }
    );
  }

  try {
    const body = await request.json();
    const parsed = CreateDocSchema.safeParse(body);
    if (!parsed.success || !ALLOWED_COLLECTIONS.has(parsed.data.collection)) {
      return NextResponse.json(
        { ok: false, error: "validation_error", message: "Invalid collection or document." },
        { status: 400 }
      );
    }

    const result = await mongoInsertOne(parsed.data.collection, {
      ...parsed.data.document,
      ownerUserId: user.id,
      createdAt: new Date().toISOString(),
    });

    return NextResponse.json({
      ok: true,
      engine: "mongodb",
      collection: parsed.data.collection,
      insertedId: result.insertedId,
    });
  } catch {
    return NextResponse.json(
      { ok: false, error: "mongodb_write_error", message: "Failed to write to MongoDB." },
      { status: 502 }
    );
  }
}
