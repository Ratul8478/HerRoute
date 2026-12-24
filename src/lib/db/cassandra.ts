/**
 * Apache Cassandra HTTP REST client (Stargate / DataStax Astra DB compatible).
 * Cloudflare Workers & Node.js safe — zero raw TCP sockets.
 * Used for high-write time-series live location tracking.
 *
 * Env vars:
 *   CASSANDRA_REST_URL   - e.g. https://<db>-<region>.apps.astra.datastax.com/api/rest/v2
 *                          or http://localhost:8082/v2
 *   CASSANDRA_REST_TOKEN - X-Cassandra-Token
 *   CASSANDRA_KEYSPACE   - default: "herroute_tracking"
 */

import { isCassandraConfigured } from "./config";
export { isCassandraConfigured };

export interface LiveTrackPing {
  userId: string;
  journeyId?: string;
  trackedAt: string;
  latitude: number;
  longitude: number;
  accuracyMeters?: number;
  mcc?: number;
  mnc?: number;
  lac?: number;
  cellId?: number;
  source?: "sos_dispatch" | "journey_guardian" | "background_ping";
}

function getCassandraConfig() {
  const url = process.env.CASSANDRA_REST_URL?.trim().replace(/\/+$/, "");
  const token = process.env.CASSANDRA_REST_TOKEN?.trim();
  const keyspace = process.env.CASSANDRA_KEYSPACE?.trim() || "herroute_tracking";
  if (!url || !token) {
    throw new Error("CASSANDRA_REST_URL and CASSANDRA_REST_TOKEN must be configured.");
  }
  return { url, token, keyspace };
}

export async function insertLiveTrackPing(ping: LiveTrackPing): Promise<{ ok: boolean }> {
  const { url, token, keyspace } = getCassandraConfig();
  const res = await fetch(
    `${url}/keyspaces/${encodeURIComponent(keyspace)}/live_location_pings`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Cassandra-Token": token,
      },
      body: JSON.stringify({
        user_id: ping.userId,
        journey_id: ping.journeyId ?? "default",
        tracked_at: ping.trackedAt,
        latitude: ping.latitude,
        longitude: ping.longitude,
        accuracy_meters: ping.accuracyMeters ?? null,
        mcc: ping.mcc ?? null,
        mnc: ping.mnc ?? null,
        lac: ping.lac ?? null,
        cell_id: ping.cellId ?? null,
        source: ping.source ?? "background_ping",
      }),
      cache: "no-store",
    }
  );
  if (!res.ok) {
    throw new Error(`Cassandra live track insert failed (${res.status})`);
  }
  return { ok: true };
}

export async function getLiveTrackHistory(
  userId: string,
  pageSize = 50
): Promise<LiveTrackPing[]> {
  const { url, token, keyspace } = getCassandraConfig();
  const res = await fetch(
    `${url}/keyspaces/${encodeURIComponent(keyspace)}/live_location_pings/${encodeURIComponent(userId)}?page-size=${Math.min(Math.max(pageSize, 1), 200)}`,
    {
      method: "GET",
      headers: {
        "X-Cassandra-Token": token,
      },
      cache: "no-store",
    }
  );
  if (!res.ok) {
    throw new Error(`Cassandra live track read failed (${res.status})`);
  }
  const json = (await res.json()) as {
    data?: Array<{
      user_id: string;
      journey_id?: string;
      tracked_at: string;
      latitude: number;
      longitude: number;
      accuracy_meters?: number;
      mcc?: number;
      mnc?: number;
      lac?: number;
      cell_id?: number;
      source?: "sos_dispatch" | "journey_guardian" | "background_ping";
    }>;
  };
  return (json.data ?? []).map((row) => ({
    userId: row.user_id,
    journeyId: row.journey_id,
    trackedAt: row.tracked_at,
    latitude: row.latitude,
    longitude: row.longitude,
    accuracyMeters: row.accuracy_meters,
    mcc: row.mcc,
    mnc: row.mnc,
    lac: row.lac,
    cellId: row.cell_id,
    source: row.source,
  }));
}

export async function pingCassandra(): Promise<{ ok: boolean; configured: boolean; error?: string }> {
  if (!isCassandraConfigured()) {
    return { ok: false, configured: false, error: "not_configured" };
  }
  try {
    const { url, token, keyspace } = getCassandraConfig();
    const res = await fetch(`${url}/schemas/keyspaces/${encodeURIComponent(keyspace)}`, {
      method: "GET",
      headers: { "X-Cassandra-Token": token },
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
