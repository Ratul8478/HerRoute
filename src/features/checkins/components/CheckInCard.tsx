"use client";

import React, { useState } from "react";
import type { CheckIn } from "../types";
import { CheckInCountdown } from "./CheckInCountdown";
import { QuickConfirmButton } from "./QuickConfirmButton";
import { cancelCheckIn } from "../actions";
import { Clock, CheckCircle, Trash2 } from "lucide-react";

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
      if (res.success) onCancelled(checkIn.id);
    }
  };

  const formatScheduledDate = (iso: string) => {
    try {
      return new Date(iso).toLocaleString("en-IN", {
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
  const topBorder =
    checkIn.status === "missed" || checkIn.status === "escalated"
      ? "border-t-[#B8332A]"
      : checkIn.status === "completed"
      ? "border-t-[#15803D]"
      : "border-t-[#0E4D52]";

  return (
    <div
      className={`bg-[#FFFFFF] rounded-[14px] border border-[rgba(31,27,22,0.09)] border-t-[3px] ${topBorder} p-5 shadow-[0_2px_6px_rgba(31,27,22,0.04)] flex flex-col justify-between`}
    >
      <div>
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <span className="text-[12px] font-semibold text-[#1E3A6E] bg-[#EAEFFA] px-2.5 py-0.5 rounded-full">
            {checkIn.tripTitle || "Active journey"}
          </span>
          <CheckInCountdown checkIn={checkIn} />
        </div>

        <div className="flex items-center gap-2.5 mb-2">
          <span className="w-7 h-7 rounded-[7px] bg-[#E7F7EE] text-[#15803D] flex items-center justify-center shrink-0">
            <Clock className="w-4 h-4" strokeWidth={1.6} />
          </span>
          <h3 className="font-mono text-[17px] font-semibold text-[#1F1B16] tabular-nums">
            {formatScheduledDate(checkIn.scheduledFor)}
          </h3>
        </div>

        <div className="text-[12.5px] text-[#5E554A] space-y-2 mb-4">
          <p className="tabular-nums">
            Grace window: <strong className="font-semibold text-[#1F1B16]">{checkIn.gracePeriodMinutes} mins</strong>
          </p>
          {checkIn.checkInNote && (
            <p className="p-2.5 bg-[#FAF7F2] border border-[rgba(31,27,22,0.08)] rounded-[8px] text-[#5E554A] text-[12.5px] leading-[1.5]">
              {checkIn.checkInNote}
            </p>
          )}
        </div>

        {checkIn.status === "completed" && checkIn.completedAt && (
          <div className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-[#115E31] bg-[#E7F7EE] border border-[#15803D]/25 px-2.5 py-1 rounded-[6px] mb-3 font-mono tabular-nums">
            <CheckCircle className="w-3.5 h-3.5" strokeWidth={1.6} />
            <span>Confirmed {new Date(checkIn.completedAt).toLocaleTimeString("en-IN")}</span>
          </div>
        )}
      </div>

      <div className="flex items-center justify-between pt-3 border-t border-[rgba(31,27,22,0.08)]">
        {isPendingOrGrace ? (
          <>
            <QuickConfirmButton checkIn={checkIn} onConfirmed={onUpdated} size="sm" />
            <button
              onClick={handleCancel}
              disabled={isCancelling}
              type="button"
              className="text-[#6E655A] hover:text-[#B8332A] p-1 rounded-[6px] text-[12.5px] font-medium flex items-center gap-1 disabled:opacity-50 cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" strokeWidth={1.5} />
              <span>Cancel</span>
            </button>
          </>
        ) : (
          <span className="text-[12px] text-[#6E655A]">Archived</span>
        )}
      </div>
    </div>
  );
}
