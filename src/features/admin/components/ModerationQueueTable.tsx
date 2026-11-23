"use client";

import { useState } from "react";
import {
  CheckCircle,
  XCircle,
  AlertOctagon,
  ShieldAlert,
  Clock,
  MapPin,
  RefreshCw,
  Eye,
  X,
} from "lucide-react";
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
        ? "Quarantined due to community flags and pending investigation."
        : "Report rejected as inconsistent or non-factual."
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
      setSuccessMsg(`Report successfully marked as ${actionType}ed and logged to audit trail.`);
      onActionComplete();
      setTimeout(() => {
        setSelectedItem(null);
        setActionType(null);
        setSuccessMsg(null);
      }, 1500);
    } else {
      setErrorMsg(res.error.message);
    }
  };

  return (
    <div className="rounded-2xl border border-gray-800 bg-gray-900/60 p-5 shadow-xl">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
        <div>
          <h3 className="font-bold text-white text-base flex items-center gap-2">
            <ShieldAlert className="w-4 h-4 text-rose-400" />
            <span>Community Report Moderation Queue</span>
          </h3>
          <p className="text-xs text-gray-400 mt-0.5">
            Audit, verify, quarantine, or reject crowd-sourced safety observations
          </p>
        </div>

        {/* Filter chips */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
          {(["all", "pending", "flagged", "quarantined"] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setFilter(tab)}
              className={`px-3 py-1 rounded-lg text-xs font-semibold capitalize transition cursor-pointer shrink-0 ${
                filter === tab
                  ? "bg-rose-900/80 text-rose-200 border border-rose-700"
                  : "bg-gray-800 text-gray-400 hover:text-gray-200"
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {filteredItems.length === 0 ? (
        <div className="py-12 text-center text-xs text-gray-500">
          No reports currently match the {filter} filter. Moderation queue is clear!
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-gray-800 text-gray-400 font-semibold">
                <th className="pb-3 px-3">Report & Observation</th>
                <th className="pb-3 px-3">Category</th>
                <th className="pb-3 px-3">Severity</th>
                <th className="pb-3 px-3">Status</th>
                <th className="pb-3 px-3">Flags</th>
                <th className="pb-3 px-3 text-right">Moderator Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-850">
              {filteredItems.map((item) => (
                <tr key={item.id} className="hover:bg-gray-800/40 transition">
                  <td className="py-3 px-3 max-w-xs">
                    <div className="font-bold text-white truncate">{item.title}</div>
                    <div className="text-[11px] text-gray-400 truncate mt-0.5">
                      {item.description}
                    </div>
                    <div className="text-[10px] text-gray-400 mt-1 flex items-center gap-2">
                      <span className="flex items-center gap-0.5">
                        <MapPin className="w-3 h-3" />
                        {item.latitude.toFixed(3)}, {item.longitude.toFixed(3)}
                      </span>
                    </div>
                  </td>

                  <td className="py-3 px-3">
                    <span className="inline-block px-2 py-0.5 rounded text-[11px] font-semibold bg-gray-800 text-gray-300">
                      {item.category.replace("_", " ")}
                    </span>
                  </td>

                  <td className="py-3 px-3">
                    <span
                      className={`inline-block px-2 py-0.5 rounded text-[10px] font-bold ${
                        item.severity >= 4
                          ? "bg-red-950 text-red-300 border border-red-800"
                          : item.severity === 3
                          ? "bg-amber-950 text-amber-300 border border-amber-800"
                          : "bg-emerald-950 text-emerald-300 border border-emerald-800"
                      }`}
                    >
                      Lvl {item.severity}
                    </span>
                  </td>

                  <td className="py-3 px-3">
                    <span
                      className={`inline-block px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${
                        item.status === "approved"
                          ? "text-emerald-400 bg-emerald-950/60 border border-emerald-800/60"
                          : item.status === "quarantined"
                          ? "text-red-400 bg-red-950/60 border border-red-800/60"
                          : item.status === "pending"
                          ? "text-amber-400 bg-amber-950/60 border border-amber-800/60"
                          : "text-gray-400 bg-gray-800"
                      }`}
                    >
                      {item.status}
                    </span>
                  </td>

                  <td className="py-3 px-3">
                    {item.flagsCount > 0 ? (
                      <span className="font-bold text-red-400 flex items-center gap-1">
                        <AlertOctagon className="w-3 h-3" />
                        <span>{item.flagsCount} flags</span>
                      </span>
                    ) : (
                      <span className="text-gray-400">0</span>
                    )}
                  </td>

                  <td className="py-3 px-3 text-right">
                    <div className="flex items-center justify-end gap-1.5">
                      <button
                        onClick={() => handleOpenAction(item, "approve")}
                        className="px-2.5 py-1 rounded-lg bg-emerald-950 hover:bg-emerald-900 text-emerald-300 border border-emerald-800 text-[11px] font-semibold transition cursor-pointer"
                        title="Approve & Verify Report"
                      >
                        Approve
                      </button>
                      <button
                        onClick={() => handleOpenAction(item, "quarantine")}
                        className="px-2.5 py-1 rounded-lg bg-amber-950 hover:bg-amber-900 text-amber-300 border border-amber-800 text-[11px] font-semibold transition cursor-pointer"
                        title="Quarantine Report"
                      >
                        Quarantine
                      </button>
                      <button
                        onClick={() => handleOpenAction(item, "reject")}
                        className="px-2.5 py-1 rounded-lg bg-red-950 hover:bg-red-900 text-red-300 border border-red-800 text-[11px] font-semibold transition cursor-pointer"
                        title="Reject Report"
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

      {/* Moderation Decision Modal */}
      {selectedItem && actionType && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl border border-gray-800 bg-[#111827] p-6 shadow-2xl relative">
            <button
              onClick={() => {
                setSelectedItem(null);
                setActionType(null);
              }}
              type="button"
              className="absolute top-4 right-4 p-1.5 rounded-lg text-gray-400 hover:text-white hover:bg-gray-800 transition cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            <h3 className="font-bold text-white text-base mb-1 capitalize">
              {actionType} Safety Report
            </h3>
            <p className="text-xs text-gray-400 mb-3 truncate">
              {selectedItem.title}
            </p>

            {successMsg ? (
              <div className="p-4 rounded-xl bg-emerald-950/60 border border-emerald-800 text-xs font-semibold text-emerald-300 text-center">
                {successMsg}
              </div>
            ) : (
              <form onSubmit={handleSubmitAction} className="space-y-4">
                {errorMsg && (
                  <div className="p-3 rounded-xl bg-red-950/60 border border-red-800 text-xs text-red-200">
                    {errorMsg}
                  </div>
                )}

                <div>
                  <label className="block text-xs font-semibold text-gray-300 mb-1">
                    Moderation Justification & DPDP Audit Note
                  </label>
                  <textarea
                    value={reasonNotes}
                    onChange={(e) => setReasonNotes(e.target.value)}
                    required
                    rows={3}
                    maxLength={500}
                    placeholder="Provide justification for compliance audit trail..."
                    className="w-full bg-gray-950 border border-gray-800 rounded-xl p-3 text-xs text-gray-200 focus:outline-none focus:border-rose-500 resize-none"
                  />
                  <p className="text-[10px] text-gray-400 mt-1">
                    This reason is recorded immutably in the DPDP Act compliance audit ledger.
                  </p>
                </div>

                <div className="flex items-center justify-end gap-2 pt-2 border-t border-gray-800">
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedItem(null);
                      setActionType(null);
                    }}
                    className="px-4 py-2 rounded-xl text-xs font-medium text-gray-400 hover:text-white transition cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold text-white shadow-md transition cursor-pointer disabled:opacity-50 capitalize ${
                      actionType === "approve"
                        ? "bg-emerald-600 hover:bg-emerald-500"
                        : actionType === "quarantine"
                        ? "bg-amber-600 hover:bg-amber-500"
                        : "bg-red-600 hover:bg-red-500"
                    }`}
                  >
                    {isSubmitting ? (
                      <>
                        <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                        <span>Processing...</span>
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
