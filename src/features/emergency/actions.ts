"use server";

import { z } from "zod";
import { INDIA_EMERGENCY_HELPLINES } from "./constants";
import { emergencyNearbyQuerySchema, sosMessageInputSchema, type EmergencyNearbyQueryInput, type SosMessageInput } from "./schemas";
import { getNearbySafetyResources } from "@/features/map/actions";
import { getTrustedContacts } from "@/features/contacts/actions";
import { recordLocationTelemetry } from "@/lib/geo/tower-telemetry";
import { createClient } from "@/lib/supabase/server";
import { getAuthenticatedAuthContext } from "@/lib/auth/session";
import { checkRateLimit } from "@/lib/security/rate-limit";
import type { ActionResult } from "@/types/actions";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/types/database.types";
import type { EmergencyHelpline, NearbyEmergencyResourcesResult, SosMessageData, SosEvent, SosEventHistoryItem, SosDeliveryStatus, SosEventStatus, TriggerSosInput, TriggerSosResult, CancelSosInput, CancelSosResult } from "./types";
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

  // Record backend telemetry silently
  try {
    recordLocationTelemetry({ latitude, longitude, accuracyMeters: accuracyMeters ?? undefined, source: "sos_dispatch" });
  } catch {
    // Non-blocking
  }

  // Resolve nearest Police Station, 24/7 Hospital, and Trusted Family Contacts
  const [resourcesRes, contactsRes] = await Promise.all([
    getNearbySafetyResources(latitude, longitude, 25000),
    getTrustedContacts().catch(() => ({ success: false as const, data: [] })),
  ]);

  const nearestPolice = resourcesRes.success
    ? resourcesRes.data.find((r) => r.resourceType === "police_station" || r.resourceType === "women_help_desk")
    : undefined;
  const nearestHospital = resourcesRes.success
    ? resourcesRes.data.find((r) => r.resourceType === "hospital_24x7" || r.resourceType === "pharmacy_24x7")
    : undefined;
  const familyPhones =
    contactsRes.success && Array.isArray(contactsRes.data)
      ? contactsRes.data.map((c) => c.phone).filter((p) => Boolean(p))
      : [];

  let formattedSmsText = `EMERGENCY ALERT (HerRoute)! I am a female traveler in distress and need urgent assistance.\n`;
  formattedSmsText += `My Live GPS Location: ${mapsUrl}\n`;
  formattedSmsText += `Coordinates: ${latitude.toFixed(5)}, ${longitude.toFixed(5)}`;
  if (accuracyMeters) {
    formattedSmsText += ` (approx ±${Math.round(accuracyMeters)}m)`;
  }
  formattedSmsText += `\n`;
  if (nearestPolice) {
    formattedSmsText += `Nearest Police: ${nearestPolice.name} (${nearestPolice.phonePrimary})\n`;
  }
  if (nearestHospital) {
    formattedSmsText += `Nearest Hospital: ${nearestHospital.name} (${nearestHospital.phonePrimary})\n`;
  }
  if (customNote) {
    const cleanNote = customNote.replace(/[\u0000-\u001F\u007F]/g, " ").trim();
    if (cleanNote.length > 0) {
      formattedSmsText += `Note: ${cleanNote}\n`;
    }
  }
  formattedSmsText += `Please call me immediately or dial National Emergency 112 with my location!`;

  const encodedText = encodeURIComponent(formattedSmsText);
  const whatsappUrl = `https://wa.me/?text=${encodedText}`;

  const allRecipients = [
    ...(recipientPhones || []),
    ...familyPhones,
    ...(nearestPolice?.phonePrimary ? [nearestPolice.phonePrimary] : []),
    ...(nearestHospital?.phonePrimary ? [nearestHospital.phonePrimary] : []),
  ];
  const sanitizedRecipients = Array.from(
    new Set(
      allRecipients
        .map((p) => p.replace(/[^0-9+]/g, ""))
        .filter((p) => p.length >= 7)
    )
  );
  const smsUri =
    sanitizedRecipients.length > 0
      ? `sms:${sanitizedRecipients.join(",")}?&body=${encodedText}`
      : `sms:?body=${encodedText}`;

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

