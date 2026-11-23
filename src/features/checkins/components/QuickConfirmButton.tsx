"use client";

import React, { useState } from "react";
import { confirmCheckIn } from "../actions";
import type { CheckIn } from "../types";
import { CheckCircle2, Loader2, Sparkles } from "lucide-react";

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
      note: "Confirmed via 1-Tap Quick Action",
    });
    setIsSubmitting(false);

    if (result.success && result.data) {
      setIsSuccess(true);
      if (onConfirmed) {
        onConfirmed(result.data);
      }
      setTimeout(() => setIsSuccess(false), 3000);
    }
  };

  if (isSuccess || checkIn.status === "completed") {
    return (
      <span className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-2xl bg-emerald-100 text-emerald-800 text-xs font-bold border border-emerald-300">
        <Sparkles className="w-4 h-4 text-emerald-600" />
        <span>Safety Confirmed!</span>
      </span>
    );
  }

  const sizeClasses = {
    sm: "px-3 py-1.5 text-xs",
    md: "px-5 py-2.5 text-xs",
    lg: "px-6 py-3.5 text-sm",
  };

  return (
    <button
      onClick={handleConfirm}
      disabled={isSubmitting}
      type="button"
      className={`inline-flex items-center justify-center gap-2 rounded-2xl font-black text-white bg-emerald-600 hover:bg-emerald-500 shadow-md shadow-emerald-950/40 transition-all disabled:opacity-50 cursor-pointer ${sizeClasses[size]}`}
    >
      {isSubmitting ? (
        <>
          <Loader2 className="w-4 h-4 animate-spin" />
          <span>Confirming...</span>
        </>
      ) : (
        <>
          <CheckCircle2 className="w-4 h-4" />
          <span>I&apos;m Safe (1-Tap Confirm)</span>
        </>
      )}
    </button>
  );
}
