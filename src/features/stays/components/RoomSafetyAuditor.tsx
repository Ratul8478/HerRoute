"use client";

import React, { useState, useEffect } from "react";
import { ROOM_AUDIT_ITEMS } from "../data";
import { AlertTriangle, RefreshCw, DoorClosed, Check } from "lucide-react";

export function RoomSafetyAuditor() {
  const [checkedIds, setCheckedIds] = useState<string[]>([]);

  useEffect(() => {
    if (typeof window !== "undefined") {
      try {
        const saved = localStorage.getItem("herroute_room_audit");
        if (saved) {
          setCheckedIds(JSON.parse(saved));
        }
      } catch {
        // Safe fallback
      }
    }
  }, []);

  const toggleItem = (id: string) => {
    setCheckedIds((prev) => {
      const next = prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id];
      try {
        localStorage.setItem("herroute_room_audit", JSON.stringify(next));
      } catch {
        // Safe fallback
      }
      return next;
    });
  };

  const resetAudit = () => {
    setCheckedIds([]);
    try {
      localStorage.removeItem("herroute_room_audit");
    } catch {
      // Safe fallback
    }
  };

  const currentScore = ROOM_AUDIT_ITEMS.reduce((sum, item) => {
    return checkedIds.includes(item.id) ? sum + item.weight : sum;
  }, 0);

  const missingMandatory = ROOM_AUDIT_ITEMS.filter(
    (item) => item.isMandatory && !checkedIds.includes(item.id)
  );

  let ratingBadge = {
    label: "High security risk",
    color: "bg-[#DC2626]/[0.08] text-[#991B1B] border-[#DC2626]/25",
    barColor: "bg-[#DC2626]",
  };

  if (currentScore >= 90) {
    ratingBadge = {
      label: "Strong room security",
      color: "bg-[#15803D]/[0.08] text-[#15803D] border-[#15803D]/25",
      barColor: "bg-[#15803D]",
    };
  } else if (currentScore >= 70) {
    ratingBadge = {
      label: "Moderate · Reinforce gaps",
      color: "bg-[#B45309]/[0.08] text-[#92400E] border-[#B45309]/25",
      barColor: "bg-[#B45309]",
    };
  }

  return (
    <div className="bg-[#FFFFFF] border border-[rgba(31,27,22,0.1)] border-t-[3px] border-t-[#15803D] rounded-[14px] p-6 space-y-5 shadow-[0_2px_6px_rgba(14,77,82,0.05)]">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[rgba(31,27,22,0.08)]">
        <div className="flex items-start gap-2.5">
          <span className="w-8 h-8 rounded-[8px] bg-[#E7F7EE] border border-[#15803D]/25 text-[#15803D] flex items-center justify-center shrink-0 mt-0.5">
            <DoorClosed className="w-4 h-4" strokeWidth={1.6} />
          </span>
          <div>
            <h3 className="text-base font-medium text-[#1F1B16]">
              10-point room security inspection
            </h3>
            <p className="text-xs text-[#6E655A] mt-0.5">
              Run this sweep immediately upon check-in before unpacking luggage.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3 self-start sm:self-auto">
          <div className="text-right">
            <div className="font-mono tabular-nums text-2xl font-semibold text-[#1F1B16] leading-none">
              {currentScore}
              <span className="text-xs text-[#6E655A] font-normal">/100</span>
            </div>
            <span
              className={`inline-block mt-1.5 text-[11px] font-medium px-2.5 py-0.5 rounded-[5px] border ${ratingBadge.color}`}
            >
              {ratingBadge.label}
            </span>
          </div>

          <button
            type="button"
            onClick={resetAudit}
            className="p-2 bg-[#E7F7EE] hover:bg-[#D5F0E1] text-[#15803D] border border-[#15803D]/20 rounded-[8px] transition-colors cursor-pointer"
            title="Reset room audit"
            aria-label="Reset room audit"
          >
            <RefreshCw className="w-4 h-4" strokeWidth={1.6} />
          </button>
        </div>
      </div>

      <div className="w-full h-2 rounded-full bg-[#EFE9DF] overflow-hidden">
        <div
          className={`h-full transition-all duration-300 ${ratingBadge.barColor}`}
          style={{ width: `${currentScore}%` }}
        />
      </div>

      {missingMandatory.length > 0 && checkedIds.length > 0 && (
        <div className="bg-[#FDECEC] border border-[#B8332A]/25 rounded-[10px] p-3.5 flex items-start gap-2.5 text-xs text-[#5E554A]">
          <AlertTriangle className="w-4 h-4 text-[#B8332A] shrink-0 mt-0.5" strokeWidth={1.6} />
          <div>
            <strong className="text-[#99261E] font-medium block mb-0.5">
              {missingMandatory.length} mandatory safeguards unverified
            </strong>
            <span>
              Pending: {missingMandatory.map((m) => m.title).join(", ")}. Ask reception for maintenance or a room reassignment if locks fail to engage.
            </span>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
        {ROOM_AUDIT_ITEMS.map((item) => {
          const isChecked = checkedIds.includes(item.id);
          return (
            <button
              key={item.id}
              type="button"
              aria-pressed={isChecked}
              onClick={() => toggleItem(item.id)}
              className={`p-3.5 rounded-[10px] border text-left transition-colors cursor-pointer flex items-start gap-3 ${
                isChecked
                  ? "bg-[#E7F7EE] border-[#15803D]/35"
                  : "bg-[#FAF7F2] border-[rgba(31,27,22,0.1)] hover:border-[#15803D]/35"
              }`}
            >
              <span
                className={`mt-0.5 w-4 h-4 rounded-[4px] border flex items-center justify-center shrink-0 transition-colors ${
                  isChecked
                    ? "bg-[#15803D] border-[#15803D] text-[#FDFBF7]"
                    : "bg-[#FDFBF7] border-[rgba(31,27,22,0.22)]"
                }`}
              >
                {isChecked && <Check className="w-3 h-3" strokeWidth={2} />}
              </span>

              <div className="text-xs space-y-1 min-w-0">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="font-medium text-[#1F1B16]">{item.title}</span>
                  {item.isMandatory && (
                    <span className="text-[10px] font-medium text-[#99261E] bg-[#B8332A]/[0.08] px-1.5 py-0.5 rounded-[4px]">
                      Mandatory
                    </span>
                  )}
                </div>

                <p className="text-[11px] text-[#5E554A] leading-snug">
                  <strong className="font-medium text-[#1F1B16]">Action: </strong>
                  {item.action}
                </p>

                {!isChecked && (
                  <p className="text-[11px] text-[#99261E] inline-flex items-start gap-1">
                    <AlertTriangle className="w-3 h-3 shrink-0 mt-0.5" strokeWidth={1.5} />
                    <span>Risk: {item.failureRisk}</span>
                  </p>
                )}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
