"use client";

import React, { useState } from "react";
import { DETECTION_TECHNIQUES } from "../data";
import { Eye, CheckCircle2, AlertOctagon } from "lucide-react";

export function HiddenLensDetectorGuide() {
  const [selectedTechId, setSelectedTechId] = useState<string>("phone-ir-scan");

  const currentTech =
    DETECTION_TECHNIQUES.find((t) => t.id === selectedTechId) || DETECTION_TECHNIQUES[0];

  return (
    <div className="bg-[#FFFFFF] border border-[rgba(31,27,22,0.1)] border-t-[3px] border-t-[#7C2D56] rounded-[14px] p-6 space-y-5 shadow-[0_2px_6px_rgba(14,77,82,0.05)]">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-[rgba(31,27,22,0.08)]">
        <div className="flex items-start gap-2.5">
          <span className="w-8 h-8 rounded-[8px] bg-[#F8EAF1] border border-[#7C2D56]/25 text-[#7C2D56] flex items-center justify-center shrink-0 mt-0.5">
            <Eye className="w-4 h-4" strokeWidth={1.6} />
          </span>
          <div>
            <h3 className="text-base font-medium text-[#1F1B16]">
              Hidden lens &amp; optical sweep guide
            </h3>
            <p className="text-xs text-[#6E655A] mt-0.5">
              Physical inspection methods using only your phone camera, flashlight, and simple reflection checks.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
          {DETECTION_TECHNIQUES.map((tech) => (
            <button
              key={tech.id}
              type="button"
              onClick={() => setSelectedTechId(tech.id)}
              className={`text-xs font-medium px-3.5 min-h-[36px] rounded-[8px] border transition-colors cursor-pointer whitespace-nowrap inline-flex items-center ${
                selectedTechId === tech.id
                  ? "bg-[#7C2D56] text-[#FFFFFF] border-[#7C2D56]"
                  : "bg-[#F8EAF1] text-[#5E1D3F] border-[#7C2D56]/20 hover:bg-[#F2DCE7]"
              }`}
            >
              {tech.title.split(" ")[0]} {tech.title.split(" ")[1]}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-4">
        <div className="bg-[#F8EAF1]/65 border border-[#7C2D56]/25 p-4 rounded-[10px]">
          <h4 className="text-sm font-medium text-[#5E1D3F]">{currentTech.title}</h4>
          <p className="text-xs text-[#5E554A] mt-0.5">
            <strong className="font-medium text-[#1F1B16]">Equipment: </strong>
            {currentTech.equipmentNeeded}
          </p>
        </div>

        <div className="space-y-2">
          <div className="text-xs font-medium text-[#5E1D3F]">Sweep sequence</div>
          <div className="space-y-2">
            {currentTech.stepByStep.map((step, idx) => (
              <div
                key={idx}
                className="bg-[#FAF7F2] border border-[rgba(31,27,22,0.1)] p-3.5 rounded-[10px] flex items-start gap-3 text-xs text-[#1F1B16]"
              >
                <span className="w-5 h-5 rounded-full bg-[#7C2D56] text-[#FFFFFF] font-mono tabular-nums flex items-center justify-center font-medium text-[11px] shrink-0 mt-0.5">
                  {idx + 1}
                </span>
                <p className="leading-relaxed text-[#5E554A]">{step}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-1">
          <div className="bg-[#FDECEC] border border-[#B8332A]/25 p-4 rounded-[10px] space-y-1.5">
            <div className="flex items-center gap-1.5 text-xs font-medium text-[#99261E]">
              <AlertOctagon className="w-4 h-4" strokeWidth={1.6} />
              <span>Red flag indicator</span>
            </div>
            <p className="text-xs text-[#5E554A] leading-relaxed">{currentTech.redFlagSign}</p>
          </div>

          <div className="bg-[#E7F7EE] border border-[#15803D]/25 p-4 rounded-[10px] space-y-1.5">
            <div className="flex items-center gap-1.5 text-xs font-medium text-[#14532D]">
              <CheckCircle2 className="w-4 h-4 text-[#15803D]" strokeWidth={1.6} />
              <span>Clear indicator</span>
            </div>
            <p className="text-xs text-[#5E554A] leading-relaxed">{currentTech.safeSign}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
