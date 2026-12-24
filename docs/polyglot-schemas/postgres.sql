-- HerRoute Relational Schema for PostgreSQL (Standalone or Supabase Postgres)
-- Note: Authentication identities live strictly in Redis (herroute:auth:user:<email>).
-- user_id is stored as TEXT referencing the Redis user ID.

CREATE TABLE IF NOT EXISTS relational_users (
  user_id TEXT PRIMARY KEY,
  display_name TEXT NOT NULL,
  phone_hash TEXT,
  role TEXT NOT NULL DEFAULT 'user' CHECK (role IN ('user', 'moderator', 'admin')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS relational_trips (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id TEXT NOT NULL REFERENCES relational_users(user_id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  destination_city TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'planned' CHECK (status IN ('planned', 'active', 'completed', 'cancelled')),
  started_at TIMESTAMPTZ,
  ended_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS relational_guardians (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id TEXT NOT NULL REFERENCES relational_users(user_id) ON DELETE CASCADE,
  guardian_name TEXT NOT NULL,
  contact_hash TEXT NOT NULL,
  priority SMALLINT NOT NULL DEFAULT 1,
  verified BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_relational_trips_user_id ON relational_trips(user_id);
CREATE INDEX IF NOT EXISTS idx_relational_guardians_user_id ON relational_guardians(user_id);
