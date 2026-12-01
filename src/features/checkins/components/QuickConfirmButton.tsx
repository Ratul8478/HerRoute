"use client";

import React, { useState } from "react";
import { confirmCheckIn } from "../actions";
import type { CheckIn } from "../types";
import { CheckCircle2, Loader2 } from "lucide-react";

interface QuickConfirmButtonProps {
  checkIn: CheckIn;
  onConfirmed?: (updated: CheckIn) => void;
  size?: "sm" | "md" | "lg";
}

export function QuickConfirmButton({
  checkIn,
  onConfirmed,
  size = "md",
}: QuickConfirmButtonProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const handleConfirm = async () => {
    setIsSubmitting(true);
    const result = await confirmCheckIn({
      checkInId: checkIn.id,
      note: "Confirmed via 1-tap action",
    });
    setIsSubmitting(false);

    if (result.success && result.data) {
      setIsSuccess(true);
      if (onConfirmed) onConfirmed(result.data);
      setTimeout(() => setIsSuccess(false), 3000);
    }
  };

  if (isSuccess || checkIn.status === "completed") {
    return (
      <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[8px] bg-[#E7F7EE] text-[#115E31] text-[12.5px] font-semibold border border-[#15803D]/25">
        <CheckCircle2 className="w-4 h-4" strokeWidth={1.6} />
        <span>Safety confirmed</span>
      </span>
    );
  }

  const sizeClasses = {
    sm: "h-8 px-3 text-[12.5px]",
    md: "h-9 px-4 text-[13px]",
    lg: "h-10 px-5 text-[14px]",
  };

  return (
    <button
      onClick={handleConfirm}
      disabled={isSubmitting}
      type="button"
      className={`inline-flex items-center justify-center gap-1.5 rounded-[8px] font-medium text-[#FFFFFF] bg-[#15803D] hover:bg-[#115E31] transition-[background-color] duration-150 disabled:opacity-50 cursor-pointer ${sizeClasses[size]}`}
    >
      {isSubmitting ? (
        <>
          <Loader2 className="w-4 h-4 animate-spin" strokeWidth={1.5} />
          <span>Confirming</span>
        </>
      ) : (
        <>
          <CheckCircle2 className="w-4 h-4" strokeWidth={1.5} />
          <span>Confirm I&apos;m safe</span>
        </>
      )}
    </button>
  );
}
