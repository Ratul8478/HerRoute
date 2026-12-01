"use client";

import { useState } from "react";
import { Trash2, Clock, Loader2, CheckCircle2, RotateCcw } from "lucide-react";
import { requestAccountDeletionAction, cancelAccountDeletionAction } from "../actions";

interface DeleteAccountModalProps {
  pendingDeletion: { scheduledPurgeAt: string } | null;
}

export function DeleteAccountModal({ pendingDeletion }: DeleteAccountModalProps) {
  const [isPending, setIsPending] = useState(!!pendingDeletion);
  const [purgeDate, setPurgeDate] = useState<string | null>(
    pendingDeletion ? pendingDeletion.scheduledPurgeAt : null
  );
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const handleRequestDeletion = async () => {
    if (!confirm("Request account deletion? This schedules a 7-day reversible purge.")) return;
    setIsLoading(true);
    try {
      const res = await requestAccountDeletionAction();
      if (res.success) {
        setIsPending(true);
        setPurgeDate(res.data.scheduledPurgeAt);
        setMessage("Deletion scheduled with a 7-day reversible grace period.");
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleCancelDeletion = async () => {
    setIsLoading(true);
    try {
      const res = await cancelAccountDeletionAction();
      if (res.success) {
        setIsPending(false);
        setPurgeDate(null);
        setMessage("Deletion request cancelled. Account remains active.");
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="p-6 rounded-[14px] bg-[#FFFFFF] border border-[#D9382E]/25 border-t-[3px] border-t-[#B8332A] shadow-[0_2px_6px_rgba(31,27,22,0.04)]">
      <div className="flex items-center gap-2 mb-1">
        <span className="w-7 h-7 rounded-[7px] bg-[#FDECEC] text-[#B8332A] flex items-center justify-center shrink-0">
          <Trash2 className="w-4 h-4" strokeWidth={1.6} />
        </span>
        <h2 className="text-[16px] font-semibold text-[#1F1B16]">
          Account erasure (DPDP Right to be Forgotten)
        </h2>
      </div>
      <p className="text-[13px] text-[#5E554A] mb-5 leading-[1.55]">
        Under Section 12 of the DPDP Act, request erasure of personal identifiers with a 7-day reversible window.
      </p>

      {message && (
        <div className="p-3 mb-5 rounded-[8px] bg-[#E7F7EE] border border-[#15803D]/25 text-[13px] flex items-center gap-2 text-[#115E31]">
          <CheckCircle2 className="w-4 h-4 text-[#15803D] shrink-0" strokeWidth={1.6} />
          <span>{message}</span>
        </div>
      )}

      {isPending ? (
        <div className="p-4 rounded-[10px] bg-[#FDECEC] border border-[#D9382E]/25 flex items-start gap-3">
          <Clock className="w-4 h-4 text-[#B8332A] shrink-0 mt-0.5" strokeWidth={1.6} />
          <div>
            <h3 className="text-[14px] font-semibold text-[#9B271F]">Account scheduled for purge</h3>
            <p className="text-[13px] text-[#5E554A] mt-1 leading-[1.55]">
              Permanent erasure scheduled for{" "}
              <strong className="font-semibold text-[#1F1B16]">
                {purgeDate ? new Date(purgeDate).toLocaleDateString("en-IN", { dateStyle: "long" }) : "7 days"}
              </strong>. Active shares and check-in alerts are paused.
            </p>
            <button
              type="button"
              onClick={handleCancelDeletion}
              disabled={isLoading}
              className="mt-3 h-8.5 px-3.5 rounded-[8px] bg-[#0E4D52] hover:bg-[#09363A] text-[#FFFFFF] text-[12.5px] font-medium flex items-center gap-1.5 cursor-pointer"
            >
              {isLoading ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" strokeWidth={1.5} />
              ) : (
                <RotateCcw className="w-3.5 h-3.5" strokeWidth={1.5} />
              )}
              <span>Cancel deletion request</span>
            </button>
          </div>
        </div>
      ) : (
        <div className="p-4 rounded-[10px] bg-[#FAF7F2] border border-[rgba(31,27,22,0.09)] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h3 className="text-[14px] font-semibold text-[#1F1B16]">Request permanent deletion</h3>
            <p className="text-[12.5px] text-[#5E554A] mt-0.5">
              Purges trips, trusted contacts, and check-in history while anonymizing public safety notes.
            </p>
          </div>
          <button
            type="button"
            onClick={handleRequestDeletion}
            disabled={isLoading}
            className="h-9 px-4 rounded-[8px] bg-[#FDECEC] hover:bg-[#B8332A] text-[#9B271F] hover:text-[#FFFFFF] border border-[#D9382E]/30 text-[13px] font-semibold flex items-center justify-center gap-1.5 cursor-pointer shrink-0 transition-[background-color,color] duration-150"
          >
            {isLoading && <Loader2 className="w-3.5 h-3.5 animate-spin" strokeWidth={1.5} />}
            <span>Request deletion</span>
          </button>
        </div>
      )}
    </div>
  );
}
