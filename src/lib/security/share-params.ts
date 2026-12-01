export interface LiveShareSearchParams {
  lat?: string;
  lng?: string;
  dest?: string;
  speed?: string;
  ts?: string;
  name?: string;
}

export interface SanitizedLiveShareParams {
  hasCoords: boolean;
  latNum: number;
  lngNum: number;
  travelerName: string;
  destination: string;
  speedLabel: string;
  sharedAt: string;
  mapsHref: string;
}

function stripControlChars(value: string): string {
  return value.replace(/[\u0000-\u001F\u007F]/g, " ").trim();
}

/**
 * Validates and bounds query parameters for public /share/live pages (CWE-20).
 * Prevents coordinate spoofing, arbitrary text injection in speed, and invalid dates.
 */
export function sanitizeLiveShareParams(
  params: LiveShareSearchParams
): SanitizedLiveShareParams {
  const latNum = params.lat ? Number(params.lat) : NaN;
  const lngNum = params.lng ? Number(params.lng) : NaN;
  const hasCoords =
    Number.isFinite(latNum) &&
    Number.isFinite(lngNum) &&
    latNum >= -90 &&
    latNum <= 90 &&
    lngNum >= -180 &&
    lngNum <= 180;

  const rawName = params.name ? stripControlChars(params.name).slice(0, 60) : "";
  const rawDest = params.dest ? stripControlChars(params.dest).slice(0, 120) : "";

  const travelerName = rawName || "HerRoute Traveler";
  const destination = rawDest || "Active transit route";

  const speedNum = params.speed ? Number(params.speed) : NaN;
  const speedLabel =
    Number.isFinite(speedNum) && speedNum >= 0 && speedNum <= 500
      ? `${Math.round(speedNum)} km/h`
      : "Live";

  let sharedAt = "Just now";
  if (params.ts) {
    const parsedDate = new Date(Number(params.ts) || params.ts);
    if (!Number.isNaN(parsedDate.getTime())) {
      sharedAt = parsedDate.toLocaleString("en-IN");
    }
  }

  const mapsHref = hasCoords
    ? `https://maps.google.com/?q=${latNum.toFixed(6)},${lngNum.toFixed(6)}`
    : "https://maps.google.com";

  return {
    hasCoords,
    latNum,
    lngNum,
    travelerName,
    destination,
    speedLabel,
    sharedAt,
    mapsHref,
  };
}
