"use client";

import React, { useState } from "react";
import { METRO_SAFETY_DIRECTORY } from "../data";
import { ShieldCheck, PhoneCall, Clock, AlertCircle, Train, CheckCircle2, ArrowRight } from "lucide-react";

export function MetroCoachNavigator() {
  const [selectedCityId, setSelectedCityId] = useState<string>("delhi-dmrc");

  const currentMetro =
    METRO_SAFETY_DIRECTORY.find((m) => m.id === selectedCityId) ||
    METRO_SAFETY_DIRECTORY[0];

  return (
    <div className="bg-[#FFFFFF] border border-[rgba(31,27,22,0.1)] border-t-[3px] border-t-[#2B4C8C] rounded-[14px] p-6 space-y-5 shadow-[0_2px_6px_rgba(14,77,82,0.05)]">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-[rgba(31,27,22,0.08)]">
        <div className="flex items-start gap-2.5">
          <span className="w-8 h-8 rounded-[8px] bg-[#EAEFFA] border border-[#2B4C8C]/25 text-[#2B4C8C] flex items-center justify-center shrink-0 mt-0.5">
            <Train className="w-4 h-4" strokeWidth={1.6} />
          </span>
          <div>
            <h3 className="text-base font-medium text-[#1F1B16]">
              Metro women coach navigator
            </h3>
            <p className="text-xs text-[#6E655A] mt-0.5">
              Reserved carriage positions, CISF security desks, and statutory trespass penalties by metro network.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
          {METRO_SAFETY_DIRECTORY.map((metro) => (
            <button
              key={metro.id}
              type="button"
              onClick={() => setSelectedCityId(metro.id)}
              className={`text-xs font-medium px-3.5 min-h-[36px] rounded-[8px] border transition-colors cursor-pointer whitespace-nowrap inline-flex items-center ${
                selectedCityId === metro.id
                  ? "bg-[#2B4C8C] text-[#FFFFFF] border-[#2B4C8C]"
                  : "bg-[#EAEFFA] text-[#1E3A6E] border-[#2B4C8C]/20 hover:bg-[#DCE5F7]"
              }`}
            >
              {metro.city}
            </button>
          ))}
        </div>
      </div>

      {/* Train Formation Diagram */}
      <div className="bg-[#EAEFFA]/55 border border-[#2B4C8C]/20 rounded-[12px] p-4">
        <div className="text-xs font-medium text-[#1E3A6E] mb-3 flex items-center justify-between gap-2">
          <span>{currentMetro.systemName} &middot; Platform alignment</span>
          <span className="inline-flex items-center gap-1 text-[#B8332A]">
            <span>Direction of travel</span>
            <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.6} />
          </span>
        </div>

        <div className="flex items-center gap-2 overflow-x-auto py-1">
          <div className="flex flex-col items-center gap-1 shrink-0">
            <div className="w-28 h-14 rounded-r-[14px] rounded-l-[6px] bg-[#9B271F] text-[#FFFFFF] flex flex-col items-center justify-center px-2 shadow-[0_2px_6px_rgba(155,39,31,0.2)]">
              <span className="text-[10px] font-mono text-[#FDE68A]">Coach 01</span>
              <span className="text-xs font-medium">Women Only</span>
            </div>
            <span className="text-[11px] font-medium text-[#B8332A]">Front carriage</span>
          </div>

          {[2, 3, 4, 5, 6].map((num) => (
            <div key={num} className="flex flex-col items-center gap-1 shrink-0">
              <div className="w-20 h-14 rounded-[6px] bg-[#FFFFFF] border border-[#2B4C8C]/25 flex flex-col items-center justify-center">
                <span className="text-[10px] font-mono text-[#2B4C8C]">Coach 0{num}</span>
                <span className="text-[11px] text-[#5E554A]">General</span>
              </div>
              <span className="text-[11px] text-[#6E655A]">Mixed</span>
            </div>
          ))}
        </div>
      </div>

      {/* Rules Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
        <div className="space-y-3">
          <div className="bg-[#E7F7EE]/65 border border-[#15803D]/25 rounded-[10px] p-3.5">
            <div className="text-xs font-medium text-[#14532D] flex items-center gap-1.5 mb-1">
              <ShieldCheck className="w-4 h-4 text-[#15803D]" strokeWidth={1.6} />
              <span>Boarding location</span>
            </div>
            <p className="text-xs text-[#15803D] font-medium leading-relaxed">
              {currentMetro.womenCoachLocation}
            </p>
          </div>

          <div className="bg-[#FDECEC]/65 border border-[#B8332A]/25 rounded-[10px] p-3.5">
            <div className="text-xs font-medium text-[#99261E] flex items-center gap-1.5 mb-1">
              <AlertCircle className="w-4 h-4 text-[#B8332A]" strokeWidth={1.6} />
              <span>Trespass enforcement</span>
            </div>
            <p className="text-xs text-[#5E554A] leading-relaxed">{currentMetro.penaltyRules}</p>
          </div>
        </div>

        <div className="space-y-3">
          <div className="bg-[#FEF3DC]/70 border border-[#D97706]/30 rounded-[10px] p-3.5">
            <div className="text-xs font-medium text-[#92400E] flex items-center gap-1.5 mb-1">
              <Clock className="w-4 h-4 text-[#D97706]" strokeWidth={1.6} />
              <span>Operating schedule</span>
            </div>
            <p className="text-xs text-[#5E554A] font-mono tabular-nums">
              {currentMetro.operatingHours}
            </p>
          </div>

          <div className="bg-[#EAEFFA]/70 border border-[#2B4C8C]/25 rounded-[10px] p-3.5 flex items-center justify-between gap-3">
            <div className="min-w-0">
              <div className="text-xs font-medium text-[#1E3A6E] flex items-center gap-1.5">
                <PhoneCall className="w-4 h-4 text-[#2B4C8C]" strokeWidth={1.6} />
                <span>Station helpline</span>
              </div>
              <p className="text-xs text-[#5E554A] font-mono tabular-nums mt-0.5 truncate">
                {currentMetro.emergencyHelpline}
              </p>
            </div>
            <a
              href={`tel:${currentMetro.emergencyHelpline.split(" ")[0].replace(/[^0-9]/g, "")}`}
              className="px-3.5 py-2 bg-[#2B4C8C] hover:bg-[#1E3A6E] text-[#FFFFFF] font-medium text-xs rounded-[8px] transition-colors shrink-0"
            >
              Dial helpline
            </a>
          </div>
        </div>
      </div>

      {/* Key Infrastructure */}
      <div className="pt-1">
        <div className="text-xs font-medium text-[#5E554A] mb-2.5">
          Safety provisions on {currentMetro.systemName}
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          {currentMetro.keySafetyFeatures.map((feat, idx) => (
            <div
              key={idx}
              className="bg-[#EFE9DF]/45 border border-[rgba(31,27,22,0.08)] p-3 rounded-[8px] flex items-start gap-2 text-xs text-[#5E554A]"
            >
              <CheckCircle2 className="w-3.5 h-3.5 text-[#15803D] shrink-0 mt-0.5" strokeWidth={1.5} />
              <span>{feat}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
