"use client";

import { useState } from "react";
import { Flag, X, AlertTriangle, CheckCircle, RefreshCw } from "lucide-react";
import { flagSafetyReportAction } from "../actions";
import type { FlagReason } from "../types";

interface FlagReportDialogProps {
  reportId: string;
  reportTitle: string;
  isOpen: boolean;
  onClose: () => void;
  onFlagSubmitted?: () => void;
}

export function FlagReportDialog({
  reportId,
  reportTitle,
  isOpen,
  onClose,
  onFlagSubmitted,
}: FlagReportDialogProps) {
  const [reason, setReason] = useState<FlagReason>("misinformation");
  const [notes, setNotes] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setErrorMsg(null);

    const res = await flagSafetyReportAction({
      reportId,
      reason,
      notes: notes.trim() || undefined,
    });

    setIsSubmitting(false);

    if (res.success) {
      setSuccessMsg(res.data.message);
      if (onFlagSubmitted) onFlagSubmitted();
      setTimeout(() => {
        setSuccessMsg(null);
        onClose();
      }, 2000);
    } else {
      setErrorMsg(res.error.message);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
      <div className="w-full max-w-md rounded-2xl border border-gray-800 bg-[#111827] p-6 shadow-2xl relative">
        <button
          onClick={onClose}
          type="button"
          className="absolute top-4 right-4 p-1.5 rounded-lg text-gray-400 hover:text-white hover:bg-gray-800 transition cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="flex items-center gap-2 mb-3">
          <span className="w-8 h-8 rounded-lg bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400">
            <Flag className="w-4 h-4" />
          </span>
          <div>
            <h3 className="font-bold text-white text-base">Flag Safety Report</h3>
            <p className="text-xs text-gray-400 truncate max-w-xs">{reportTitle}</p>
          </div>
        </div>

        {successMsg ? (
          <div className="p-4 rounded-xl bg-emerald-950/50 border border-emerald-800/80 text-center my-4">
            <CheckCircle className="w-8 h-8 text-emerald-400 mx-auto mb-2" />
            <p className="text-xs font-semibold text-emerald-200">{successMsg}</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            {errorMsg && (
              <div className="p-3 rounded-xl bg-red-950/60 border border-red-800 text-xs text-red-200">
                {errorMsg}
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-gray-300 mb-1">
                Reason for Flagging
              </label>
              <select
                value={reason}
                onChange={(e) => setReason(e.target.value as FlagReason)}
                className="w-full bg-gray-950 border border-gray-800 rounded-xl px-3 py-2 text-xs text-gray-200 focus:outline-none focus:border-rose-500 cursor-pointer"
              >
                <option value="misinformation">Inaccurate / Misleading Information</option>
                <option value="abusive_language">Abusive or Inappropriate Content</option>
                <option value="spam">Spam / Commercial Advertising</option>
                <option value="privacy_violation">Privacy Violation (Names/Numbers shared)</option>
                <option value="outdated">Outdated / No Longer Relevant</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-300 mb-1">
                Additional Details (Optional)
              </label>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Help our moderation team understand the issue..."
                rows={3}
                maxLength={300}
                className="w-full bg-gray-950 border border-gray-800 rounded-xl p-3 text-xs text-gray-200 placeholder-gray-500 focus:outline-none focus:border-rose-500 resize-none"
              />
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-gray-800">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-xl text-xs font-medium text-gray-400 hover:text-white transition cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-500 text-white text-xs font-semibold shadow-md transition cursor-pointer disabled:opacity-50"
              >
                {isSubmitting ? (
                  <>
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                    <span>Submitting Flag...</span>
                  </>
                ) : (
                  <>
                    <Flag className="w-3.5 h-3.5" />
                    <span>Submit Flag</span>
                  </>
                )}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