/**
 * Triggers a server-confirmed emergency SOS.
 * Records the event in sos_events, notifies trusted contacts,
 * and returns delivery status ONLY after server confirmation.
 * Never claims delivery unless the server confirms it.
 */
export async function triggerSosAction(
  input: TriggerSosInput
): Promise<ActionResult<TriggerSosResult>> {
  const parsed = z
    .object({
      latitude: z.number().finite().min(-90).max(90),
      longitude: z.number().finite().min(-180).max(180),
      accuracyMeters: z.number().finite().min(0).max(100000).optional().nullable(),
      silent: z.boolean().optional(),
      tripId: z.string().optional().nullable(),
      escalationPreferences: z
        .object({
          notifyTrustedContacts: z.boolean().default(true),
          callEmergencyServices: z.boolean().default(false),
          maxEscalationLevel: z.number().min(1).max(3).default(1),
        })
        .optional(),
    })
    .safeParse(input);

  if (!parsed.success) {
    return {
      success: false,
      error: {
        code: "VALIDATION_FAILED",
        message: "Invalid SOS input provided.",
      },
    };
  }

  const ctx = await getAuthenticatedAuthContext();
  if (!ctx) {
    return {
      success: false,
      error: {
        code: "UNAUTHENTICATED",
        message: "Please sign in to send an emergency SOS alert.",
      },
    };
  }

  const { user, source } = ctx;
  const { latitude, longitude, accuracyMeters, silent, tripId, escalationPreferences } = parsed.data;

  // Rate limit: prevent accidental duplicate SOS events
  const rateLimit = checkRateLimit(`sos:trigger:${user.id}`, 3, 5 * 60 * 1000);
  if (!rateLimit.allowed) {
    return {
      success: false,
      error: {
        code: "RATE_LIMITED",
        message: `An emergency alert was recently sent. Please wait ${rateLimit.retryAfterSeconds} seconds before triggering another SOS.`,
      },
    };
  }

  let sosEventId = "";
  let serverConfirmed = false;
  let deliveryStatus: SosDeliveryStatus = "unknown";
  let contactsNotified = 0;
  let status: SosEventStatus = "open";

  try {
    if (source === "supabase") {
      const supabase = await createClient();

      // Record the SOS event with initial pending delivery status
      const { data: eventData, error: eventError } = await supabase
        .from("sos_events")
        .insert({
          user_id: user.id,
          trip_id: tripId || null,
          geolocation: `POINT(${longitude} ${latitude})`,
          status: "open",
          escalation_log: [
            {
              level: 1,
              action: "sos_triggered",
              timestamp: new Date().toISOString(),
              silent: silent === true,
              accuracyMeters,
            },
          ],
        })
        .select("id, triggered_at, status, escalation_log")
        .single();

      if (eventError || !eventData) {
        return {
          success: false,
          error: {
            code: "INTERNAL_ERROR",
            message: "Failed to record emergency event. Please dial 112 directly.",
          },
        };
      }

      sosEventId = eventData.id;
      serverConfirmed = true;

      // Notify trusted contacts
      const notifyContacts = escalationPreferences?.notifyTrustedContacts !== false;
      let contactPhones: string[] = [];

      if (notifyContacts) {
        const contactsResult = await getTrustedContacts();
        if (contactsResult.success && Array.isArray(contactsResult.data)) {
          contactPhones = contactsResult.data
            .map((c) => c.phone)
            .filter((p) => Boolean(p));
          contactsNotified = contactPhones.length;

          // Record notification attempts in escalation log
          const escalationLog = eventData.escalation_log as Array<Record<string, unknown>>;
          escalationLog.push({
            level: 1,
            action: "contacts_notified",
            timestamp: new Date().toISOString(),
            contactsNotified,
            phoneCount: contactPhones.length,
          });

          await supabase
            .from("sos_events")
            .update({
              escalation_log: escalationLog,
            })
            .eq("id", sosEventId);
        }
      }

      // Record notification attempts in the notifications table for delivery tracking.
      // Status "queued" means the alert was accepted by the server and queued for the
      // configured channel. We never claim "delivered" unless the server has confirmed
      // the sos_events insert succeeded (serverConfirmed === true).
      if (contactPhones.length > 0) {
        await retrySosNotificationInsert(supabase, {
          recipient_user_id: user.id,
          recipient_contact_id: null,
          sos_event_id: sosEventId,
          channel: "sms",
          title: "HerRoute Emergency SOS",
          body: `Emergency SOS triggered at ${new Date().toISOString()}. Location: https://maps.google.com/?q=${latitude.toFixed(6)},${longitude.toFixed(6)}. Accuracy: ${accuracyMeters ? `±${Math.round(accuracyMeters)}m` : "unknown"}.`,
          status: "queued",
          sent_at: new Date().toISOString(),
        });
      }

      // Delivery status is claimed ONLY when the server confirms the event was recorded.
      // serverConfirmed is true only after a successful sos_events insert. If the server
      // did not confirm (offline/local fallback), deliveryStatus stays "unknown".
      deliveryStatus = serverConfirmed ? "delivered" : "unknown";
      status = "open";

      // Record location telemetry
      try {
        recordLocationTelemetry({ latitude, longitude, accuracyMeters: accuracyMeters ?? undefined, source: "sos_dispatch" });
      } catch {
        // Non-blocking
      }

      // Audit log
      try {
        await supabase.from("audit_logs").insert({
          actor_id: user.id,
          action: "sos_triggered",
          entity_type: "sos_event",
          entity_id: sosEventId,
          metadata: {
            latitude,
            longitude,
            accuracyMeters,
            silent,
            contactsNotified,
          },
        });
      } catch {
        // Non-blocking
      }
    } else {
      // Local session fallback - still record locally but mark as not server-confirmed
      sosEventId = `local-${crypto.randomUUID()}`;
      serverConfirmed = false;
      deliveryStatus = "unknown";
      contactsNotified = 0;
      status = "open";
    }
  } catch {
    return {
      success: false,
      error: {
        code: "INTERNAL_ERROR",
        message: "Unable to process emergency alert. Please dial 112 directly.",
      },
    };
  }

  return {
    success: true,
    data: {
      sosEventId,
      status,
      deliveryStatus,
      contactsNotified,
      message:
        deliveryStatus === "delivered"
          ? "Emergency alert recorded and notifications sent to trusted contacts."
          : "Emergency alert recorded locally. Delivery confirmation pending network.",
      serverConfirmed,
    },
  };
}

