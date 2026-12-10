"use client";

import { useState } from "react";
import { AlertOctagon, ShieldAlert, MapPin, RefreshCw, X } from "lucide-react";
import { performModerationActionAction } from "../actions";
import type { ModerationQueueItem, ModerationActionType } from "../types";

interface ModerationQueueTableProps {
  items: ModerationQueueItem[];
  onActionComplete: () => void;
}

export function ModerationQueueTable({
  items,
  onActionComplete,
}: ModerationQueueTableProps) {
  const [filter, setFilter] = useState<"all" | "pending" | "flagged" | "quarantined">("all");
  const [selectedItem, setSelectedItem] = useState<ModerationQueueItem | null>(null);
  const [actionType, setActionType] = useState<ModerationActionType | null>(null);
  const [reasonNotes, setReasonNotes] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const filteredItems = items.filter((item) => {
    if (filter === "all") return true;
    if (filter === "pending") return item.status === "pending";
    if (filter === "flagged") return item.flagsCount > 0 || item.status === "quarantined";
    if (filter === "quarantined") return item.status === "quarantined";
    return true;
  });

  const handleOpenAction = (item: ModerationQueueItem, type: ModerationActionType) => {
    setSelectedItem(item);
    setActionType(type);
    setReasonNotes(
      type === "approve"
        ? "Verified report details and confirmed accuracy for community safety intelligence."
        : type === "quarantine"
        ? "Quarantined due to community flags pending review."
        : "Report rejected as inconsistent or inaccurate."
    );
    setErrorMsg(null);
    setSuccessMsg(null);
  };

  const handleSubmitAction = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedItem || !actionType) return;

    setIsSubmitting(true);
    setErrorMsg(null);

    const res = await performModerationActionAction({
      reportId: selectedItem.reportId,
      action: actionType,
      reasonNotes: reasonNotes.trim(),
    });

    setIsSubmitting(false);

    if (res.success) {
      setSuccessMsg(`Marked as ${actionType} and logged to audit trail.`);
      onActionComplete();
      setTimeout(() => {
        setSelectedItem(null);
        setActionType(null);
        setSuccessMsg(null);
      }, 1400);
    } else {
      setErrorMsg(res.error.message);
    }
  };

  return (
    <div className="rounded-[16px] border border-[rgba(31,27,22,0.09)] border-t-[3px] border-t-[#5E1D3F] bg-[#FFFFFF] p-5 shadow-[0_2px_8px_rgba(31,27,22,0.04)]">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
        <div>
          <h3 className="font-semibold text-[#1F1B16] text-[16px] flex items-center gap-2">
            <span className="w-7 h-7 rounded-[7px] bg-[#F8EAF1] text-[#7C2D56] flex items-center justify-center shrink-0">
              <ShieldAlert className="w-4 h-4" strokeWidth={1.6} />
            </span>
            <span>Community moderation queue</span>
          </h3>
          <p className="text-[13px] text-[#5E554A] mt-0.5">
            Verify, quarantine, or reject crowd-sourced corridor reports
          </p>
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
          {(["all", "pending", "flagged", "quarantined"] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setFilter(tab)}
              className={`h-9 px-3.5 rounded-[8px] text-[12.5px] font-medium capitalize transition-[background-color,color] duration-150 cursor-pointer shrink-0 ${
                filter === tab
                  ? "bg-[#5E1D3F] text-[#FFFFFF]"
                  : "bg-[#FAF7F2] border border-[rgba(31,27,22,0.1)] text-[#5E554A] hover:text-[#1F1B16]"
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {filteredItems.length === 0 ? (
        <div className="py-12 text-center text-[13px] text-[#6E655A]">
          No reports matching {filter}. Queue is clear.
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-[13px] border-collapse">
            <thead>
              <tr className="border-b border-[rgba(31,27,22,0.1)] text-[#5E554A] font-semibold text-[12px] bg-[#FAF7F2]">
                <th className="py-2.5 px-3 font-semibold">Observation</th>
                <th className="py-2.5 px-3 font-semibold">Category</th>
                <th className="py-2.5 px-3 font-semibold">Severity</th>
                <th className="py-2.5 px-3 font-semibold">Status</th>
                <th className="py-2.5 px-3 font-semibold">Flags</th>
                <th className="py-2.5 px-3 text-right font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[rgba(31,27,22,0.08)]">
              {filteredItems.map((item) => (
                <tr key={item.id} className="hover:bg-[#FAF7F2] transition-[background-color] duration-150">
                  <td className="py-3 px-3 max-w-xs">
                    <div className="font-semibold text-[#1F1B16] truncate">{item.title}</div>
                    <div className="text-[12px] text-[#5E554A] truncate mt-0.5">
                      {item.description}
                    </div>
                    <div className="font-mono text-[11px] text-[#0E4D52] mt-1 flex items-center gap-1 tabular-nums">
                      <MapPin className="w-3 h-3" strokeWidth={1.5} />
                      <span>
                        {item.latitude.toFixed(3)}, {item.longitude.toFixed(3)}
                      </span>
                    </div>
                  </td>

                  <td className="py-3 px-3">
                    <span className="inline-block px-2 py-0.5 rounded-[5px] text-[12px] font-medium bg-[#EAEFFA] text-[#1E3A6E] capitalize">
                      {item.category.replace("_", " ")}
                    </span>
                  </td>

                  <td className="py-3 px-3">
                    <span
                      className={`inline-block px-2 py-0.5 rounded-full font-mono text-[11.5px] font-semibold tabular-nums ${
                        item.severity >= 4
                          ? "bg-[#FDECEC] text-[#9B271F]"
                          : item.severity === 3
                          ? "bg-[#FEF3DC] text-[#92400E]"
                          : "bg-[#E7F7EE] text-[#115E31]"
                      }`}
                    >
                      Lvl {item.severity}
                    </span>
                  </td>

                  <td className="py-3 px-3">
                    <span
                      className={`inline-block px-2 py-0.5 rounded-full text-[12px] font-semibold capitalize ${
                        item.status === "approved"
                          ? "text-[#115E31] bg-[#E7F7EE]"
                          : item.status === "quarantined"
                          ? "text-[#9B271F] bg-[#FDECEC]"
                          : item.status === "pending"
                          ? "text-[#92400E] bg-[#FEF3DC]"
                          : "text-[#5E554A] bg-[#FAF7F2]"
                      }`}
                    >
                      {item.status}
                    </span>
                  </td>

                  <td className="py-3 px-3 font-mono tabular-nums text-[12px]">
                    {item.flagsCount > 0 ? (
                      <span className="font-semibold text-[#B8332A] flex items-center gap-1">
                        <AlertOctagon className="w-3.5 h-3.5" strokeWidth={1.6} />
                        <span>{item.flagsCount}</span>
                      </span>
                    ) : (
                      <span className="text-[#6E655A]">0</span>
                    )}
                  </td>

                  <td className="py-3 px-3 text-right">
                    <div className="flex items-center justify-end gap-1.5">
                      <button
                        type="button"
                        onClick={() => handleOpenAction(item, "approve")}
                        className="h-7 px-2.5 rounded-[6px] bg-[#E7F7EE] hover:bg-[#D2F0DF] text-[#115E31] text-[12px] font-semibold cursor-pointer"
                      >
                        Approve
                      </button>
                      <button
                        type="button"
                        onClick={() => handleOpenAction(item, "quarantine")}
                        className="h-7 px-2.5 rounded-[6px] bg-[#FEF3DC] hover:bg-[#FCE6BD] text-[#92400E] text-[12px] font-semibold cursor-pointer"
                      >
                        Quarantine
                      </button>
                      <button
                        type="button"
                        onClick={() => handleOpenAction(item, "reject")}
                        className="h-7 px-2.5 rounded-[6px] bg-[#FDECEC] hover:bg-[#FAD6D6] text-[#9B271F] text-[12px] font-semibold cursor-pointer"
                      >
                        Reject
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {selectedItem && actionType && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#1F1B16]/45 backdrop-blur-sm">
          <div className="w-full max-w-md max-h-[calc(100dvh-2rem)] overflow-y-auto rounded-[16px] border border-[rgba(31,27,22,0.12)] border-t-[3px] border-t-[#5E1D3F] bg-[#FFFFFF] p-6 shadow-[0_12px_32px_rgba(31,27,22,0.14)] relative text-[#1F1B16]">
            <button
              onClick={() => {
                setSelectedItem(null);
                setActionType(null);
              }}
              type="button"
              aria-label="Close moderation dialog"
              className="absolute top-4 right-4 p-1.5 rounded-[6px] text-[#6E655A] hover:text-[#1F1B16] hover:bg-[#F5EFE6] cursor-pointer"
            >
              <X className="w-4 h-4" strokeWidth={1.5} />
            </button>

            <h3 className="font-semibold text-[#1F1B16] text-[16px] mb-1 capitalize">
              {actionType} observation
            </h3>
            <p className="text-[12.5px] text-[#5E554A] mb-4 truncate">{selectedItem.title}</p>

            {successMsg ? (
              <div className="p-4 rounded-[10px] bg-[#E7F7EE] border border-[#15803D]/25 text-[13px] font-semibold text-[#115E31] text-center">
                {successMsg}
              </div>
            ) : (
              <form onSubmit={handleSubmitAction} className="space-y-4">
                {errorMsg && (
                  <div className="p-3 rounded-[8px] bg-[#FDECEC] border border-[#D9382E]/30 text-[13px] text-[#9B271F]">
                    {errorMsg}
                  </div>
                )}

                <div>
                  <label className="block text-[13px] font-semibold text-[#1F1B16] mb-1.5">
                    Audit note
                  </label>
                  <textarea
                    value={reasonNotes}
                    onChange={(e) => setReasonNotes(e.target.value)}
                    required
                    rows={3}
                    maxLength={500}
                    placeholder="Reason for compliance ledger"
                    className="w-full bg-[#FAF7F2] border border-[rgba(31,27,22,0.14)] rounded-[8px] p-3 text-[13px] text-[#1F1B16] focus:outline-none focus:bg-[#FFFFFF] focus:border-[#5E1D3F] resize-none"
                  />
                </div>

                <div className="flex items-center justify-end gap-2 pt-3 border-t border-[rgba(31,27,22,0.08)]">
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedItem(null);
                      setActionType(null);
                    }}
                    className="h-9 px-3.5 rounded-[8px] text-[13px] font-medium text-[#5E554A] hover:text-[#1F1B16] cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className={`h-9 px-4 rounded-[8px] text-[13px] font-medium text-[#FFFFFF] flex items-center gap-1.5 cursor-pointer disabled:opacity-50 capitalize ${
                      actionType === "approve"
                        ? "bg-[#15803D] hover:bg-[#115E31]"
                        : actionType === "quarantine"
                        ? "bg-[#D97706] hover:bg-[#B45309]"
                        : "bg-[#B8332A] hover:bg-[#9B271F]"
                    }`}
                  >
                    {isSubmitting ? (
                      <>
                        <RefreshCw className="w-3.5 h-3.5 animate-spin" strokeWidth={1.5} />
                        <span>Saving</span>
                      </>
                    ) : (
                      <span>Confirm {actionType}</span>
                    )}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
