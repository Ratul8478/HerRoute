/**
 * Polyglot database configuration & readiness summary.
 * All clients use HTTP REST (`fetch`) so they run identically on
 * Cloudflare Workers, Vercel Edge/Node, and local Node.js.
 *
 * Never exposes credential values in status output.
 */

export interface DbServiceStatus {
  configured: boolean;
  mode: "http_rest" | "supabase_js";
  role: string;
}

export type PolyglotDbReadiness = {
  redis: DbServiceStatus;
  elasticsearch: DbServiceStatus;
  mongodb: DbServiceStatus;
  supabase: DbServiceStatus;
  postgres: DbServiceStatus;
  cassandra: DbServiceStatus;
  qdrant: DbServiceStatus;
};

export function isRedisConfigured(): boolean {
  return Boolean(
    process.env.UPSTASH_REDIS_REST_URL?.trim() &&
      process.env.UPSTASH_REDIS_REST_TOKEN?.trim()
  );
}

export function isElasticsearchConfigured(): boolean {
  return Boolean(process.env.ELASTICSEARCH_URL?.trim());
}

export function isMongoDbConfigured(): boolean {
  return Boolean(
    process.env.MONGODB_DATA_API_URL?.trim() &&
      process.env.MONGODB_DATA_API_KEY?.trim()
  );
}

export function isSupabaseConfigured(): boolean {
  return Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() &&
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim()
  );
}

export function isPostgresConfigured(): boolean {
  return Boolean(process.env.POSTGRES_HTTP_URL?.trim());
}

export function isCassandraConfigured(): boolean {
  return Boolean(
    process.env.CASSANDRA_REST_URL?.trim() &&
      process.env.CASSANDRA_REST_TOKEN?.trim()
  );
}

export function isQdrantConfigured(): boolean {
  return Boolean(process.env.QDRANT_URL?.trim());
}

export function getDatabaseReadiness(): PolyglotDbReadiness {
  return {
    redis: {
      configured: isRedisConfigured(),
      mode: "http_rest",
      role: "registration, login, password hashes, sessions",
    },
    elasticsearch: {
      configured: isElasticsearchConfigured(),
      mode: "http_rest",
      role: "full-text search (destinations, safe points, reports)",
    },
    mongodb: {
      configured: isMongoDbConfigured(),
      mode: "http_rest",
      role: "flexible document data (reports, dossiers, AI logs)",
    },
    supabase: {
      configured: isSupabaseConfigured(),
      mode: "supabase_js",
      role: "PostGIS spatial RPCs and app data tables",
    },
    postgres: {
      configured: isPostgresConfigured(),
      mode: "http_rest",
      role: "relational SQL queries (trips, check-ins, guardians)",
    },
    cassandra: {
      configured: isCassandraConfigured(),
      mode: "http_rest",
      role: "high-write time-series live location tracking",
    },
    qdrant: {
      configured: isQdrantConfigured(),
      mode: "http_rest",
      role: "vector similarity search & semantic safety guidance",
    },
  };
}