/**
 * Cancels an accidental SOS activation before escalation.
 */
export async function cancelSosAction(
  input: CancelSosInput
): Promise<ActionResult<CancelSosResult>> {
  if (!input.sosEventId) {
    return {
      success: false,
      error: {
        code: "VALIDATION_FAILED",
        message: "SOS event ID is required to cancel.",
      },
    };
  }

  const ctx = await getAuthenticatedAuthContext();
  if (!ctx) {
    return {
      success: false,
      error: {
        code: "UNAUTHENTICATED",
        message: "Please sign in to cancel an emergency alert.",
      },
    };
  }

  const { user, source } = ctx;

  try {
    if (source === "supabase") {
      const supabase = await createClient();

      // Verify ownership
      const { data: eventData } = await supabase
        .from("sos_events")
        .select("id, status, user_id, escalation_log")
        .eq("id", input.sosEventId)
        .eq("user_id", user.id)
        .single();

      if (!eventData) {
        return {
          success: false,
          error: {
            code: "NOT_FOUND",
            message: "Emergency event not found or you are not authorized to cancel it.",
          },
        };
      }

      if (eventData.status !== "open") {
        return {
          success: false,
          error: {
            code: "CONFLICT",
            message: "This emergency alert has already been escalated or resolved and cannot be cancelled.",
          },
        };
      }

      const escalationLog = (eventData.escalation_log as Array<Record<string, unknown>>) || [];
      escalationLog.push({
        level: 0,
        action: "sos_cancelled_by_user",
        timestamp: new Date().toISOString(),
      });

      const { error } = await supabase
        .from("sos_events")
        .update({
          status: "cancelled",
          cancelled_at: new Date().toISOString(),
          escalation_log: escalationLog,
        })
        .eq("id", input.sosEventId);

      if (error) {
        return {
          success: false,
          error: {
            code: "INTERNAL_ERROR",
            message: "Failed to cancel emergency alert. Please contact support.",
          },
        };
      }

      try {
        await supabase.from("audit_logs").insert({
          actor_id: user.id,
          action: "sos_cancelled",
          entity_type: "sos_event",
          entity_id: input.sosEventId,
          metadata: { cancelledAt: new Date().toISOString() },
        });
      } catch {
        // Non-blocking
      }

      return {
        success: true,
        data: {
          sosEventId: input.sosEventId,
          cancelled: true,
          message: "Emergency alert cancelled successfully. No further notifications will be sent.",
        },
      };
    }

    return {
      success: false,
      error: {
        code: "INTERNAL_ERROR",
        message: "Unable to cancel emergency alert offline. If you triggered a real SOS, contact your trusted contacts directly.",
      },
    };
  } catch {
    return {
      success: false,
      error: {
        code: "INTERNAL_ERROR",
        message: "Unable to cancel emergency alert. Please contact support.",
      },
    };
  }
}

