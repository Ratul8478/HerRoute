export interface TowerTelemetryInput {
  latitude: number;
  longitude: number;
  accuracyMeters?: number;
  mcc?: number;
  mnc?: number;
  lac?: number;
  cellId?: number;
  source?: "sos_dispatch" | "journey_guardian" | "background_ping";
}

export interface TowerTelemetryRecord extends TowerTelemetryInput {
  id: string;
  trackedAt: string;
}

const globalTelemetry = globalThis as unknown as {
  __herrouteTowerTelemetry?: TowerTelemetryRecord[];
};

function getBuffer(): TowerTelemetryRecord[] {
  if (!globalTelemetry.__herrouteTowerTelemetry) {
    globalTelemetry.__herrouteTowerTelemetry = [];
  }
  return globalTelemetry.__herrouteTowerTelemetry;
}

export function isValidTelemetryCoords(lat: number, lng: number): boolean {
  return (
    Number.isFinite(lat) &&
    Number.isFinite(lng) &&
    lat >= -90 &&
    lat <= 90 &&
    lng >= -180 &&
    lng <= 180
  );
}

/**
 * Backend-only GPS & cell-tower telemetry recorder.
 * Stores a bounded in-memory trail (max 500 pings) for emergency correlation.
 */
export function recordLocationTelemetry(input: TowerTelemetryInput): TowerTelemetryRecord {
  if (!isValidTelemetryCoords(input.latitude, input.longitude)) {
    throw new Error("Invalid GPS coordinates for telemetry.");
  }

  const record: TowerTelemetryRecord = {
    ...input,
    id: `tel-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    trackedAt: new Date().toISOString(),
  };

  const buffer = getBuffer();
  buffer.push(record);
  if (buffer.length > 500) {
    buffer.shift();
  }
  return record;
}

export function getRecentTelemetry(limit = 10): TowerTelemetryRecord[] {
  return getBuffer().slice(-limit);
}
