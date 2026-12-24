-- HerRoute Live Tracking Schema for Apache Cassandra
-- Partitioned by user_id, clustered by tracked_at DESC for fast latest-location reads.

CREATE KEYSPACE IF NOT EXISTS herroute_tracking
WITH replication = {
  'class': 'SimpleStrategy',
  'replication_factor': 1
};

USE herroute_tracking;

CREATE TABLE IF NOT EXISTS live_location_pings (
  user_id text,
  tracked_at timestamp,
  journey_id text,
  latitude double,
  longitude double,
  accuracy_meters double,
  mcc int,
  mnc int,
  lac int,
  cell_id int,
  source text,
  PRIMARY KEY (user_id, tracked_at)
) WITH CLUSTERING ORDER BY (tracked_at DESC)
  AND default_time_to_live = 2592000; -- 30-day retention