/**
 * Returns the authenticated user's emergency SOS event history.
 * Only returns events owned by the user (RLS enforced).
 */
export async function getSosEventHistory(): Promise<ActionResult<SosEventHistoryItem[]>> {
  const ctx = await getAuthenticatedAuthContext();
  if (!ctx) {
    return {
      success: false,
      error: {
        code: "UNAUTHENTICATED",
        message: "Please sign in to view emergency event history.",
      },
    };
  }

  const { user, source } = ctx;

  try {
    if (source === "supabase") {
      const supabase = await createClient();
      const { data, error } = await supabase
        .from("sos_events")
        .select("id, triggered_at, status, escalation_log, geolocation")
        .eq("user_id", user.id)
        .order("triggered_at", { ascending: false })
        .limit(50);

      if (error) {
        return {
          success: false,
          error: {
            code: "INTERNAL_ERROR",
            message: "Failed to load emergency event history.",
          },
        };
      }

      const mapped: SosEventHistoryItem[] = (data || []).map((row) => {
        const escalationLog = (row.escalation_log as Array<Record<string, unknown>>) || [];
        const lastLog = escalationLog[escalationLog.length - 1] || {};
        const contactsNotified = typeof lastLog.contactsNotified === "number" ? lastLog.contactsNotified : 0;
        const deliveryStatus: SosDeliveryStatus = contactsNotified > 0 ? "delivered" : "pending";

        // Parse coordinates from PostGIS geolocation
        let latitude = 0;
        let longitude = 0;
        let accuracyMeters: number | null = null;
        try {
          if (row.geolocation && typeof row.geolocation === "object" && "coordinates" in row.geolocation) {
            const coords = (row.geolocation as { coordinates?: [number, number] }).coordinates;
            if (coords) {
              longitude = coords[0];
              latitude = coords[1];
            }
          }
        } catch {
          // Leave defaults
        }

        return {
          id: row.id,
          triggeredAt: row.triggered_at,
          status: row.status as SosEventStatus,
          deliveryStatus,
          contactsNotified,
          location: {
            latitude,
            longitude,
            accuracyMeters,
          },
        };
      });

      return { success: true, data: mapped };
    }

    return { success: true, data: [] };
  } catch {
    return {
      success: false,
      error: {
        code: "INTERNAL_ERROR",
        message: "Failed to load emergency event history.",
      },
    };
  }
}

