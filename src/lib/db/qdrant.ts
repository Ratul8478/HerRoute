/**
 * Qdrant Vector Database HTTP REST client (Cloudflare Workers & Node.js safe).
 * Powers semantic safety search and RAG context retrieval for the AI assistant.
 *
 * Env vars:
 *   QDRANT_URL        - e.g. http://localhost:6333 or https://<cluster>.qdrant.io
 *   QDRANT_API_KEY    - optional API key for Qdrant Cloud
 *   QDRANT_COLLECTION - default: "herroute_safety_knowledge"
 */

import { isQdrantConfigured } from "./config";
export { isQdrantConfigured };

export interface QdrantPoint {
  id: string | number;
  vector: number[];
  payload?: Record<string, unknown>;
}

export interface QdrantSearchResult {
  id: string | number;
  score: number;
  payload?: Record<string, unknown>;
}

function getQdrantConfig() {
  const url = process.env.QDRANT_URL?.trim().replace(/\/+$/, "");
  const collection = process.env.QDRANT_COLLECTION?.trim() || "herroute_safety_knowledge";
  if (!url) {
    throw new Error("QDRANT_URL is not configured.");
  }
  const headers: Record<string, string> = { "Content-Type": "application/json" };
  const apiKey = process.env.QDRANT_API_KEY?.trim();
  if (apiKey) {
    headers["api-key"] = apiKey;
  }
  return { url, collection, headers };
}

export async function upsertVectorPoints(
  points: QdrantPoint[],
  collectionOverride?: string
): Promise<{ ok: boolean; count: number }> {
  const { url, collection, headers } = getQdrantConfig();
  const target = collectionOverride || collection;
  const res = await fetch(
    `${url}/collections/${encodeURIComponent(target)}/points?wait=true`,
    {
      method: "PUT",
      headers,
      body: JSON.stringify({ points }),
      cache: "no-store",
    }
  );
  if (!res.ok) {
    throw new Error(`Qdrant upsert failed (${res.status})`);
  }
  return { ok: true, count: points.length };
}

export async function searchVectorPoints(
  vector: number[],
  options?: { limit?: number; filter?: Record<string, unknown>; collection?: string }
): Promise<QdrantSearchResult[]> {
  const { url, collection, headers } = getQdrantConfig();
  const target = options?.collection || collection;
  const res = await fetch(
    `${url}/collections/${encodeURIComponent(target)}/points/search`,
    {
      method: "POST",
      headers,
      body: JSON.stringify({
        vector,
        limit: options?.limit ?? 5,
        with_payload: true,
        ...(options?.filter ? { filter: options.filter } : {}),
      }),
      cache: "no-store",
    }
  );
  if (!res.ok) {
    throw new Error(`Qdrant search failed (${res.status})`);
  }
  const data = (await res.json()) as { result?: QdrantSearchResult[] };
  return data.result ?? [];
}

export async function pingQdrant(): Promise<{ ok: boolean; configured: boolean; error?: string }> {
  if (!isQdrantConfigured()) {
    return { ok: false, configured: false, error: "not_configured" };
  }
  try {
    const { url, headers } = getQdrantConfig();
    const res = await fetch(`${url}/healthz`, {
      method: "GET",
      headers,
      cache: "no-store",
    });
    return { ok: res.ok, configured: true, error: res.ok ? undefined : `HTTP ${res.status}` };
  } catch (err) {
    return {
      ok: false,
      configured: true,
      error: err instanceof Error ? err.message : "unreachable",
    };
  }
}
