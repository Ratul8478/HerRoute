/**
 * Elasticsearch HTTP REST client (Cloudflare Workers & Node.js safe).
 * Used for full-text search across destinations, safe points, and safety reports.
 *
 * Env vars:
 *   ELASTICSEARCH_URL       - e.g. http://localhost:9200 or https://...es.cloud
 *   ELASTICSEARCH_API_KEY   - optional Base64 API key
 *   ELASTICSEARCH_USERNAME  - optional basic auth username
 *   ELASTICSEARCH_PASSWORD  - optional basic auth password
 */

import { isElasticsearchConfigured } from "./config";
export { isElasticsearchConfigured };

function getElasticHeaders(): Record<string, string> {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
  };
  const apiKey = process.env.ELASTICSEARCH_API_KEY?.trim();
  const user = process.env.ELASTICSEARCH_USERNAME?.trim();
  const pass = process.env.ELASTICSEARCH_PASSWORD?.trim();
  if (apiKey) {
    headers.Authorization = `ApiKey ${apiKey}`;
  } else if (user && pass) {
    headers.Authorization = `Basic ${btoa(`${user}:${pass}`)}`;
  }
  return headers;
}

function getElasticUrl(): string {
  const url = process.env.ELASTICSEARCH_URL?.trim().replace(/\/+$/, "");
  if (!url) {
    throw new Error("ELASTICSEARCH_URL is not configured.");
  }
  return url;
}

export interface ElasticSearchHit<T = Record<string, unknown>> {
  _id: string;
  _index: string;
  _score: number | null;
  _source: T;
}

export async function indexDocument<T extends Record<string, unknown>>(
  index: string,
  id: string,
  document: T
): Promise<{ ok: boolean; id: string }> {
  const res = await fetch(
    `${getElasticUrl()}/${encodeURIComponent(index)}/_doc/${encodeURIComponent(id)}`,
    {
      method: "PUT",
      headers: getElasticHeaders(),
      body: JSON.stringify(document),
      cache: "no-store",
    }
  );
  if (!res.ok) {
    throw new Error(`Elasticsearch index failed (${res.status})`);
  }
  return { ok: true, id };
}

export async function searchDocuments<T = Record<string, unknown>>(
  index: string,
  query: string,
  options?: { fields?: string[]; size?: number }
): Promise<ElasticSearchHit<T>[]> {
  const size = options?.size ?? 20;
  const body = query.trim()
    ? {
        size,
        query: {
          multi_match: {
            query,
            fields: options?.fields ?? ["title^2", "name^2", "description", "area", "city", "category"],
            fuzziness: "AUTO",
          },
        },
      }
    : {
        size,
        query: { match_all: {} },
      };

  const res = await fetch(`${getElasticUrl()}/${encodeURIComponent(index)}/_search`, {
    method: "POST",
    headers: getElasticHeaders(),
    body: JSON.stringify(body),
    cache: "no-store",
  });
  if (!res.ok) {
    throw new Error(`Elasticsearch search failed (${res.status})`);
  }
  const data = (await res.json()) as {
    hits?: { hits?: ElasticSearchHit<T>[] };
  };
  return data.hits?.hits ?? [];
}

export async function deleteDocument(index: string, id: string): Promise<boolean> {
  const res = await fetch(
    `${getElasticUrl()}/${encodeURIComponent(index)}/_doc/${encodeURIComponent(id)}`,
    {
      method: "DELETE",
      headers: getElasticHeaders(),
      cache: "no-store",
    }
  );
  return res.ok;
}

export async function pingElasticsearch(): Promise<{ ok: boolean; configured: boolean; error?: string }> {
  if (!isElasticsearchConfigured()) {
    return { ok: false, configured: false, error: "not_configured" };
  }
  try {
    const res = await fetch(`${getElasticUrl()}/_cluster/health`, {
      method: "GET",
      headers: getElasticHeaders(),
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
