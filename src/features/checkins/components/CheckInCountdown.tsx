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
        setTimeLeftText("Confirmed Safe");
        setIsGrace(false);
        setIsOverdue(false);
        return;
      }

      if (checkIn.status === "escalated" || now >= graceEndTime) {
        const minsOverdue = Math.round((now - graceEndTime) / 60000);
        setTimeLeftText(`Overdue (${minsOverdue}m past grace period)`);
        setIsGrace(false);
        setIsOverdue(true);
        return;
      }

      if (now >= scheduledTime) {
        const minsLeftInGrace = Math.round((graceEndTime - now) / 60000);
        setTimeLeftText(`Grace Period (${minsLeftInGrace}m before alert)`);
        setIsGrace(true);
        setIsOverdue(false);
        return;
      }

      const diff = scheduledTime - now;
      const hours = Math.floor(diff / (1000 * 60 * 60));
      const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));

      if (hours > 0) {
        setTimeLeftText(`${hours}h ${minutes}m remaining`);
      } else {
        setTimeLeftText(`${minutes}m remaining`);
      }
      setIsGrace(false);
      setIsOverdue(false);
    };

    update();
    const interval = setInterval(update, 15000); // refresh every 15s
    return () => clearInterval(interval);
  }, [checkIn]);

  if (isOverdue) {
    return (
      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-rose-100 text-rose-800 border border-rose-300">
        <AlertCircle className="w-3.5 h-3.5 text-rose-600 animate-pulse" />
        <span>{timeLeftText}</span>
      </span>
    );
  }

  if (isGrace) {
    return (
      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-amber-100 text-amber-900 border border-amber-300 animate-pulse">
        <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />
        <span>{timeLeftText}</span>
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-blue-50 text-blue-800 border border-blue-200">
      <Clock className="w-3.5 h-3.5 text-blue-600" />
      <span>{timeLeftText}</span>
    </span>
  );
}
