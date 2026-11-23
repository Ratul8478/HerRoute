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
import { Clock, Plus, ShieldCheck, HeartPulse, CheckCircle2, AlertTriangle } from "lucide-react";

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
        if (checkInsRes.success && checkInsRes.data) {
          setCheckIns(checkInsRes.data);
        }
        if (tripsRes.success && tripsRes.data) {
          setTrips(tripsRes.data);
        }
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
    <div className="max-w-6xl mx-auto px-4 py-8 space-y-8">
      {/* Header Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-semibold text-terracotta uppercase tracking-wider">
            Proactive Safety Timers
          </span>
          <h1 className="text-3xl font-extrabold text-slate-900 mt-1">
            Safety Check-In Deck
          </h1>
          <p className="text-sm text-slate-600 mt-1 max-w-xl leading-relaxed">
            Set timer milestones during solo travels or late-night returns. If you don&apos;t tap &quot;I&apos;m Safe&quot; within your grace window, your emergency contacts are automatically alerted with your route context.
          </p>
        </div>

        <div>
          <button
            onClick={() => setIsModalOpen(true)}
            type="button"
            className="w-full md:w-auto px-5 py-3 rounded-2xl bg-terracotta hover:bg-terracotta-dark text-white font-bold text-xs shadow-md transition-all flex items-center justify-center gap-2"
          >
            <Plus className="w-4 h-4" />
            <span>Schedule New Check-In</span>
          </button>
        </div>
      </div>

      {/* Prominent Active Check-in Banner */}
      {primaryActive && (
        <div className="p-6 md:p-8 rounded-3xl bg-gradient-to-r from-gray-900 via-gray-900/95 to-rose-950/40 border border-gray-800 shadow-xl text-white flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping"></span>
              <span className="text-xs font-bold uppercase tracking-wider text-rose-300">
                Active Safety Timer In Progress
              </span>
            </div>

            <h2 className="text-2xl font-black tracking-tight">
              Next Check-In: {new Date(primaryActive.scheduledFor).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" })}
            </h2>

            <p className="text-xs text-gray-400 max-w-md">
              {primaryActive.tripTitle} • Grace Period: {primaryActive.gracePeriodMinutes} mins. Tap confirmation to let your safety circle know you are secure.
            </p>

            <div className="pt-1">
              <CheckInCountdown checkIn={primaryActive} />
            </div>
          </div>

          <div>
            <QuickConfirmButton
              checkIn={primaryActive}
              onConfirmed={handleCheckInUpdated}
              size="lg"
            />
          </div>
        </div>
      )}

      {/* Filter Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-200 pb-3">
        <button
          type="button"
          onClick={() => setFilterTab("active")}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-colors ${
            filterTab === "active"
              ? "bg-slate-900 text-white shadow-sm"
              : "bg-slate-100 text-slate-600 hover:bg-slate-200"
          }`}
        >
          Active Timers ({activeCheckIns.length})
        </button>

        <button
          type="button"
          onClick={() => setFilterTab("history")}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-colors ${
            filterTab === "history"
              ? "bg-slate-900 text-white shadow-sm"
              : "bg-slate-100 text-slate-600 hover:bg-slate-200"
          }`}
        >
          Confirmation History ({historyCheckIns.length})
        </button>
      </div>

      {/* Loading Skeleton */}
      {isLoading && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3].map((i) => (
            <div key={i} className="bg-white rounded-3xl border border-slate-200 p-6 animate-pulse space-y-3">
              <div className="h-4 bg-slate-200 rounded w-1/3"></div>
              <div className="h-8 bg-slate-200 rounded w-2/3"></div>
              <div className="h-10 bg-slate-100 rounded"></div>
            </div>
          ))}
        </div>
      )}

      {/* Check-ins Grid */}
      {!isLoading && (
        <>
          {filterTab === "active" && (
            <>
              {activeCheckIns.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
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
                <div className="bg-sand-light/50 border border-sand rounded-3xl p-12 text-center max-w-lg mx-auto">
                  <div className="w-16 h-16 rounded-full bg-rose-100 text-terracotta flex items-center justify-center mx-auto mb-4">
                    <Clock className="w-8 h-8" />
                  </div>
                  <h3 className="text-xl font-bold text-slate-900 mb-2">
                    No Active Check-In Timers
                  </h3>
                  <p className="text-xs text-slate-600 mb-6 leading-relaxed">
                    Set a check-in before heading out for dinner, boarding a mountain cab, or taking an evening train.
                  </p>
                  <button
                    onClick={() => setIsModalOpen(true)}
                    type="button"
                    className="px-6 py-3 rounded-2xl bg-terracotta hover:bg-terracotta-dark text-white font-bold text-xs shadow-md transition-all inline-flex items-center gap-2"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Schedule Check-In</span>
                  </button>
                </div>
              )}
            </>
          )}

          {filterTab === "history" && (
            <>
              {historyCheckIns.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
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
                <div className="bg-sand-light/50 border border-sand rounded-3xl p-12 text-center max-w-lg mx-auto">
                  <span className="text-4xl mb-3 block">📋</span>
                  <h3 className="text-lg font-bold text-slate-900 mb-1">
                    No Confirmation History Yet
                  </h3>
                  <p className="text-xs text-slate-500">
                    Past confirmed and escalated check-ins will appear here with verification timestamps.
                  </p>
                </div>
              )}
            </>
          )}
        </>
      )}

      {/* Escalation Rules Card */}
      <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm">
        <div className="flex items-center gap-2 mb-3">
          <ShieldCheck className="w-5 h-5 text-emerald-600" />
          <h3 className="text-sm font-bold text-slate-900">
            Automated Escalation Protocol (How it Works)
          </h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs text-slate-600 pt-2">
          <div className="bg-slate-50 p-3.5 rounded-2xl">
            <strong className="text-slate-900 block mb-1">1. Target Time Reached</strong>
            You receive an on-screen prompt and push notification reminder to confirm you are safe.
          </div>

          <div className="bg-amber-50/60 border border-amber-200 p-3.5 rounded-2xl">
            <strong className="text-amber-900 block mb-1">2. Grace Period Countdown</strong>
            You have 15–60 minutes to tap &quot;I&apos;m Safe&quot;. No alerts are sent to family during this window.
          </div>

          <div className="bg-rose-50/60 border border-rose-200 p-3.5 rounded-2xl">
            <strong className="text-rose-900 block mb-1">3. Automated Escalation</strong>
            If unconfirmed, HerRoute dispatches automated SMS alerts to your Trusted Contacts with your destination and last confirmed stop.
          </div>
        </div>
      </div>

      {/* Modal */}
      <CreateCheckInModal
        isOpen={isModalOpen}
        trips={trips}
        onClose={() => setIsModalOpen(false)}
        onCheckInCreated={handleCheckInCreated}
      />
    </div>
  );
}
