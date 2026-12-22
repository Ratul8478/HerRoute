/**
 * HerRoute — Google Maps Utility Functions & Dark Theme Specification
 * India-First Women-First Travel Safety & Intelligence Platform
 */

import type {
  NearbyResource,
  NearbySafetyReport,
  PublicTransportStop,
  StreetLightInfo,
} from "./types";
import type { ResourceType } from "@/types/database.types";

/**
 * High-contrast night/dark mode style for Google Maps JS API
 * Designed to seamlessly blend with HerRoute's dark UI (#0c101b, #111827, rose accents)
 */
export const GOOGLE_MAPS_DARK_STYLE: google.maps.MapTypeStyle[] = [
  { elementType: "geometry", stylers: [{ color: "#111827" }] },
  { elementType: "labels.text.stroke", stylers: [{ color: "#111827" }] },
  { elementType: "labels.text.fill", stylers: [{ color: "#9ca3af" }] },
  {
    featureType: "administrative.locality",
    elementType: "labels.text.fill",
    stylers: [{ color: "#f3f4f6" }, { weight: 1.2 }],
  },
  {
    featureType: "poi",
    elementType: "labels.text.fill",
    stylers: [{ color: "#cbd5e1" }],
  },
  {
    featureType: "poi.park",
    elementType: "geometry",
    stylers: [{ color: "#14251d" }],
  },
  {
    featureType: "poi.park",
    elementType: "labels.text.fill",
    stylers: [{ color: "#6ee7b7" }],
  },
  {
    featureType: "road",
    elementType: "geometry",
    stylers: [{ color: "#1f2937" }],
  },
  {
    featureType: "road",
    elementType: "geometry.stroke",
    stylers: [{ color: "#374151" }],
  },
  {
    featureType: "road",
    elementType: "labels.text.fill",
    stylers: [{ color: "#9ca3af" }],
  },
  {
    featureType: "road.highway",
    elementType: "geometry",
    stylers: [{ color: "#334155" }],
  },
  {
    featureType: "road.highway",
    elementType: "geometry.stroke",
    stylers: [{ color: "#475569" }],
  },
  {
    featureType: "road.highway",
    elementType: "labels.text.fill",
    stylers: [{ color: "#fb7185" }],
  },
  {
    featureType: "transit",
    elementType: "geometry",
    stylers: [{ color: "#1e1b4b" }],
  },
  {
    featureType: "transit.station",
    elementType: "labels.text.fill",
    stylers: [{ color: "#c084fc" }],
  },
  {
    featureType: "water",
    elementType: "geometry",
    stylers: [{ color: "#0a1329" }],
  },
  {
    featureType: "water",
    elementType: "labels.text.fill",
    stylers: [{ color: "#38bdf8" }],
  },
  {
    featureType: "water",
    elementType: "labels.text.stroke",
    stylers: [{ color: "#0a1329" }],
  },
];

/**
 * Crisp daylight "Live Clear" Google Maps style emphasizing houses,
 * building footprints, residential streets, and emergency POIs.
 */
export const GOOGLE_MAPS_CLEAR_LIVE_STYLE: google.maps.MapTypeStyle[] = [
  { featureType: "landscape.natural", elementType: "geometry", stylers: [{ color: "#F7F3EA" }] },
  { featureType: "landscape.man_made", elementType: "geometry.fill", stylers: [{ color: "#EAE3D5" }, { visibility: "on" }] },
  { featureType: "landscape.man_made", elementType: "geometry.stroke", stylers: [{ color: "#B8AE9B" }, { weight: 1 }, { visibility: "on" }] },
  { featureType: "poi.park", elementType: "geometry.fill", stylers: [{ color: "#D6EBD8" }] },
  { featureType: "poi.park", elementType: "labels.text.fill", stylers: [{ color: "#14532D" }] },
  { featureType: "poi.medical", elementType: "labels", stylers: [{ visibility: "on" }] },
  { featureType: "poi.government", elementType: "labels", stylers: [{ visibility: "on" }] },
  { featureType: "road.local", elementType: "geometry.fill", stylers: [{ color: "#FFFFFF" }] },
  { featureType: "road.local", elementType: "geometry.stroke", stylers: [{ color: "#CFC6B6" }, { weight: 0.8 }] },
  { featureType: "road.arterial", elementType: "geometry.fill", stylers: [{ color: "#FFFFFF" }] },
  { featureType: "road.arterial", elementType: "geometry.stroke", stylers: [{ color: "#C3B9A6" }] },
  { featureType: "road.highway", elementType: "geometry.fill", stylers: [{ color: "#FDE68A" }] },
  { featureType: "road.highway", elementType: "geometry.stroke", stylers: [{ color: "#D97706" }] },
  { featureType: "road", elementType: "labels.text.fill", stylers: [{ color: "#1F1B16" }] },
  { featureType: "transit.station", elementType: "labels", stylers: [{ visibility: "on" }] },
  { featureType: "water", elementType: "geometry.fill", stylers: [{ color: "#B5DCF2" }] },
  { featureType: "water", elementType: "labels.text.fill", stylers: [{ color: "#0E4D52" }] },
];

