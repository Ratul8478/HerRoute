/**
 * PostgreSQL HTTP-ready client (Cloudflare Workers & Node.js safe).
 * Supports Neon Serverless HTTP SQL endpoint or any compatible Postgres HTTP proxy.
 *
 * Env vars:
 *   POSTGRES_HTTP_URL   - e.g. https://<endpoint>.neon.tech/sql
 *   POSTGRES_AUTH_TOKEN - bearer token or connection string header
 */

import { isPostgresConfigured } from "./config";

export interface PostgresQueryResult<T = Record<string, unknown>> {
  rows: T[];
  rowCount: number;
}

export async function queryPostgres<T = Record<string, unknown>>(
  sql: string,
  params: unknown[] = []
): Promise<PostgresQueryResult<T>> {
  const url = process.env.POSTGRES_HTTP_URL?.trim();
  if (!url) {
    throw new Error("POSTGRES_HTTP_URL is not configured.");
  }

  const headers: Record<string, string> = {
    "Content-Type": "application/json",
  };
  const token = process.env.POSTGRES_AUTH_TOKEN?.trim();
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const res = await fetch(url, {
    method: "POST",
    headers,
    body: JSON.stringify({ query: sql, params }),
    cache: "no-store",
  });

  if (!res.ok) {
    throw new Error(`PostgreSQL HTTP query failed (${res.status})`);
  }

  const data = (await res.json()) as { rows?: T[]; rowCount?: number };
  const rows = data.rows ?? [];
  return { rows, rowCount: data.rowCount ?? rows.length };
}

export async function pingPostgres(): Promise<{ ok: boolean; configured: boolean; error?: string }> {
  if (!isPostgresConfigured()) {
    return { ok: false, configured: false, error: "not_configured" };
  }
  try {
    await queryPostgres("SELECT 1 AS ok");
    return { ok: true, configured: true };
  } catch (err) {
    return {
      ok: false,
      configured: true,
      error: err instanceof Error ? err.message : "unreachable",
    };
  }
}
