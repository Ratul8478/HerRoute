"use server";

import { INDIA_EMERGENCY_HELPLINES } from "./constants";
import { emergencyNearbyQuerySchema, sosMessageInputSchema, type EmergencyNearbyQueryInput, type SosMessageInput } from "./schemas";
import { getNearbySafetyResources } from "@/features/map/actions";
import type { ActionResult } from "@/types/actions";
import type { EmergencyHelpline, NearbyEmergencyResourcesResult, SosMessageData } from "./types";
import type { NearbyResource } from "@/features/map/types";

/**
 * Returns verified official national and state emergency helplines.
 */
export async function getEmergencyHelplinesAction(): Promise<ActionResult<EmergencyHelpline[]>> {
  return {
    success: true,
    data: INDIA_EMERGENCY_HELPLINES,
  };
}

/**
 * Finds and categorizes nearest verified emergency stations (police, hospitals, women help desks)
 * around user's live GPS coordinates.
 */
export async function getNearbyEmergencyStationsAction(
  input: EmergencyNearbyQueryInput
): Promise<ActionResult<NearbyEmergencyResourcesResult>> {
  const parsed = emergencyNearbyQuerySchema.safeParse(input);
  if (!parsed.success) {
    return {
      success: false,
      error: {
        code: "VALIDATION_FAILED",
        message: parsed.error.issues[0]?.message || "Invalid coordinates provided.",
      },
    };
  }

  const { latitude, longitude, radiusMeters, resourceType } = parsed.data;

  // Retrieve nearby resources
  const resourcesResult = await getNearbySafetyResources(latitude, longitude, radiusMeters);
  if (!resourcesResult.success) {
    return {
      success: false,
      error: resourcesResult.error,
    };
  }

  let list = resourcesResult.data;

  if (resourceType !== "all") {
    list = list.filter((r) => r.resourceType === resourceType);
  }

  const policeStations = list.filter(
    (r) => r.resourceType === "police_station" || r.resourceType === "women_help_desk"
  );
  const hospitals = list.filter(
    (r) => r.resourceType === "hospital_24x7" || r.resourceType === "pharmacy_24x7"
  );
  const womenHelpDesks = list.filter((r) => r.resourceType === "women_help_desk");
  const transitHubs = list.filter(
    (r) => r.resourceType === "transit_hub" || r.resourceType === "safe_shelter"
  );

  return {
    success: true,
    data: {
      policeStations,
      hospitals,
      womenHelpDesks,
      transitHubs,
      all: list,
      totalFound: list.length,
    },
  };
}

/**
 * Builds formatted emergency SOS text message and direct WhatsApp / SMS dispatch URIs.
 */
export async function generateSosMessageAction(
  input: SosMessageInput
): Promise<ActionResult<SosMessageData>> {
  const parsed = sosMessageInputSchema.safeParse(input);
  if (!parsed.success) {
    return {
      success: false,
      error: {
        code: "VALIDATION_FAILED",
        message: parsed.error.issues[0]?.message || "Invalid location for SOS alert.",
      },
    };
  }

  const { latitude, longitude, accuracyMeters, customNote, recipientPhones } = parsed.data;
  const mapsUrl = `https://maps.google.com/?q=${latitude.toFixed(6)},${longitude.toFixed(6)}`;
  
  let formattedSmsText = `EMERGENCY ALERT (HerRoute)! I am a female traveler in distress and need urgent assistance.\n`;
  formattedSmsText += `My Live GPS Location: ${mapsUrl}\n`;
  formattedSmsText += `Coordinates: ${latitude.toFixed(5)}, ${longitude.toFixed(5)}`;
  if (accuracyMeters) {
    formattedSmsText += ` (approx ±${Math.round(accuracyMeters)}m)`;
  }
  formattedSmsText += `\n`;
  if (customNote) {
    const cleanNote = customNote.replace(/[\u0000-\u001F\u007F]/g, " ").trim();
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
      .filter((p) => p.length >= 7);
    if (sanitizedRecipients.length > 0) {
      smsUri = `sms:${sanitizedRecipients.join(",")}?&body=${encodedText}`;
    }
  }

  return {
    success: true,
    data: {
      latitude,
      longitude,
      mapsUrl,
      formattedSmsText,
      whatsappUrl,
      smsUri,
    },
  };
}
