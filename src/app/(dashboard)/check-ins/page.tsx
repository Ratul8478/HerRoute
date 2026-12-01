"use client";

import React, { useState, useEffect } from "react";
import { getCheckIns } from "@/features/checkins/actions";
import { getTrips } from "@/features/trips/actions";
import { CheckInCard } from "@/features/checkins/components/CheckInCard";
import { CreateCheckInModal } from "@/features/checkins/components/CreateCheckInModal";
import { QuickConfirmButton } from "@/features/checkins/components/QuickConfirmButton";
import { CheckInCountdown } from "@/features/checkins/components/CheckInCountdown";
import type { CheckIn } from "@/features/checkins/types";
import type { Trip } from "@/features/trips/types";
import { Clock, Plus, ShieldCheck } from "lucide-react";

export default function CheckInsPage() {
  const [checkIns, setCheckIns] = useState<CheckIn[]>([]);
  const [trips, setTrips] = useState<Trip[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [filterTab, setFilterTab] = useState<"active" | "history">("active");

  useEffect(() => {
    let isMounted = true;
    Promise.all([getCheckIns(), getTrips()]).then(([checkInsRes, tripsRes]) => {
      if (isMounted) {
        if (checkInsRes.success && checkInsRes.data) setCheckIns(checkInsRes.data);
        if (tripsRes.success && tripsRes.data) setTrips(tripsRes.data);
        setIsLoading(false);
      }
    });
    return () => {
      isMounted = false;
    };
  }, []);

  const activeCheckIns = checkIns.filter(
    (c) => c.status === "pending" || c.status === "missed"
  );
  const historyCheckIns = checkIns.filter(
    (c) => c.status === "completed" || c.status === "escalated"
  );
  const primaryActive = activeCheckIns[0] || null;

  const handleCheckInCreated = (newCheckIn: CheckIn) => {
    setCheckIns((prev) => [newCheckIn, ...prev]);
  };

  const handleCheckInUpdated = (updated: CheckIn) => {
    setCheckIns((prev) => prev.map((c) => (c.id === updated.id ? updated : c)));
  };

  const handleCheckInCancelled = (id: string) => {
    setCheckIns((prev) => prev.filter((c) => c.id !== id));
  };

  return (
    <div className="space-y-6">
      <header className="rounded-[16px] bg-[#115E31] text-[#FFFFFF] p-6 sm:p-7 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-[0_8px_22px_rgba(17,94,49,0.2)]">
        <div>
          <p className="inline-block font-mono text-[12px] text-[#14532D] bg-[#E7F7EE] px-2.5 py-1 rounded-[6px] mb-2 font-medium">
            Proactive safety timers
          </p>
          <h1 className="font-display text-[32px] font-normal leading-[1.12] tracking-[-0.02em] text-[#FFFFFF]">
            Scheduled safety check-ins
          </h1>
          <p className="text-[14px] text-[#DDF3E6] mt-1.5 max-w-2xl leading-[1.55]">
            Set milestone timers during solo transit. Unconfirmed deadlines notify trusted contacts after your grace window closes.
          </p>
        </div>

        <button
          onClick={() => setIsModalOpen(true)}
          type="button"
          className="h-10 px-4 rounded-[8px] bg-[#FFFFFF] hover:bg-[#E7F7EE] text-[#14532D] font-semibold text-[13.5px] inline-flex items-center justify-center gap-2 transition-[background-color] duration-150 cursor-pointer shrink-0 shadow-[0_2px_8px_rgba(0,0,0,0.12)]"
        >
          <Plus className="w-4 h-4 text-[#15803D]" strokeWidth={1.8} />
          <span>Schedule check-in</span>
        </button>
      </header>

      {primaryActive && (
        <div className="p-6 rounded-[14px] bg-[#E7F7EE] border border-[#15803D]/30 border-l-4 border-l-[#15803D] shadow-[0_2px_6px_rgba(21,128,61,0.08)] flex flex-col md:flex-row md:items-center justify-between gap-5">
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-[12px] font-mono text-[#15803D]">
              <span className="w-2 h-2 rounded-full bg-[#15803D]" aria-hidden="true" />
              <span>Active safety timer</span>
            </div>

            <h2 className="font-mono text-[22px] font-medium text-[#1F1B16] tabular-nums">
              Next check-in:{" "}
              {new Date(primaryActive.scheduledFor).toLocaleTimeString("en-IN", {
                hour: "2-digit",
                minute: "2-digit",
              })}
            </h2>

            <p className="text-[13px] text-[#5E554A] max-w-lg">
              {primaryActive.tripTitle} · Grace window: {primaryActive.gracePeriodMinutes} mins
            </p>

            <div className="pt-1">
              <CheckInCountdown checkIn={primaryActive} />
            </div>
          </div>

          <QuickConfirmButton
            checkIn={primaryActive}
            onConfirmed={handleCheckInUpdated}
            size="lg"
          />
        </div>
      )}

      <div className="flex items-center gap-2 border-b border-[rgba(31,27,22,0.08)] pb-3">
        <button
          type="button"
          onClick={() => setFilterTab("active")}
          className={`h-8.5 px-3.5 rounded-[8px] text-[13px] font-medium transition-[background-color,color] duration-150 cursor-pointer tabular-nums ${
            filterTab === "active"
              ? "bg-[#1F1B16] text-[#FDFBF7]"
              : "bg-[#EFE9DF]/70 text-[#5E554A] hover:text-[#1F1B16]"
          }`}
        >
          Active timers ({activeCheckIns.length})
        </button>

        <button
          type="button"
          onClick={() => setFilterTab("history")}
          className={`h-8.5 px-3.5 rounded-[8px] text-[13px] font-medium transition-[background-color,color] duration-150 cursor-pointer tabular-nums ${
            filterTab === "history"
              ? "bg-[#1F1B16] text-[#FDFBF7]"
              : "bg-[#EFE9DF]/70 text-[#5E554A] hover:text-[#1F1B16]"
          }`}
        >
          History ({historyCheckIns.length})
        </button>
      </div>

      {isLoading && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="bg-[#FDFBF7] rounded-[14px] border border-[rgba(31,27,22,0.08)] p-5 space-y-3">
              <div className="h-3.5 bg-[#EFE9DF] rounded-[4px] w-1/3" />
              <div className="h-6 bg-[#EFE9DF] rounded-[4px] w-2/3" />
              <div className="h-10 bg-[#EFE9DF]/70 rounded-[8px]" />
            </div>
          ))}
        </div>
      )}

      {!isLoading && (
        <>
          {filterTab === "active" &&
            (activeCheckIns.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {activeCheckIns.map((item) => (
                  <CheckInCard
                    key={item.id}
                    checkIn={item}
                    onUpdated={handleCheckInUpdated}
                    onCancelled={handleCheckInCancelled}
                  />
                ))}
              </div>
            ) : (
              <div className="bg-[#FDFBF7] border border-[rgba(31,27,22,0.08)] rounded-[14px] p-10 text-center max-w-md mx-auto">
                <div className="w-10 h-10 rounded-[10px] bg-[#EFE9DF] text-[#99261E] flex items-center justify-center mx-auto mb-3">
                  <Clock className="w-5 h-5" strokeWidth={1.5} />
                </div>
                <h3 className="text-[16px] font-medium text-[#1F1B16] mb-1">
                  No active check-in timers
                </h3>
                <p className="text-[13px] text-[#5E554A] mb-5 leading-[1.55]">
                  Schedule a timer before taking a cab, boarding an evening train, or arriving at a new stay.
                </p>
                <button
                  onClick={() => setIsModalOpen(true)}
                  type="button"
                  className="h-9 px-4 rounded-[8px] bg-[#B8332A] hover:bg-[#9B271F] text-[#FDFBF7] font-medium text-[13px] inline-flex items-center gap-2 cursor-pointer"
                >
                  <Plus className="w-4 h-4" strokeWidth={1.5} />
                  <span>Schedule check-in</span>
                </button>
              </div>
            ))}

          {filterTab === "history" &&
            (historyCheckIns.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {historyCheckIns.map((item) => (
                  <CheckInCard
                    key={item.id}
                    checkIn={item}
                    onUpdated={handleCheckInUpdated}
                    onCancelled={handleCheckInCancelled}
                  />
                ))}
              </div>
            ) : (
              <div className="bg-[#FDFBF7] border border-[rgba(31,27,22,0.08)] rounded-[14px] p-10 text-center max-w-md mx-auto">
                <div className="w-10 h-10 rounded-[10px] bg-[#EFE9DF] text-[#6E655A] flex items-center justify-center mx-auto mb-3">
                  <ShieldCheck className="w-5 h-5" strokeWidth={1.5} />
                </div>
                <h3 className="text-[16px] font-medium text-[#1F1B16] mb-1">
                  No confirmation history yet
                </h3>
                <p className="text-[13px] text-[#5E554A]">
                  Confirmed and escalated check-in records appear here with timestamps.
                </p>
              </div>
            ))}
        </>
      )}

      <div className="bg-[#FDFBF7] rounded-[14px] border border-[rgba(31,27,22,0.08)] p-5">
        <div className="flex items-center gap-2 mb-3">
          <ShieldCheck className="w-4 h-4 text-[#15803D]" strokeWidth={1.5} />
          <h3 className="text-[14.5px] font-medium text-[#1F1B16]">
            Escalation sequence
          </h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-[13px] text-[#5E554A]">
          <div className="bg-[#EFE9DF]/60 border border-[rgba(31,27,22,0.06)] p-3.5 rounded-[10px]">
            <strong className="font-medium text-[#1F1B16] block mb-1">1. Target deadline</strong>
            Prompt appears to confirm safe arrival.
          </div>
          <div className="bg-[rgba(180,83,9,0.06)] border border-[rgba(180,83,9,0.18)] p-3.5 rounded-[10px]">
            <strong className="font-medium text-[#92400E] block mb-1">2. Grace countdown</strong>
            15–60 minutes to confirm privately before external notifications trigger.
          </div>
          <div className="bg-[rgba(184,51,42,0.06)] border border-[rgba(184,51,42,0.18)] p-3.5 rounded-[10px]">
            <strong className="font-medium text-[#99261E] block mb-1">3. Contact escalation</strong>
            Trusted contacts receive your route stop summary and helpline reference.
          </div>
        </div>
      </div>

      <CreateCheckInModal
        isOpen={isModalOpen}
        trips={trips}
        onClose={() => setIsModalOpen(false)}
        onCheckInCreated={handleCheckInCreated}
      />
    </div>
  );
}
