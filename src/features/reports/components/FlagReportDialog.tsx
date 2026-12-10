"use client";

import { useState } from "react";
import { Flag, X, CheckCircle, RefreshCw } from "lucide-react";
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
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#1F1B16]/45 backdrop-blur-sm">
      <div className="w-full max-w-md max-h-[calc(100dvh-2rem)] overflow-y-auto rounded-[16px] border border-[rgba(31,27,22,0.12)] border-t-[3px] border-t-[#D97706] bg-[#FFFFFF] p-6 shadow-[0_12px_32px_rgba(31,27,22,0.14)] relative text-[#1F1B16]">
        <button
          onClick={onClose}
          type="button"
          aria-label="Close flag dialog"
          className="absolute top-4 right-4 p-1.5 rounded-[6px] text-[#6E655A] hover:text-[#1F1B16] hover:bg-[#F5EFE6] transition-[background-color,color] duration-150 cursor-pointer"
        >
          <X className="w-4 h-4" strokeWidth={1.5} />
        </button>

        <div className="flex items-center gap-2.5 mb-4">
          <span className="w-8 h-8 rounded-[8px] bg-[#FEF3DC] border border-[#D97706]/25 flex items-center justify-center text-[#B45309]">
            <Flag className="w-4 h-4" strokeWidth={1.6} />
          </span>
          <div className="min-w-0 pr-6">
            <h3 className="font-semibold text-[#1F1B16] text-[15.5px]">Flag safety report</h3>
            <p className="text-[12.5px] text-[#5E554A] truncate">{reportTitle}</p>
          </div>
        </div>

        {successMsg ? (
          <div className="p-4 rounded-[10px] bg-[#E7F7EE] border border-[#15803D]/25 text-center my-4">
            <CheckCircle className="w-7 h-7 text-[#15803D] mx-auto mb-2" strokeWidth={1.6} />
            <p className="text-[13px] font-semibold text-[#115E31]">{successMsg}</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            {errorMsg && (
              <div className="p-3 rounded-[8px] bg-[#FDECEC] border border-[#D9382E]/30 text-[13px] text-[#9B271F]">
                {errorMsg}
              </div>
            )}

            <div>
              <label className="block text-[13px] font-semibold text-[#1F1B16] mb-1.5">
                Reason for flagging
              </label>
              <select
                value={reason}
                onChange={(e) => setReason(e.target.value as FlagReason)}
                className="w-full h-9.5 bg-[#FAF7F2] border border-[rgba(31,27,22,0.14)] rounded-[8px] px-3 text-[13px] text-[#1F1B16] focus:outline-none focus:bg-[#FFFFFF] focus:border-[#0E4D52] cursor-pointer"
              >
                <option value="misinformation">Inaccurate or misleading details</option>
                <option value="abusive_language">Abusive or inappropriate content</option>
                <option value="spam">Spam or commercial solicitation</option>
                <option value="privacy_violation">Privacy violation (names or phone shared)</option>
                <option value="outdated">Outdated or no longer relevant</option>
              </select>
            </div>

            <div>
              <label className="block text-[13px] font-semibold text-[#1F1B16] mb-1.5">
                Additional details <span className="text-[#6E655A] font-normal">(optional)</span>
              </label>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Context for our moderation team"
                rows={3}
                maxLength={300}
                className="w-full bg-[#FAF7F2] border border-[rgba(31,27,22,0.14)] rounded-[8px] p-3 text-[13px] text-[#1F1B16] placeholder-[#6E655A] focus:outline-none focus:bg-[#FFFFFF] focus:border-[#0E4D52] resize-none"
              />
            </div>

            <div className="flex items-center justify-end gap-2 pt-3 border-t border-[rgba(31,27,22,0.08)]">
              <button
                type="button"
                onClick={onClose}
                className="h-9 px-3.5 rounded-[8px] text-[13px] font-medium text-[#5E554A] hover:text-[#1F1B16] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="h-9 px-4 rounded-[8px] bg-[#D97706] hover:bg-[#B45309] text-[#FFFFFF] text-[13px] font-medium flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
              >
                {isSubmitting ? (
                  <>
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" strokeWidth={1.5} />
                    <span>Submitting</span>
                  </>
                ) : (
                  <>
                    <Flag className="w-3.5 h-3.5" strokeWidth={1.5} />
                    <span>Submit flag</span>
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
