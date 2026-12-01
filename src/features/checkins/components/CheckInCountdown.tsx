"use client";

import React, { useState, useEffect } from "react";
import type { CheckIn } from "../types";
import { Clock, AlertTriangle, AlertCircle } from "lucide-react";

interface CheckInCountdownProps {
  checkIn: CheckIn;
}

export function CheckInCountdown({ checkIn }: CheckInCountdownProps) {
  const [timeLeftText, setTimeLeftText] = useState<string>("");
  const [isGrace, setIsGrace] = useState<boolean>(false);
  const [isOverdue, setIsOverdue] = useState<boolean>(false);

  useEffect(() => {
    const update = () => {
      const scheduledTime = new Date(checkIn.scheduledFor).getTime();
      const graceEndTime = scheduledTime + checkIn.gracePeriodMinutes * 60 * 1000;
      const now = Date.now();

      if (checkIn.status === "completed") {
        setTimeLeftText("Confirmed safe");
        setIsGrace(false);
        setIsOverdue(false);
        return;
      }

      if (checkIn.status === "escalated" || now >= graceEndTime) {
        const minsOverdue = Math.round((now - graceEndTime) / 60000);
        setTimeLeftText(`Overdue (+${minsOverdue}m)`);
        setIsGrace(false);
        setIsOverdue(true);
        return;
      }

      if (now >= scheduledTime) {
        const minsLeftInGrace = Math.round((graceEndTime - now) / 60000);
        setTimeLeftText(`Grace (${minsLeftInGrace}m left)`);
        setIsGrace(true);
        setIsOverdue(false);
        return;
      }

      const diff = scheduledTime - now;
      const hours = Math.floor(diff / (1000 * 60 * 60));
      const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));

      setTimeLeftText(hours > 0 ? `${hours}h ${minutes}m remaining` : `${minutes}m remaining`);
      setIsGrace(false);
      setIsOverdue(false);
    };

    update();
    const interval = setInterval(update, 15000);
    return () => clearInterval(interval);
  }, [checkIn]);

  if (isOverdue) {
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full font-mono text-[11.5px] font-semibold bg-[#FDECEC] text-[#9B271F] border border-[#D9382E]/30 tabular-nums">
        <AlertCircle className="w-3.5 h-3.5" strokeWidth={1.6} />
        <span>{timeLeftText}</span>
      </span>
    );
  }

  if (isGrace) {
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full font-mono text-[11.5px] font-semibold bg-[#FEF3DC] text-[#92400E] border border-[#D97706]/30 tabular-nums">
        <AlertTriangle className="w-3.5 h-3.5" strokeWidth={1.6} />
        <span>{timeLeftText}</span>
      </span>
    );
  }

  if (checkIn.status === "completed") {
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full font-mono text-[11.5px] font-semibold bg-[#E7F7EE] text-[#115E31] border border-[#15803D]/25 tabular-nums">
        <Clock className="w-3.5 h-3.5" strokeWidth={1.6} />
        <span>{timeLeftText}</span>
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full font-mono text-[11.5px] font-semibold bg-[#E6F4F4] text-[#0E4D52] border border-[#0F6D72]/25 tabular-nums">
      <Clock className="w-3.5 h-3.5" strokeWidth={1.6} />
      <span>{timeLeftText}</span>
    </span>
  );
}
