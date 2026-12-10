"use client";

import React, { useState, useEffect } from "react";
import { ShieldCheck, RefreshCw, Check } from "lucide-react";

interface ChecklistItem {
  id: string;
  label: string;
  category: "vehicle" | "digital" | "behavior";
  tip: string;
}

const DEFAULT_CHECKLIST: ChecklistItem[] = [
  {
    id: "child-lock",
    label: "Check rear door child-lock",
    category: "vehicle",
    tip: "Verify the interior latch opens smoothly from inside before the cab moves.",
  },
  {
    id: "plate-match",
    label: "Match license plate with booking",
    category: "vehicle",
    tip: "Never board if a driver claims their registered car changed; plate numbers must match.",
  },
  {
    id: "live-share",
    label: "Share live itinerary link with family",
    category: "digital",
    tip: "Generate a trip share link under Itineraries or send a live location pin before departure.",
  },
  {
    id: "battery-status",
    label: "Confirm phone charge above 30% or connect power bank",
    category: "digital",
    tip: "Switch to low-power mode early so navigation and check-in alerts remain active overnight.",
  },
  {
    id: "avoid-isolated-berth",
    label: "Verify berth or seat visibility",
    category: "behavior",
    tip: "On night trains or sleeper buses, stay near busy aisles or coach attendant stations.",
  },
  {
    id: "speed-dial-ready",
    label: "Keep 112 / 1090 quick-dial ready",
    category: "digital",
    tip: "Keep HerRoute open or assign emergency numbers to lockscreen emergency contacts.",
  },
];

export function NightTravelChecklist() {
  const [checkedIds, setCheckedIds] = useState<string[]>([]);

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
    <div className="bg-[#FFFFFF] border border-[rgba(31,27,22,0.1)] border-t-[3px] border-t-[#2B4C8C] rounded-[14px] p-6 space-y-4 shadow-[0_2px_6px_rgba(14,77,82,0.05)]">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3.5 border-b border-[rgba(31,27,22,0.08)]">
        <div className="flex items-start gap-2.5">
          <span className="w-8 h-8 rounded-[8px] bg-[#EAEFFA] border border-[#2B4C8C]/25 text-[#2B4C8C] flex items-center justify-center shrink-0 mt-0.5">
            <ShieldCheck className="w-4 h-4" strokeWidth={1.6} />
          </span>
          <div>
            <h3 className="text-base font-medium text-[#1F1B16]">
              Night transit pre-boarding checklist
            </h3>
            <p className="text-xs text-[#6E655A] mt-0.5">
              Run through these six checks before boarding late-night cabs, trains, or intercity buses.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={resetChecklist}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[#1E3A6E] hover:text-[#FFFFFF] px-3 min-h-[36px] bg-[#EAEFFA] hover:bg-[#2B4C8C] border border-[#2B4C8C]/20 rounded-[8px] transition-colors cursor-pointer self-start sm:self-auto"
        >
          <RefreshCw className="w-3.5 h-3.5" strokeWidth={1.6} />
          <span>Reset</span>
        </button>
      </div>

      <div>
        <div className="flex items-center justify-between text-xs mb-1.5">
          <span className="text-[#5E554A] font-mono tabular-nums">
            {checkedIds.length} of {DEFAULT_CHECKLIST.length} checks verified
          </span>
          <span
            className={`font-mono tabular-nums font-semibold ${
              progress === 100 ? "text-[#15803D]" : "text-[#2B4C8C]"
            }`}
          >
            {progress}% ready
          </span>
        </div>
        <div className="w-full h-2 rounded-full bg-[#EAEFFA] overflow-hidden">
          <div
            className={`h-full transition-all duration-300 ${
              progress === 100 ? "bg-[#15803D]" : "bg-[#2B4C8C]"
            }`}
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
        {DEFAULT_CHECKLIST.map((item) => {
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
                  : "bg-[#FAF7F2] border-[rgba(31,27,22,0.1)] hover:border-[#2B4C8C]/35"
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
              <div className="text-xs">
                <div className="font-medium text-[#1F1B16]">{item.label}</div>
                <div className="text-[11px] text-[#5E554A] mt-0.5 leading-snug">{item.tip}</div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
