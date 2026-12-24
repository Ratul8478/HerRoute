import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import {
  getDatabaseReadiness,
  searchDocuments,
  mongoInsertOne,
  queryPostgres,
  insertLiveTrackPing,
  getLiveTrackHistory,
  searchVectorPoints,
} from "@/lib/db";

describe("Polyglot HTTP-ready database clients", () => {
  const originalEnv = { ...process.env };

  beforeEach(() => {
    process.env.UPSTASH_REDIS_REST_URL = "http://localhost:8079";
    process.env.UPSTASH_REDIS_REST_TOKEN = "tok";
    process.env.ELASTICSEARCH_URL = "http://localhost:9200";
    process.env.MONGODB_DATA_API_URL = "http://localhost:8088/v1";
    process.env.MONGODB_DATA_API_KEY = "mongo-key";
    process.env.POSTGRES_HTTP_URL = "http://localhost:5433/sql";
    process.env.CASSANDRA_REST_URL = "http://localhost:8082/v2";
    process.env.CASSANDRA_REST_TOKEN = "cass-tok";
    process.env.QDRANT_URL = "http://localhost:6333";
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    process.env = { ...originalEnv };
  });

  it("reports readiness for all 7 datastores without leaking secrets", () => {
    const status = getDatabaseReadiness();
    expect(status.redis.configured).toBe(true);
    expect(status.elasticsearch.configured).toBe(true);
    expect(status.mongodb.configured).toBe(true);
    expect(status.postgres.configured).toBe(true);
    expect(status.cassandra.configured).toBe(true);
    expect(status.qdrant.configured).toBe(true);
    expect(JSON.stringify(status)).not.toContain("mongo-key");
    expect(JSON.stringify(status)).not.toContain("cass-tok");
  });

  it("queries Elasticsearch over HTTP REST", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () =>
        new Response(
          JSON.stringify({
            hits: {
              hits: [{ _id: "sp-1", _index: "safe_points", _score: 2.1, _source: { name: "Park Street Police Booth" } }],
            },
          }),
          { status: 200 }
        )
      )
    );

    const hits = await searchDocuments("safe_points", "Park Street");
    expect(hits).toHaveLength(1);
    expect(hits[0]._id).toBe("sp-1");
  });

  it("inserts documents into MongoDB Data API over HTTP", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => new Response(JSON.stringify({ insertedId: "mongo-123" }), { status: 200 }))
    );

    const res = await mongoInsertOne("trip_dossiers", { title: "Kolkata Night Return" });
    expect(res.insertedId).toBe("mongo-123");
  });

  it("runs relational SQL via PostgreSQL HTTP endpoint", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => new Response(JSON.stringify({ rows: [{ ok: 1 }], rowCount: 1 }), { status: 200 }))
    );

    const res = await queryPostgres<{ ok: number }>("SELECT 1 AS ok");
    expect(res.rowCount).toBe(1);
    expect(res.rows[0].ok).toBe(1);
  });

  it("writes and reads live tracking pings via Cassandra REST API", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async (_url: string, init?: RequestInit) => {
        if (init?.method === "POST") {
          return new Response(JSON.stringify({}), { status: 201 });
        }
        return new Response(
          JSON.stringify({
            data: [
              {
                user_id: "usr-1",
                journey_id: "jrn-1",
                tracked_at: "2026-12-24T10:00:00.000Z",
                latitude: 22.5726,
                longitude: 88.3639,
                source: "journey_guardian",
              },
            ],
          }),
          { status: 200 }
        );
      })
    );

    await insertLiveTrackPing({
      userId: "usr-1",
      journeyId: "jrn-1",
      trackedAt: "2026-12-24T10:00:00.000Z",
      latitude: 22.5726,
      longitude: 88.3639,
      source: "journey_guardian",
    });

    const history = await getLiveTrackHistory("usr-1", 10);
    expect(history).toHaveLength(1);
    expect(history[0].latitude).toBe(22.5726);
  });

  it("searches vectors via Qdrant REST API", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () =>
        new Response(
          JSON.stringify({
            result: [{ id: "vec-1", score: 0.94, payload: { topic: "SOS escalation" } }],
          }),
          { status: 200 }
        )
      )
    );

    const results = await searchVectorPoints([0.1, 0.2, 0.3], { limit: 3 });
    expect(results).toHaveLength(1);
    expect(results[0].score).toBe(0.94);
  });
});