/**
 * Generate standalone SVG Data URI for Google Maps Markers
 */
export function getMarkerSvgIcon(
  type: ResourceType | "hazard" | "user" | "street_light" | "public_transport"
): { url: string; size: [number, number]; anchor: [number, number] } {
  let bgColor = "#2563eb";
  let borderColor = "#ffffff";
  let iconSvg = "";

  if (type === "user") {
    // Pulsing User Location Marker
    const svg = `
      <svg xmlns="http://www.w3.org/2000/svg" width="38" height="38" viewBox="0 0 38 38">
        <circle cx="19" cy="19" r="17" fill="#f43f5e" fill-opacity="0.3" stroke="#f43f5e" stroke-width="2"/>
        <circle cx="19" cy="19" r="8" fill="#f43f5e" stroke="#ffffff" stroke-width="2.5"/>
        <circle cx="19" cy="3" r="1.5" fill="#ffffff"/>
      </svg>
    `.trim();

    return {
      url: `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`,
      size: [38, 38],
      anchor: [19, 19],
    };
  }

  if (type === "hazard") {
    bgColor = "#d97706"; // Amber
    // Alert Triangle icon
    iconSvg = `<path d="M18 7 L30 27 L6 27 Z" fill="#ffffff"/><circle cx="18" cy="23" r="1.5" fill="${bgColor}"/><rect x="17" y="14" width="2" height="6" rx="1" fill="${bgColor}"/>`;
  } else if (type === "police_station" || type === "women_help_desk") {
    bgColor = "#2563eb"; // Blue
    // Shield icon
    iconSvg = `<path d="M18 7 C24 7, 27 10, 27 15 C27 23, 18 28, 18 28 C18 28, 9 23, 9 15 C9 10, 12 7, 18 7 Z" fill="#ffffff"/><path d="M18 12 L20 16 L24 16 L21 19 L22 23 L18 20 L14 23 L15 19 L12 16 L16 16 Z" fill="${bgColor}"/>`;
  } else if (type === "hospital_24x7" || type === "pharmacy_24x7") {
    bgColor = "#059669"; // Emerald
    // Medical Cross
    iconSvg = `<rect x="15" y="10" width="6" height="16" rx="1.5" fill="#ffffff"/><rect x="10" y="15" width="16" height="6" rx="1.5" fill="#ffffff"/>`;
  } else if (type === "transit_hub") {
    bgColor = "#7c3aed"; // Purple
    // Transit building / train
    iconSvg = `<rect x="11" y="9" width="14" height="17" rx="3" fill="#ffffff"/><rect x="13" y="12" width="10" height="6" rx="1" fill="${bgColor}"/><circle cx="14" cy="22" r="1.5" fill="${bgColor}"/><circle cx="22" cy="22" r="1.5" fill="${bgColor}"/>`;
  } else if (type === "street_light") {
    bgColor = "#f59e0b"; // Amber — street light
    // Lamp post with bulb
    iconSvg = `<rect x="17" y="8" width="2" height="10" fill="#ffffff"/><rect x="16" y="18" width="4" height="2" fill="#ffffff"/><circle cx="18" cy="8" r="3.5" fill="#ffffff"/>`;
  } else if (type === "public_transport") {
    bgColor = "#0891b2"; // Cyan — public transport
    // Bus / transit stop
    iconSvg = `<rect x="10" y="11" width="16" height="12" rx="2" fill="#ffffff"/><rect x="12" y="16" width="12" height="4" rx="1" fill="${bgColor}"/><circle cx="13" cy="25" r="1.5" fill="${bgColor}"/><circle cx="23" cy="25" r="1.5" fill="${bgColor}"/>`;
  } else {
    // Safe shelter / general safe haven
    bgColor = "#0284c7"; // Sky
    iconSvg = `<path d="M18 8 L27 16 L24 16 L24 26 L12 26 L12 16 L9 16 Z" fill="#ffffff"/>`;
  }

  const pinSvg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="36" height="42" viewBox="0 0 36 42">
      <defs>
        <filter id="shadow" x="-20%" y="-20%" width="140%" height="140%">
          <feDropShadow dx="0" dy="2" stdDeviation="2" flood-color="#000000" flood-opacity="0.45"/>
        </filter>
      </defs>
      <path d="M18 0 C8 0, 0 8, 0 18 C0 28, 18 42, 18 42 C18 42, 36 28, 36 18 C36 8, 28 0, 18 0 Z" fill="${bgColor}" stroke="${borderColor}" stroke-width="2" filter="url(#shadow)"/>
      ${iconSvg}
    </svg>
  `.trim();

  return {
    url: `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(pinSvg)}`,
    size: [36, 42],
    anchor: [18, 42],
  };
}

/**
 * Creates clean HTML content for Google Maps InfoWindow
 */
export function buildInfoWindowHtml(resource: NearbyResource): string {
  const is24x7Badge = resource.isOpen24x7
    ? `<span style="background: #E7F7EE; color: #115E31; border: 1px solid rgba(21, 128, 61, 0.25); padding: 2px 6px; border-radius: 999px; font-size: 10px; font-weight: 600; margin-left: 6px;">24/7 Open</span>`
    : "";

  const verifiedBadge = resource.verifiedByTeam
    ? `<span style="background: #E6F4F4; color: #0E4D52; border: 1px solid rgba(14, 77, 82, 0.25); padding: 2px 6px; border-radius: 999px; font-size: 10px; font-weight: 600;">Verified</span>`
    : "";

  const safeLat = Number.isFinite(resource.latitude) ? Number(resource.latitude).toFixed(6) : "0";
  const safeLng = Number.isFinite(resource.longitude) ? Number(resource.longitude).toFixed(6) : "0";
  const directionsUrl = `https://www.google.com/maps/dir/?api=1&destination=${safeLat},${safeLng}`;
  const streetViewUrl = `https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=${safeLat},${safeLng}`;
  const safeTel = resource.phonePrimary.replace(/[^0-9+*#-]/g, "");

  return `
    <div style="font-family: system-ui, -apple-system, sans-serif; background: #FFFFFF; color: #1F1B16; padding: 12px; border-radius: 10px; max-width: 270px; line-height: 1.45; border: 1px solid rgba(14, 77, 82, 0.18); border-top: 3px solid #0E4D52;">
      <div style="display: flex; align-items: center; gap: 4px; margin-bottom: 6px;">
        ${verifiedBadge}
        ${is24x7Badge}
      </div>
      <h4 style="margin: 0 0 4px 0; font-size: 13px; font-weight: 600; color: #1F1B16;">${escapeHtml(resource.name)}</h4>
      <p style="margin: 0 0 10px 0; font-size: 11px; color: #5E554A;">${escapeHtml(resource.address)}</p>
      <div style="display: flex; gap: 6px; margin-top: 8px; flex-wrap: wrap;">
        <a href="tel:${safeTel}" style="flex: 1; text-align: center; background: #B8332A; color: #FFFFFF; text-decoration: none; padding: 6px 10px; border-radius: 6px; font-size: 11px; font-weight: 600;">
          Call ${escapeHtml(resource.phonePrimary)}
        </a>
        <a href="${directionsUrl}" target="_blank" rel="noopener noreferrer" style="background: #0E4D52; color: #FFFFFF; text-decoration: none; padding: 6px 10px; border-radius: 6px; font-size: 11px; font-weight: 500;">
          Directions
        </a>
        <a href="${streetViewUrl}" target="_blank" rel="noopener noreferrer" style="background: #EAEFFA; color: #1E3A6E; border: 1px solid rgba(43, 76, 140, 0.25); text-decoration: none; padding: 6px 8px; border-radius: 6px; font-size: 11px; font-weight: 500;">
          Street View
        </a>
      </div>
    </div>
  `;
}

/**
 * Creates clean HTML content for community safety reports.
 * Uses neutral language only: never labels an area safe or dangerous.
 * Shows category, date/time, verification status, information freshness and confidence.
 */
export function buildReportInfoWindowHtml(report: NearbySafetyReport): string {
  const verifiedBadge = report.isVerified
    ? `<span style="background: #E6F4F4; color: #0E4D52; border: 1px solid rgba(14, 77, 82, 0.25); padding: 2px 6px; border-radius: 999px; font-size: 10px; font-weight: 600;">Verification: Verified</span>`
    : `<span style="background: #FDECEC; color: #991B1B; border: 1px solid rgba(184, 51, 42, 0.3); padding: 2px 6px; border-radius: 999px; font-size: 10px; font-weight: 600;">Verification: Unverified</span>`;

  const categoryLabel = report.category.replace(/_/g, " ");
  const reportedAt = new Date(report.createdAt).toLocaleString(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  });
  const freshnessLabel = report.informationFreshness.charAt(0).toUpperCase() + report.informationFreshness.slice(1);
  const confidenceLabel = report.confidenceLevel.charAt(0).toUpperCase() + report.confidenceLevel.slice(1);
  const sourceSuffix = report.sourceCount ? ` &middot; ${report.sourceCount} source(s)` : "";

  return `
    <div style="font-family: system-ui, -apple-system, sans-serif; background: #FFFFFF; color: #1F1B16; padding: 12px; border-radius: 10px; max-width: 255px; line-height: 1.45; border: 1px solid rgba(14, 77, 82, 0.18); border-top: 3px solid #0E4D52;">
      <span style="background: #F5F5F4; color: #454547; border: 1px solid rgba(69, 69, 71, 0.25); padding: 2px 6px; border-radius: 999px; font-size: 10px; font-weight: 600;">
        Community report
      </span>
      ${verifiedBadge}
      <h4 style="margin: 6px 0 4px 0; font-size: 13px; font-weight: 600; color: #1F1B16;">${escapeHtml(report.title)}</h4>
      <p style="margin: 0 0 2px 0; font-size: 11px; color: #5E554A;">${escapeHtml(report.description)}</p>
      <p style="margin: 0 0 2px 0; font-size: 10px; color: #6E655A;">
        Category: ${escapeHtml(categoryLabel)} &middot; Reported: ${escapeHtml(reportedAt)}
      </p>
      <p style="margin: 0; font-size: 10px; color: #6E655A;">
        Information freshness: ${freshnessLabel} &middot; Confidence: ${confidenceLabel}${sourceSuffix}
      </p>
    </div>
  `;
}

