"use client";

import React, { useState } from "react";
import { DETECTION_TECHNIQUES } from "../data";
import { Eye, Smartphone, Zap, Sparkles, CheckCircle2, AlertOctagon, HelpCircle } from "lucide-react";

export function HiddenLensDetectorGuide() {
  const [selectedTechId, setSelectedTechId] = useState<string>("phone-ir-scan");

  const currentTech =
    DETECTION_TECHNIQUES.find((t) => t.id === selectedTechId) || DETECTION_TECHNIQUES[0];

  return (
    <div className="bg-[#111827] border border-gray-800 rounded-2xl p-5 shadow-xl space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-gray-800">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-1.5 rounded-lg bg-purple-950 text-purple-400 border border-purple-800">
              <Eye className="w-4 h-4" />
            </span>
            <h3 className="text-sm font-bold text-white uppercase tracking-wider">
              Hidden Lens & Optical Surveillance Detector Guide
            </h3>
          </div>
          <p className="text-xs text-gray-400 mt-0.5">
            Physical detection techniques requiring zero specialized equipment — using your smartphone and physical optics
          </p>
        </div>

        {/* Technique selection tabs */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
          {DETECTION_TECHNIQUES.map((tech) => (
            <button
              key={tech.id}
              onClick={() => setSelectedTechId(tech.id)}
              className={`text-xs font-semibold px-3 py-1.5 rounded-xl transition cursor-pointer whitespace-nowrap ${
                selectedTechId === tech.id
                  ? "bg-purple-600 text-white shadow-md shadow-purple-950"
                  : "bg-gray-800 text-gray-400 hover:text-white"
              }`}
            >
              {tech.title.split(" ")[0]} {tech.title.split(" ")[1]}
            </button>
          ))}
        </div>
      </div>

      {/* Selected Technique Details */}
      <div className="space-y-3.5">
        <div className="flex items-center justify-between bg-purple-950/30 border border-purple-900/50 p-3 rounded-xl">
          <div>
            <h4 className="text-sm font-bold text-purple-200">{currentTech.title}</h4>
            <span className="text-[11px] text-gray-400">
              <strong>Equipment Required:</strong> {currentTech.equipmentNeeded}
            </span>
          </div>
        </div>

        {/* Step by Step Guide */}
        <div className="space-y-2">
          <div className="text-xs font-bold text-gray-300 uppercase tracking-wider flex items-center gap-1.5">
            <span>Execution Protocol:</span>
          </div>

          <div className="space-y-2">
            {currentTech.stepByStep.map((step, idx) => (
              <div
                key={idx}
                className="bg-gray-900/60 border border-gray-800/80 p-3 rounded-xl flex items-start gap-3 text-xs text-gray-200"
              >
                <span className="w-5 h-5 rounded-full bg-purple-950 text-purple-400 border border-purple-800 flex items-center justify-center font-bold text-[10px] shrink-0 mt-0.5">
                  {idx + 1}
                </span>
                <p className="leading-relaxed">{step}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Red Flag vs Safe Result Comparison Card */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
          <div className="bg-red-950/30 border border-red-900/60 p-3.5 rounded-xl space-y-1">
            <div className="flex items-center gap-1.5 text-xs font-bold text-red-400">
              <AlertOctagon className="w-4 h-4 text-red-400" />
              <span>Red Flag Threat Sign</span>
            </div>
            <p className="text-xs text-red-200/90 leading-relaxed">
              {currentTech.redFlagSign}
            </p>
          </div>

          <div className="bg-emerald-950/30 border border-emerald-900/60 p-3.5 rounded-xl space-y-1">
            <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-400">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              <span>Safe / Clear Sign</span>
            </div>
            <p className="text-xs text-emerald-200/90 leading-relaxed">
              {currentTech.safeSign}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