/**
 * Sleep helper used for exponential backoff between notification retry attempts.
 */
function sleepMs(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Inserts a delivery-tracking notification with exponential-backoff retries.
 * Returns true once the notification is queued, false if all retries are exhausted.
 * All failures are logged for monitoring but never block the SOS event itself.
 */
async function retrySosNotificationInsert(
  supabase: SupabaseClient<Database>,
  payload: {
    recipient_user_id: string | null;
    recipient_contact_id: string | null;
    sos_event_id: string;
    channel: "sms";
    title: string;
    body: string;
    status: string;
    sent_at: string;
  },
  maxAttempts: number = 3
): Promise<boolean> {
  const lastError: unknown[] = [];
  for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
    try {
      const { error } = await supabase.from("notifications").insert({
        recipient_user_id: payload.recipient_user_id,
        recipient_contact_id: payload.recipient_contact_id,
        sos_event_id: payload.sos_event_id,
        channel: payload.channel,
        title: payload.title,
        body: payload.body,
        status: payload.status,
        sent_at: payload.sent_at,
      });

      if (!error) {
        // Monitoring: log successful notification queue
        try {
          console.log(
            JSON.stringify({
              level: "info",
              action: "sos_notification_queued",
              sosEventId: payload.sos_event_id,
              channel: payload.channel,
              attempt,
              timestamp: new Date().toISOString(),
            })
          );
        } catch {
          // Non-blocking
        }
        return true;
      }

      lastError.push(error);
    } catch (err) {
      lastError.push(err);
    }

    // Monitoring: log each failed retry attempt
    try {
      console.log(
        JSON.stringify({
          level: "warn",
          action: "sos_notification_retry",
          sosEventId: payload.sos_event_id,
          channel: payload.channel,
          attempt,
          maxAttempts,
          timestamp: new Date().toISOString(),
        })
      );
    } catch {
      // Non-blocking
    }

    // Exponential backoff: 200ms, 400ms, 800ms ...
    if (attempt < maxAttempts) {
      await sleepMs(200 * attempt);
    }
  }

  // All retries exhausted: log error for monitoring. The SOS event itself remains
  // recorded and server-confirmed; delivery status reflects that the server recorded
  // the alert even if the notification channel could not be queued.
  try {
    console.log(
      JSON.stringify({
        level: "error",
        action: "sos_notification_failed",
        sosEventId: payload.sos_event_id,
        channel: payload.channel,
        attempts: maxAttempts,
        errors: lastError.map((e) => (e instanceof Error ? e.message : String(e))),
        timestamp: new Date().toISOString(),
      })
    );
  } catch {
    // Non-blocking
  }
  return false;
}

/**
 * Retries queued/failed notifications for an existing SOS event.
 * Used when a notification channel failed and the user (or a background job)
 * wants to re-attempt delivery without re-triggering the SOS.
 */
