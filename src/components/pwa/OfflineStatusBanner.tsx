"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { WifiOff, CheckCircle2, ArrowRight } from "lucide-react";
import { useNetworkStatus } from "@/hooks/useNetworkStatus";
import { getTrustedContacts } from "@/features/contacts/actions";
import { getTrips } from "@/features/trips/actions";
import { getActiveCheckIn, confirmCheckIn } from "@/features/checkins/actions";
import {
  saveActiveTripToVault,
  saveTrustedContactsToVault,
} from "@/lib/offline/vault";
import {
  flushOfflineOutbox,
  listPendingOfflineActions,
} from "@/lib/offline/outbox";

interface OfflineStatusBannerProps {
  userEmail?: string;
}

export function OfflineStatusBanner({ userEmail }: OfflineStatusBannerProps) {
  const { isOnline } = useNetworkStatus();
  const [pendingCount, setPendingCount] = useState(0);
  const [syncedMessage, setSyncedMessage] = useState<string | null>(null);
  const hydratedRef = useRef(false);

  useEffect(() => {
    let active = true;

    const syncVaultAndOutbox = async () => {
      const pending = await listPendingOfflineActions();
      if (!active) return;
      setPendingCount(pending.length);

      if (!isOnline) return;

      // Hydrate trusted contacts and active trip into IndexedDB vault once per session when online
      if (userEmail && !hydratedRef.current) {
        hydratedRef.current = true;
        try {
          const [contactsRes, tripsRes] = await Promise.all([
            getTrustedContacts(),
            getTrips(),
          ]);
          if (contactsRes.success && contactsRes.data.length > 0) {
            await saveTrustedContactsToVault(
              contactsRes.data.map((c) => ({
                id: c.id,
                name: c.name,
                phone: c.phone,
                relationship: c.relationship,
              }))
            );
          }
          if (tripsRes.success && tripsRes.data.length > 0) {
            const activeTrip =
              tripsRes.data.find((t) => t.status === "active") ?? tripsRes.data[0];
            await saveActiveTripToVault({
              id: activeTrip.id,
              title: activeTrip.title,
              destination: activeTrip.destinationName,
            });
          }
        } catch {
          // Non-blocking vault hydration
        }
      }

      // Flush any queued offline actions once network returns
      if (pending.length > 0) {
        const result = await flushOfflineOutbox(async (item) => {
          if (item.type === "checkin_confirm") {
            const activeRes = await getActiveCheckIn();
            if (activeRes.success && activeRes.data) {
              const confirmRes = await confirmCheckIn({
                checkInId: activeRes.data.id,
                note: item.payload.note,
                latitude: item.payload.latitude,
                longitude: item.payload.longitude,
              });
              return confirmRes.success;
            }
          }
          return true;
        });
        if (!active) return;
        const remaining = await listPendingOfflineActions();
        setPendingCount(remaining.length);
        if (result.synced > 0) {
          setSyncedMessage(
            `Synced ${result.synced} offline safety check-in${result.synced > 1 ? "s" : ""}`
          );
          setTimeout(() => {
            if (active) setSyncedMessage(null);
          }, 5000);
        }
      }
    };

    void syncVaultAndOutbox();
    return () => {
      active = false;
    };
  }, [isOnline, userEmail]);

  if (isOnline && !syncedMessage) {
    return null;
  }

  if (isOnline && syncedMessage) {
    return (
      <div
        role="status"
        className="mb-4 rounded-[10px] bg-[#E7F7EE] border border-[#15803D]/25 px-4 py-2.5 flex items-center gap-2.5 text-[13px] text-[#115E31]"
      >
        <CheckCircle2 className="w-4 h-4 shrink-0 text-[#15803D]" strokeWidth={1.7} />
        <span className="font-medium">{syncedMessage}</span>
      </div>
    );
  }

  return (
    <div
      role="status"
      className="mb-4 rounded-[12px] bg-[#FEF3DC] border border-[#D97706]/35 px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-[13px] text-[#92400E]"
    >
      <div className="flex items-center gap-2.5 min-w-0">
        <WifiOff className="w-4 h-4 shrink-0 text-[#B45309]" strokeWidth={1.7} />
        <span>
          <strong className="font-semibold">Offline mode active.</strong> Emergency dialing (112), GPS SMS, and safety tools remain available.
          {pendingCount > 0 ? ` (${pendingCount} queued)` : ""}
        </span>
      </div>
      <Link
        href="/offline"
        className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-[7px] bg-[#92400E] hover:bg-[#78350F] text-[#FFFFFF] text-[12px] font-medium shrink-0 transition-[background-color] duration-150"
      >
        <span>Offline Safety Hub</span>
        <ArrowRight className="w-3.5 h-3.5" />
      </Link>
    </div>
  );
}
