/**
 * MongoDB HTTP Data API client (Cloudflare Workers & Node.js safe).
 * Stores flexible/related document data (incident details, trip dossiers,
 * partner applications, evidence metadata, AI guidance logs).
 *
 * Env vars:
 *   MONGODB_DATA_API_URL - e.g. https://data.mongodb-api.com/app/<app-id>/endpoint/data/v1
 *   MONGODB_DATA_API_KEY - Atlas Data API key
 *   MONGODB_DATA_SOURCE  - e.g. Cluster0 (default: "Cluster0")
 *   MONGODB_DATABASE     - e.g. herroute (default: "herroute")
 */

import { isMongoDbConfigured } from "./config";
export { isMongoDbConfigured };

function getMongoConfig() {
  const url = process.env.MONGODB_DATA_API_URL?.trim().replace(/\/+$/, "");
  const apiKey = process.env.MONGODB_DATA_API_KEY?.trim();
  const dataSource = process.env.MONGODB_DATA_SOURCE?.trim() || "Cluster0";
  const database = process.env.MONGODB_DATABASE?.trim() || "herroute";
  if (!url || !apiKey) {
    throw new Error("MONGODB_DATA_API_URL and MONGODB_DATA_API_KEY must be configured.");
  }
  return { url, apiKey, dataSource, database };
}

async function mongoAction<T>(
  action: "insertOne" | "findOne" | "find" | "updateOne" | "deleteOne",
  collection: string,
  payload: Record<string, unknown>
): Promise<T> {
  const { url, apiKey, dataSource, database } = getMongoConfig();
  const res = await fetch(`${url}/action/${action}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "api-key": apiKey,
    },
    body: JSON.stringify({
      dataSource,
      database,
      collection,
      ...payload,
    }),
    cache: "no-store",
  });
  if (!res.ok) {
    throw new Error(`MongoDB Data API ${action} failed (${res.status})`);
  }
  return (await res.json()) as T;
}

export async function mongoInsertOne<T extends Record<string, unknown>>(
  collection: string,
  document: T
): Promise<{ insertedId: string }> {
  return mongoAction<{ insertedId: string }>("insertOne", collection, { document });
}

export async function mongoFindOne<T = Record<string, unknown>>(
  collection: string,
  filter: Record<string, unknown>
): Promise<T | null> {
  const res = await mongoAction<{ document: T | null }>("findOne", collection, { filter });
  return res.document ?? null;
}

export async function mongoFindMany<T = Record<string, unknown>>(
  collection: string,
  filter: Record<string, unknown> = {},
  options?: { limit?: number; sort?: Record<string, 1 | -1> }
): Promise<T[]> {
  const res = await mongoAction<{ documents: T[] }>("find", collection, {
    filter,
    limit: options?.limit ?? 50,
    ...(options?.sort ? { sort: options.sort } : {}),
  });
  return res.documents ?? [];
}

export async function mongoUpdateOne(
  collection: string,
  filter: Record<string, unknown>,
  update: Record<string, unknown>,
  upsert = false
): Promise<{ matchedCount: number; modifiedCount: number }> {
  return mongoAction("updateOne", collection, { filter, update, upsert });
}

export async function pingMongoDB(): Promise<{ ok: boolean; configured: boolean; error?: string }> {
  if (!isMongoDbConfigured()) {
    return { ok: false, configured: false, error: "not_configured" };
  }
  try {
    await mongoFindOne("health_checks", { _id: "__ping__" });
    return { ok: true, configured: true };
  } catch (err) {
    return {
      ok: false,
      configured: true,
      error: err instanceof Error ? err.message : "unreachable",
    };
  }
}
