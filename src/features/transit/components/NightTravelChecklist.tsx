"use client";

import React, { useState, useEffect } from "react";
import { CheckSquare, Square, ShieldCheck, AlertCircle, RefreshCw } from "lucide-react";

interface ChecklistItem {
  id: string;
  label: string;
  category: "vehicle" | "digital" | "behavior";
  tip: string;
}

const DEFAULT_CHECKLIST: ChecklistItem[] = [
  {
    id: "child-lock",
    label: "Check Rear Door Child-Lock",
    category: "vehicle",
    tip: "Verify door latch opens freely from inside before the driver pulls away.",
  },
  {
    id: "plate-match",
    label: "Match License Plate with App Booking",
    category: "vehicle",
    tip: "Never board if driver claims 'my other car broke down'. Number plate must match exactly.",
  },
  {
    id: "live-share",
    label: "Share Live Trip Link with Family",
    category: "digital",
    tip: "Generate a secure share token from /trips or send a WhatsApp live location pin to your trusted contact.",
  },
  {
    id: "battery-status",
    label: "Ensure Phone Battery > 30% or Plug in Powerbank",
    category: "digital",
    tip: "A dead battery leaves you blind in an emergency. Switch to Battery Saver mode if below 30%.",
  },
  {
    id: "avoid-isolated-berth",
    label: "Verify Berth / Seat Position",
    category: "behavior",
    tip: "On trains or sleeper buses, stay near the coach conductor/TTE and avoid solitary unlit corners.",
  },
  {
    id: "speed-dial-ready",
    label: "112 / 1090 Emergency Speed Dial Ready",
    category: "digital",
    tip: "Keep HerRoute in your active tabs or save 112 on emergency lock screen bypass.",
  },
];

export function NightTravelChecklist() {
  const [checkedIds, setCheckedIds] = useState<string[]>([]);

  // Load saved checklist from localStorage
  useEffect(() => {
    if (typeof window !== "undefined") {
      try {
        const saved = localStorage.getItem("herroute_night_checklist");
        if (saved) {
          setCheckedIds(JSON.parse(saved));
        }
      } catch {
        // Safe localStorage fallback
      }
    }
  }, []);

  const toggleItem = (id: string) => {
    setCheckedIds((prev) => {
      const next = prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id];
      try {
        localStorage.setItem("herroute_night_checklist", JSON.stringify(next));
      } catch {
        // Safe fallback
      }
      return next;
    });
  };

  const resetChecklist = () => {
    setCheckedIds([]);
    try {
      localStorage.removeItem("herroute_night_checklist");
    } catch {
      // Safe fallback
    }
  };

  const progress = Math.round((checkedIds.length / DEFAULT_CHECKLIST.length) * 100);

  return (
    <div className="bg-[#111827] border border-gray-800 rounded-2xl p-5 shadow-xl space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-gray-800">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-1.5 rounded-lg bg-rose-950 text-rose-400 border border-rose-800">
              <ShieldCheck className="w-4 h-4" />
            </span>
            <h3 className="text-sm font-bold text-white uppercase tracking-wider">
              Solo Traveler Night Transit Pre-Boarding Checklist
            </h3>
          </div>
          <p className="text-xs text-gray-400 mt-0.5">
            Vital verification steps to complete before boarding late-night cabs, trains, or interstate buses
          </p>
        </div>

        <button
          onClick={resetChecklist}
          className="flex items-center gap-1.5 text-xs text-gray-400 hover:text-white px-2.5 py-1 bg-gray-800 rounded-lg transition cursor-pointer self-start sm:self-auto"
        >
          <RefreshCw className="w-3 h-3" />
          <span>Reset</span>
        </button>
      </div>

      {/* Progress Bar */}
      <div>
        <div className="flex items-center justify-between text-xs font-semibold mb-1.5">
          <span className="text-gray-300">
            {checkedIds.length} of {DEFAULT_CHECKLIST.length} Safeguards Confirmed
          </span>
          <span className={progress === 100 ? "text-emerald-400 font-bold" : "text-rose-400 font-bold"}>
            {progress}% Ready
          </span>
        </div>
        <div className="w-full h-2 rounded-full bg-gray-800 overflow-hidden">
          <div
            className={`h-full transition-all duration-300 ${
              progress === 100 ? "bg-emerald-500" : "bg-rose-600"
            }`}
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      {/* Checklist items */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 pt-1">
        {DEFAULT_CHECKLIST.map((item) => {
          const isChecked = checkedIds.includes(item.id);
          return (
            <div
              key={item.id}
              onClick={() => toggleItem(item.id)}
              className={`p-3 rounded-xl border transition-all cursor-pointer flex items-start gap-3 select-none ${
                isChecked
                  ? "bg-emerald-950/20 border-emerald-800/80 text-gray-200"
                  : "bg-gray-900/50 border-gray-800 text-gray-400 hover:border-gray-700 hover:text-gray-200"
              }`}
            >
              <div className="mt-0.5 shrink-0">
                {isChecked ? (
                  <CheckSquare className="w-4 h-4 text-emerald-400" />
                ) : (
                  <Square className="w-4 h-4 text-gray-600" />
                )}
              </div>
              <div className="text-xs">
                <div className={`font-bold ${isChecked ? "text-white" : "text-gray-300"}`}>
                  {item.label}
                </div>
                <div className="text-[11px] text-gray-400 mt-0.5 leading-snug">
                  {item.tip}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
