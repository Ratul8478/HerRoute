"use client";

import React, { useState, useEffect } from "react";
import { ROOM_AUDIT_ITEMS } from "../data";
import {
  ShieldCheck,
  ShieldAlert,
  AlertTriangle,
  CheckSquare,
  Square,
  RefreshCw,
  Lock,
  DoorClosed,
  PhoneCall,
} from "lucide-react";

export function RoomSafetyAuditor() {
  const [checkedIds, setCheckedIds] = useState<string[]>([]);

  // Load from localStorage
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

  // Calculate score based on item weights
  const currentScore = ROOM_AUDIT_ITEMS.reduce((sum, item) => {
    return checkedIds.includes(item.id) ? sum + item.weight : sum;
  }, 0);

  const missingMandatory = ROOM_AUDIT_ITEMS.filter(
    (item) => item.isMandatory && !checkedIds.includes(item.id)
  );

  let ratingBadge = {
    label: "High Security Risk",
    color: "bg-red-950 text-red-300 border-red-800",
    barColor: "bg-red-600",
  };

  if (currentScore >= 90) {
    ratingBadge = {
      label: "Excellent Room Security",
      color: "bg-emerald-950 text-emerald-300 border-emerald-800",
      barColor: "bg-emerald-500",
    };
  } else if (currentScore >= 70) {
    ratingBadge = {
      label: "Moderate Security — Reinforce Flaws",
      color: "bg-amber-950 text-amber-300 border-amber-800",
      barColor: "bg-amber-500",
    };
  }

  return (
    <div className="bg-[#111827] border border-gray-800 rounded-2xl p-5 shadow-xl space-y-4">
      {/* Header with Live Score Gauge */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-gray-800">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-1.5 rounded-lg bg-emerald-950 text-emerald-400 border border-emerald-800">
              <DoorClosed className="w-4 h-4" />
            </span>
            <h3 className="text-sm font-bold text-white uppercase tracking-wider">
              10-Point Room Security Inspection Auditor
            </h3>
          </div>
          <p className="text-xs text-gray-400 mt-0.5">
            Complete this 5-minute security sweep immediately upon entering your hotel, guest house, or hostel room
          </p>
        </div>

        <div className="flex items-center gap-3 self-start sm:self-auto">
          <div className="text-right">
            <div className="text-2xl font-black text-white">{currentScore}<span className="text-xs text-gray-500 font-semibold">/100</span></div>
            <span className={`text-[10px] font-bold px-2 py-0.5 rounded-md border ${ratingBadge.color}`}>
              {ratingBadge.label}
            </span>
          </div>

          <button
            onClick={resetAudit}
            className="p-2 bg-gray-800 hover:bg-gray-700 text-gray-400 hover:text-white rounded-lg transition cursor-pointer"
            title="Reset Room Audit"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Score Progress Bar */}
      <div>
        <div className="w-full h-2 rounded-full bg-gray-800 overflow-hidden">
          <div
            className={`h-full transition-all duration-300 ${ratingBadge.barColor}`}
            style={{ width: `${currentScore}%` }}
          />
        </div>
      </div>

      {/* Critical Mandatory Warning */}
      {missingMandatory.length > 0 && checkedIds.length > 0 && (
        <div className="bg-red-950/60 border border-red-800/80 rounded-xl p-3 flex items-start gap-2.5 text-xs text-red-200">
          <AlertTriangle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
          <div>
            <strong className="text-red-300 font-bold block mb-0.5">
              Warning: {missingMandatory.length} Mandatory Security Safeguards Unverified
            </strong>
            <span>
              Unverified: {missingMandatory.map((m) => m.title).join(" • ")}. Request reception for room maintenance or room change if latches do not engage.
            </span>
          </div>
        </div>
      )}

      {/* 10-Point Checklist Items */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
        {ROOM_AUDIT_ITEMS.map((item) => {
          const isChecked = checkedIds.includes(item.id);
          return (
            <div
              key={item.id}
              onClick={() => toggleItem(item.id)}
              className={`p-3.5 rounded-xl border transition cursor-pointer flex items-start gap-3 select-none ${
                isChecked
                  ? "bg-emerald-950/20 border-emerald-800/80 text-gray-200"
                  : "bg-gray-900/50 border-gray-800 text-gray-400 hover:border-gray-700"
              }`}
            >
              <div className="mt-0.5 shrink-0">
                {isChecked ? (
                  <CheckSquare className="w-4 h-4 text-emerald-400" />
                ) : (
                  <Square className="w-4 h-4 text-gray-600" />
                )}
              </div>

              <div className="text-xs space-y-1">
                <div className="flex items-center gap-1.5">
                  <span className={`font-bold ${isChecked ? "text-white" : "text-gray-200"}`}>
                    {item.title}
                  </span>
                  {item.isMandatory && (
                    <span className="text-[9px] font-black uppercase text-red-400 bg-red-950/80 px-1.5 py-0.2 rounded border border-red-900">
                      MANDATORY
                    </span>
                  )}
                </div>

                <p className="text-[11px] text-gray-400 leading-snug">
                  <strong>Action:</strong> {item.action}
                </p>

                {!isChecked && (
                  <p className="text-[10px] text-rose-300/80 font-medium">
                    ⚠️ <em>Risk: {item.failureRisk}</em>
                  </p>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