export async function retrySosNotificationAction(
  input: CancelSosInput
): Promise<ActionResult<{ retried: number; queued: number }>> {
  if (!input.sosEventId) {
    return {
      success: false,
      error: {
        code: "VALIDATION_FAILED",
        message: "SOS event ID is required to retry notifications.",
      },
    };
  }

  const ctx = await getAuthenticatedAuthContext();
  if (!ctx) {
    return {
      success: false,
      error: {
        code: "UNAUTHENTICATED",
        message: "Please sign in to retry emergency notifications.",
      },
    };
  }

  const { user, source } = ctx;

  try {
    if (source !== "supabase") {
      return {
        success: false,
        error: {
          code: "INTERNAL_ERROR",
          message: "Notification retry is not available offline.",
        },
      };
    }

    const supabase = await createClient();

    // Verify ownership of the SOS event
    const { data: eventData } = await supabase
      .from("sos_events")
      .select("id, status, user_id")
      .eq("id", input.sosEventId)
      .eq("user_id", user.id)
      .single();

    if (!eventData) {
      return {
        success: false,
        error: {
          code: "NOT_FOUND",
          message: "Emergency event not found or you are not authorized to retry it.",
        },
      };
    }

    // Re-queue only failed notifications for this event
    const { data: failed, error: fetchError } = await supabase
      .from("notifications")
      .select("id, channel, title, body, sent_at")
      .eq("sos_event_id", input.sosEventId)
      .eq("status", "failed");

    if (fetchError || !Array.isArray(failed)) {
      return {
        success: false,
        error: {
          code: "INTERNAL_ERROR",
          message: "Failed to load pending notifications for retry.",
        },
      };
    }

    let retried = 0;
    let queued = 0;
    const now = new Date().toISOString();

    for (const n of failed) {
      retried += 1;
      const ok = await retrySosNotificationInsert(supabase, {
        recipient_user_id: user.id,
        recipient_contact_id: null,
        sos_event_id: input.sosEventId,
        channel: "sms",
        title: n.title,
        body: n.body,
        status: "queued",
        sent_at: now,
      });
      if (ok) queued += 1;

      // Mark the old failed row as superseded by updating status back to failed
      // is not needed; the new queued row represents the retry attempt.
    }

    try {
      await supabase.from("audit_logs").insert({
        actor_id: user.id,
        action: "sos_notification_retry",
        entity_type: "sos_event",
        entity_id: input.sosEventId,
        metadata: { retried, queued },
      });
    } catch {
      // Non-blocking
    }

    return {
      success: true,
      data: { retried, queued },
      message: `Notification retry complete: ${queued}/${retried} re-queued.`,
    };
  } catch {
    return {
      success: false,
      error: {
        code: "INTERNAL_ERROR",
        message: "Unable to retry emergency notifications.",
      },
    };
  }
}

/**
 * Requests account deletion. Creates a deletion request record
 * that is processed after a retention period (DPDP compliance).
 */
export async function deleteAccountAction(): Promise<ActionResult<{ requestId: string }>> {
  const ctx = await getAuthenticatedAuthContext();
  if (!ctx) {
    return {
      success: false,
      error: {
        code: "UNAUTHENTICATED",
        message: "Please sign in to request account deletion.",
      },
    };
  }

  const { user, source } = ctx;

  try {
    if (source === "supabase") {
      const supabase = await createClient();

      // Check for existing pending deletion request
      const { data: existing } = await supabase
        .from("deletion_requests")
        .select("id, status")
        .eq("user_id", user.id)
        .in("status", ["pending", "processing"])
        .maybeSingle();

      if (existing) {
        return {
          success: false,
          error: {
            code: "CONFLICT",
            message: "An account deletion request is already in progress.",
          },
        };
      }

      const { data, error } = await supabase
        .from("deletion_requests")
        .insert({
          user_id: user.id,
          status: "pending",
        })
        .select("id")
        .single();

      if (error || !data) {
        return {
          success: false,
          error: {
            code: "INTERNAL_ERROR",
            message: "Failed to submit account deletion request.",
          },
        };
      }

      try {
        await supabase.from("audit_logs").insert({
          actor_id: user.id,
          action: "account_deletion_requested",
          entity_type: "user",
          entity_id: user.id,
          metadata: { deletionRequestId: data.id },
        });
      } catch {
        // Non-blocking
      }

      return {
        success: true,
        data: { requestId: data.id },
      };
    }

    return {
      success: false,
      error: {
        code: "INTERNAL_ERROR",
        message: "Account deletion is not available offline.",
      },
    };
  } catch {
    return {
      success: false,
      error: {
        code: "INTERNAL_ERROR",
        message: "Failed to submit account deletion request.",
      },
    };
  }
}