/**
 * Creates clean HTML content for verified street lighting points.
 */
export function buildStreetLightingInfoHtml(light: StreetLightInfo): string {
  const statusLabel = light.status.replace(/_/g, " ");
  const lastVerified = new Date(light.lastVerifiedAt).toLocaleDateString(undefined, {
    dateStyle: "medium",
  });
  const verifiedBadge = light.verifiedByTeam
    ? `<span style="background: #E6F4F4; color: #0E4D52; border: 1px solid rgba(14, 77, 82, 0.25); padding: 2px 6px; border-radius: 999px; font-size: 10px; font-weight: 600;">Verified by team</span>`
    : `<span style="background: #FDECEC; color: #991B1B; border: 1px solid rgba(184, 51, 42, 0.3); padding: 2px 6px; border-radius: 999px; font-size: 10px; font-weight: 600;">Unverified</span>`;

  return `
    <div style="font-family: system-ui, -apple-system, sans-serif; background: #FFFFFF; color: #1F1B16; padding: 12px; border-radius: 10px; max-width: 255px; line-height: 1.45; border: 1px solid rgba(14, 77, 82, 0.18); border-top: 3px solid #0E4D52;">
      <div style="display: flex; align-items: center; gap: 6px; margin-bottom: 6px;">
        ${verifiedBadge}
        <span style="background: #FEF3DC; color: #92400E; border: 1px solid rgba(217, 119, 6, 0.3); padding: 2px 6px; border-radius: 999px; font-size: 10px; font-weight: 600;">
          Street light: ${escapeHtml(statusLabel)}
        </span>
      </div>
      <h4 style="margin: 0 0 4px 0; font-size: 13px; font-weight: 600; color: #1F1B16;">Pole ${escapeHtml(light.poleId ?? "n/a")}</h4>
      <p style="margin: 0 0 2px 0; font-size: 10px; color: #6E655A;">
        Brightness: ${escapeHtml(light.brightnessLevel ?? "unknown")} &middot; Last verified: ${escapeHtml(lastVerified)}
      </p>
      <p style="margin: 0; font-size: 10px; color: #6E655A;">
        ${escapeHtml(light.notes ?? "No additional notes.")}
        ${light.source ? ` &middot; Source: ${escapeHtml(light.source)}` : ""}
      </p>
    </div>
  `;
}

