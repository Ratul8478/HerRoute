"use client";

import { useState } from "react";
import { AlertTriangle, Trash2, Clock, Loader2, CheckCircle2, RotateCcw } from "lucide-react";
import { requestAccountDeletionAction, cancelAccountDeletionAction } from "../actions";

interface DeleteAccountModalProps {
  pendingDeletion: {
    scheduledPurgeAt: string;
  } | null;
}

export function DeleteAccountModal({ pendingDeletion }: DeleteAccountModalProps) {
  const [isPending, setIsPending] = useState(!!pendingDeletion);
  const [purgeDate, setPurgeDate] = useState<string | null>(
    pendingDeletion ? pendingDeletion.scheduledPurgeAt : null
  );
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const handleRequestDeletion = async () => {
    if (!confirm("Are you sure you wish to request account deletion? This will trigger a 7-day scheduled purge.")) {
      return;
    }

    setIsLoading(true);
    try {
      const res = await requestAccountDeletionAction();
      if (res.success) {
        setIsPending(true);
        setPurgeDate(res.data.scheduledPurgeAt);
        setMessage("Account deletion requested. You have a 7-day reversible grace period.");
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
        setMessage("Account deletion request has been cancelled. Your account remains active.");
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="p-6 rounded-2xl bg-gray-900/80 border border-red-950/40 shadow-xl">
      <div className="flex items-center gap-2 mb-1">
        <Trash2 className="w-5 h-5 text-red-500" />
        <h2 className="text-lg font-bold text-white">Account Erasure (DPDP Right to Be Forgotten)</h2>
      </div>
      <p className="text-xs text-gray-400 mb-6 leading-relaxed">
        Under Section 12 of the DPDP Act, you have the right to erase all personal identifiers. We provide a 7-day reversible grace window before permanent deletion.
      </p>

      {message && (
        <div className="p-3.5 mb-6 rounded-xl bg-gray-950 border border-gray-800 text-xs flex items-center gap-2 text-gray-300">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{message}</span>
        </div>
      )}

      {isPending ? (
        <div className="p-4 rounded-xl bg-red-950/30 border border-red-900/40">
          <div className="flex items-start gap-3">
            <Clock className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />
            <div>
              <h3 className="text-sm font-bold text-white">Account Scheduled for Purge</h3>
              <p className="text-xs text-red-200/80 mt-1 leading-relaxed">
                Your account and personal data are scheduled for permanent erasure on{" "}
                <strong className="text-white">
                  {purgeDate ? new Date(purgeDate).toLocaleDateString("en-IN", { dateStyle: "long" }) : "in 7 days"}
                </strong>. All active trip shares and check-in alerts are paused.
              </p>
              <button
                type="button"
                onClick={handleCancelDeletion}
                disabled={isLoading}
                className="mt-4 px-4 py-2 rounded-lg bg-gray-800 hover:bg-gray-700 text-white text-xs font-semibold transition flex items-center gap-1.5 cursor-pointer"
              >
                {isLoading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <RotateCcw className="w-3.5 h-3.5" />}
                Cancel Deletion Request
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div className="p-4 rounded-xl bg-gray-950/80 border border-gray-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h3 className="text-sm font-semibold text-gray-200">Request Permanent Deletion</h3>
            <p className="text-xs text-gray-400 mt-0.5">
              Permanently purges trips, trusted contacts, check-in history, and anonymizes community reports.
            </p>
          </div>
          <button
            type="button"
            onClick={handleRequestDeletion}
            disabled={isLoading}
            className="px-4 py-2.5 rounded-xl bg-red-950/50 hover:bg-red-900/60 border border-red-800/50 text-red-300 hover:text-white text-xs font-semibold transition flex items-center justify-center gap-1.5 cursor-pointer shrink-0"
          >
            {isLoading && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
            Request Deletion
          </button>
        </div>
      )}
    </div>
  );
}
