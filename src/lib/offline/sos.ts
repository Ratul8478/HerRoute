import { calculateHaversineDistance } from "@/lib/geo/haversine";
import { VERIFIED_SAFETY_RESOURCES } from "@/features/map/seedData";
import type { NearbyResource } from "@/features/map/types";
import type { SosMessageData } from "@/features/emergency/types";

export interface ClientSosInput {
  latitude: number;
  longitude: number;
  accuracyMeters?: number;
  customNote?: string;
  recipientPhones?: string[];
}

/**
 * Builds formatted emergency SOS text, WhatsApp URL, and SMS URI 100% client-side.
 * Works with zero internet connectivity.
 */
export function buildClientSosMessage(input: ClientSosInput): SosMessageData {
  const { latitude, longitude, accuracyMeters, customNote, recipientPhones } = input;
  const mapsUrl = `https://maps.google.com/?q=${latitude.toFixed(6)},${longitude.toFixed(6)}`;

  let formattedSmsText = `EMERGENCY ALERT (HerRoute)! I am a female traveler in distress and need urgent assistance.\n`;
  formattedSmsText += `My Live GPS Location: ${mapsUrl}\n`;
  formattedSmsText += `Coordinates: ${latitude.toFixed(5)}, ${longitude.toFixed(5)}`;
  if (accuracyMeters && Number.isFinite(accuracyMeters)) {
    formattedSmsText += ` (approx ±${Math.round(accuracyMeters)}m)`;
  }
  formattedSmsText += `\n`;

  if (customNote) {
    const cleanNote = customNote.replace(/[\u0000-\u001F\u007F]/g, " ").trim().slice(0, 140);
    if (cleanNote.length > 0) {
      formattedSmsText += `Note: ${cleanNote}\n`;
    }
  }

  formattedSmsText += `Please call me immediately or dial National Emergency 112 with my location!`;

  const encodedText = encodeURIComponent(formattedSmsText);
  const whatsappUrl = `https://wa.me/?text=${encodedText}`;

  let smsUri = `sms:?body=${encodedText}`;
  if (recipientPhones && recipientPhones.length > 0) {
    const sanitizedRecipients = recipientPhones
      .map((p) => p.replace(/[^0-9+]/g, ""))
      .filter((p) => p.length >= 10);
    if (sanitizedRecipients.length > 0) {
      smsUri = `sms:${sanitizedRecipients.join(",")}?body=${encodedText}`;
    }
  }

  return {
    formattedSmsText,
    whatsappUrl,
    smsUri,
    mapsUrl,
    latitude,
    longitude,
  };
}

/**
 * Computes nearest verified police desks, hospitals, and transit safe hubs client-side
 * using Haversine distance against bundled VERIFIED_SAFETY_RESOURCES.
 */
export function findNearestOfflineResources(
  latitude: number,
  longitude: number,
  radiusMeters = 50000
): NearbyResource[] {
  return VERIFIED_SAFETY_RESOURCES.map((res) => ({
    ...res,
    distanceMeters: Math.round(
      calculateHaversineDistance(latitude, longitude, res.latitude, res.longitude)
    ),
  }))
    .filter((res) => res.distanceMeters <= radiusMeters)
    .sort((a, b) => a.distanceMeters - b.distanceMeters);
}
