import type { CheckIn, EscalationAlertPayload } from "./types";

export interface StoredCheckIn {
  checkIn: CheckIn;
  ownerId: string;
}

export let mockCheckInsStore: StoredCheckIn[] = [];

export function resetMockCheckInsStore(): void {
  mockCheckInsStore = [];
}

export function setMockCheckInsStore(items: StoredCheckIn[]): void {
  mockCheckInsStore = items;
}

/**
 * Server-only background escalation executor (never exposed as a public Server Action RPC).
 */
export async function triggerEscalationCheck(): Promise<{
  processed: number;
  escalatedCount: number;
  alertsDispatched: EscalationAlertPayload[];
}> {
  const now = Date.now();
  const alertsDispatched: EscalationAlertPayload[] = [];
  let escalatedCount = 0;

  mockCheckInsStore.forEach(({ checkIn }) => {
    if (checkIn.status === "pending" || checkIn.status === "missed") {
      const scheduledTime = new Date(checkIn.scheduledFor).getTime();
      const graceEndTime = scheduledTime + checkIn.gracePeriodMinutes * 60 * 1000;

      if (now >= graceEndTime) {
        checkIn.status = "escalated";
        checkIn.escalatedAt = new Date().toISOString();
        escalatedCount++;

        const overdueMinutes = Math.round((now - scheduledTime) / 60000);

        alertsDispatched.push({
          checkInId: checkIn.id,
          travelerName: "Traveler",
          tripTitle: checkIn.tripTitle || "Solo Route",
          scheduledFor: checkIn.scheduledFor,
          overdueMinutes,
          contactName: "Primary Emergency Contact",
          contactPhone: "+919876543210",
          smsMessage: `HerRoute Safety Alert: Traveler check-in for "${checkIn.tripTitle || "Solo Route"}" is ${overdueMinutes} mins overdue. Note: Informational notice, not police dispatch. Verify safety or call 112.`,
        });
      }
    }
  });

  return {
    processed: mockCheckInsStore.length,
    escalatedCount,
    alertsDispatched,
  };
}
