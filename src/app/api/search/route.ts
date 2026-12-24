import { NextResponse } from "next/server";
import { z } from "zod";
import { isElasticsearchConfigured, searchDocuments } from "@/lib/db/elasticsearch";
import { isQdrantConfigured, searchVectorPoints } from "@/lib/db/qdrant";

const ALLOWED_INDICES = new Set([
  "safe_points",
  "destinations",
  "safety_reports",
  "advisories",
]);

const SemanticSearchSchema = z.object({
  vector: z.array(z.number().finite()).min(1).max(4096),
  limit: z.number().int().min(1).max(50).optional(),
  collection: z.string().min(1).max(128).optional(),
});

/**
 * Full-text search powered by Elasticsearch HTTP REST API.
 */
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const q = searchParams.get("q") || "";
  const index = searchParams.get("index") || "safe_points";
  const sizeRaw = Number.parseInt(searchParams.get("size") || "20", 10);
  const size = Number.isFinite(sizeRaw) ? Math.min(Math.max(sizeRaw, 1), 100) : 20;

  if (!ALLOWED_INDICES.has(index)) {
    return NextResponse.json(
      { ok: false, error: "invalid_index", message: "Unsupported search index." },
      { status: 400 }
    );
  }

  if (!isElasticsearchConfigured()) {
    return NextResponse.json(
      {
        ok: false,
        error: "service_unavailable",
        message: "Elasticsearch is not configured (set ELASTICSEARCH_URL).",
      },
      { status: 503 }
    );
  }

  try {
    const hits = await searchDocuments(index, q, { size });
    return NextResponse.json({
      ok: true,
      engine: "elasticsearch",
      index,
      count: hits.length,
      results: hits.map((h) => ({
        id: h._id,
        score: h._score,
        ...h._source,
      })),
    });
  } catch {
    return NextResponse.json(
      { ok: false, error: "search_error", message: "Elasticsearch query failed." },
      { status: 502 }
    );
  }
}

/**
 * Vector similarity search powered by Qdrant REST API.
 */
export async function POST(request: Request) {
  if (!isQdrantConfigured()) {
    return NextResponse.json(
      {
        ok: false,
        error: "service_unavailable",
        message: "Qdrant vector database is not configured (set QDRANT_URL).",
      },
      { status: 503 }
    );
  }

  try {
    const body = await request.json();
    const parsed = SemanticSearchSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { ok: false, error: "validation_error", message: "Provide a valid numeric embedding vector." },
        { status: 400 }
      );
    }

    const matches = await searchVectorPoints(parsed.data.vector, {
      limit: parsed.data.limit,
      collection: parsed.data.collection,
    });

    return NextResponse.json({
      ok: true,
      engine: "qdrant",
      count: matches.length,
      results: matches,
    });
  } catch {
    return NextResponse.json(
      { ok: false, error: "vector_search_error", message: "Qdrant vector search failed." },
      { status: 502 }
    );
  }
}
