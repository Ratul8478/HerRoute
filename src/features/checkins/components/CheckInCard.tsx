"use client";

import React, { useState } from "react";
import type { CheckIn } from "../types";
import { CheckInCountdown } from "./CheckInCountdown";
import { QuickConfirmButton } from "./QuickConfirmButton";
import { cancelCheckIn } from "../actions";
import { Clock, Calendar, CheckCircle, AlertTriangle, AlertCircle, Trash2 } from "lucide-react";

interface CheckInCardProps {
  checkIn: CheckIn;
  onUpdated: (updated: CheckIn) => void;
  onCancelled: (id: string) => void;
}

export function CheckInCard({ checkIn, onUpdated, onCancelled }: CheckInCardProps) {
  const [isCancelling, setIsCancelling] = useState(false);

  const handleCancel = async () => {
    if (confirm("Cancel this scheduled safety check-in timer?")) {
      setIsCancelling(true);
      const res = await cancelCheckIn({ checkInId: checkIn.id });
      setIsCancelling(false);
      if (res.success) {
        onCancelled(checkIn.id);
      }
    }
  };

  const formatScheduledDate = (iso: string) => {
    try {
      const date = new Date(iso);
      return date.toLocaleString("en-IN", {
        month: "short",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      });
    } catch {
      return iso;
    }
  };

  const isPendingOrGrace = checkIn.status === "pending" || checkIn.status === "missed";

  return (
    <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm hover:shadow-md transition-shadow flex flex-col justify-between">
      <div>
        {/* Top Header: Countdown & Trip Title */}
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <span className="text-xs font-bold text-terracotta uppercase tracking-wider">
            {checkIn.tripTitle || "Active Journey"}
          </span>
          <CheckInCountdown checkIn={checkIn} />
        </div>

        {/* Scheduled time */}
        <div className="flex items-center gap-2 mb-2">
          <Clock className="w-5 h-5 text-slate-700" />
          <h3 className="text-xl font-black text-slate-900">
            {formatScheduledDate(checkIn.scheduledFor)}
          </h3>
        </div>

        {/* Grace Period & Note */}
        <div className="text-xs text-slate-500 space-y-1 mb-4">
          <p>
            Escalation Window: <strong>{checkIn.gracePeriodMinutes} mins</strong> after target time.
          </p>
          {checkIn.checkInNote && (
            <p className="p-3 bg-sand-light/50 border border-sand rounded-xl text-slate-700 italic text-xs leading-relaxed">
              &quot;{checkIn.checkInNote}&quot;
            </p>
          )}
        </div>

        {/* Completed status banner */}
        {checkIn.status === "completed" && checkIn.completedAt && (
          <div className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700 bg-emerald-50 px-3 py-1 rounded-xl border border-emerald-200 mb-3">
            <CheckCircle className="w-4 h-4 text-emerald-600" />
            <span>
              Confirmed at {new Date(checkIn.completedAt).toLocaleTimeString("en-IN")}
            </span>
          </div>
        )}
      </div>

      {/* Action Footer */}
      <div className="flex items-center justify-between pt-4 mt-2 border-t border-slate-100">
        {isPendingOrGrace ? (
          <>
            <QuickConfirmButton checkIn={checkIn} onConfirmed={onUpdated} size="sm" />

            <button
              onClick={handleCancel}
              disabled={isCancelling}
              type="button"
              className="text-slate-400 hover:text-rose-600 transition-colors p-1 rounded-lg text-xs font-semibold flex items-center gap-1 disabled:opacity-50"
            >
              <Trash2 className="w-4 h-4" />
              <span>Cancel</span>
            </button>
          </>
        ) : (
          <span className="text-xs font-semibold text-slate-400">
            Check-In Archived
          </span>
        )}
      </div>
    </div>
  );
}