/**
 * Creates clean HTML content for verified public transport stops.
 */
export function buildPublicTransportInfoHtml(stop: PublicTransportStop): string {
  const modeLabel = stop.transportMode.replace(/_/g, " ");
  const lastVerified = new Date(stop.lastVerifiedAt).toLocaleDateString(undefined, {
    dateStyle: "medium",
  });
  const verifiedBadge = stop.verifiedByTeam
    ? `<span style="background: #E6F4F4; color: #0E4D52; border: 1px solid rgba(14, 77, 82, 0.25); padding: 2px 6px; border-radius: 999px; font-size: 10px; font-weight: 600;">Verified by team</span>`
    : `<span style="background: #FDECEC; color: #991B1B; border: 1px solid rgba(184, 51, 42, 0.3); padding: 2px 6px; border-radius: 999px; font-size: 10px; font-weight: 600;">Unverified</span>`;

  return `
    <div style="font-family: system-ui, -apple-system, sans-serif; background: #FFFFFF; color: #1F1B16; padding: 12px; border-radius: 10px; max-width: 255px; line-height: 1.45; border: 1px solid rgba(14, 77, 82, 0.18); border-top: 3px solid #0E4D52;">
      <div style="display: flex; align-items: center; gap: 6px; margin-bottom: 6px;">
        ${verifiedBadge}
        <span style="background: #EFF6FF; color: #0E7490; border: 1px solid rgba(14, 116, 144, 0.25); padding: 2px 6px; border-radius: 999px; font-size: 10px; font-weight: 600;">
          Public transport: ${escapeHtml(modeLabel)}
        </span>
        ${stop.servesNightService ? `<span style="background: #E7F7EE; color: #115E31; border: 1px solid rgba(21, 128, 61, 0.25); padding: 2px 6px; border-radius: 999px; font-size: 10px; font-weight: 600;">Night service</span>` : ""}
      </div>
      <h4 style="margin: 0 0 4px 0; font-size: 13px; font-weight: 600; color: #1F1B16;">${escapeHtml(stop.stopName)}</h4>
      <p style="margin: 0 0 2px 0; font-size: 10px; color: #6E655A;">
        Routes: ${escapeHtml(stop.routes.join(", "))} &middot; Operator: ${escapeHtml(stop.operator ?? "Not recorded")} &middot; Last verified: ${escapeHtml(lastVerified)}
      </p>
      <p style="margin: 0; font-size: 10px; color: #6E655A;">
        Source: ${escapeHtml(stop.source ?? "Not recorded")}
      </p>
    </div>
  `;
}

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}
