"use client";

import React, { useState } from "react";
import { METRO_SAFETY_DIRECTORY } from "../data";
import { ShieldCheck, PhoneCall, Clock, AlertCircle, Train, CheckCircle2 } from "lucide-react";

export function MetroCoachNavigator() {
  const [selectedCityId, setSelectedCityId] = useState<string>("delhi-dmrc");

  const currentMetro =
    METRO_SAFETY_DIRECTORY.find((m) => m.id === selectedCityId) ||
    METRO_SAFETY_DIRECTORY[0];

  return (
    <div className="bg-[#111827] border border-gray-800 rounded-2xl p-5 shadow-xl space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-gray-800">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-1.5 rounded-lg bg-pink-950 text-pink-400 border border-pink-800">
              <Train className="w-4 h-4" />
            </span>
            <h3 className="text-sm font-bold text-white uppercase tracking-wider">
              Metro Women Coach Navigator
            </h3>
          </div>
          <p className="text-xs text-gray-400 mt-0.5">
            Verified reserved coach locations, CISF security protocols, and fines for male trespassers
          </p>
        </div>

        {/* City Filter Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
          {METRO_SAFETY_DIRECTORY.map((metro) => (
            <button
              key={metro.id}
              onClick={() => setSelectedCityId(metro.id)}
              className={`text-xs font-semibold px-3 py-1.5 rounded-xl transition cursor-pointer whitespace-nowrap ${
                selectedCityId === metro.id
                  ? "bg-rose-600 text-white shadow-md shadow-rose-950"
                  : "bg-gray-800 text-gray-400 hover:text-white"
              }`}
            >
              {metro.city}
            </button>
          ))}
        </div>
      </div>

      {/* Coach Layout Schematic Graphic */}
      <div className="bg-[#0a0e17] border border-gray-800/80 rounded-xl p-4">
        <div className="text-[11px] font-bold uppercase text-gray-400 mb-2 flex items-center justify-between">
          <span>Train Formation Schematic</span>
          <span className="text-rose-400 font-semibold">Direction of Motion ➔</span>
        </div>

        <div className="flex items-center gap-2 overflow-x-auto py-2">
          {/* Engine / Front */}
          <div className="flex flex-col items-center gap-1 shrink-0">
            <div className="w-24 h-14 rounded-r-2xl rounded-l-md bg-gradient-to-r from-rose-950/80 to-rose-600/90 border-2 border-rose-500 flex flex-col items-center justify-center text-white shadow-lg shadow-rose-950">
              <span className="text-[10px] font-black uppercase tracking-wider text-rose-200">COACH 1</span>
              <span className="text-xs font-bold">♀ LADIES</span>
            </div>
            <span className="text-[9px] font-semibold text-rose-400">Reserved Women</span>
          </div>

          {/* General Coaches */}
          {[2, 3, 4, 5, 6].map((num) => (
            <div key={num} className="flex flex-col items-center gap-1 shrink-0">
              <div className="w-16 h-14 rounded-md bg-gray-900 border border-gray-800 flex flex-col items-center justify-center text-gray-400">
                <span className="text-[10px] font-bold text-gray-500">COACH {num}</span>
                <span className="text-[10px] text-gray-400">General</span>
              </div>
              <span className="text-[9px] text-gray-500">General</span>
            </div>
          ))}
        </div>
      </div>

      {/* Selected Metro Rules Details */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 pt-1">
        <div className="space-y-2.5">
          <div className="bg-gray-900/60 border border-gray-800/80 rounded-xl p-3">
            <div className="text-xs font-bold text-gray-300 flex items-center gap-1.5 mb-1">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              <span>Location Rule</span>
            </div>
            <p className="text-xs text-emerald-200 font-semibold">
              {currentMetro.womenCoachLocation}
            </p>
          </div>

          <div className="bg-gray-900/60 border border-gray-800/80 rounded-xl p-3">
            <div className="text-xs font-bold text-gray-300 flex items-center gap-1.5 mb-1">
              <AlertCircle className="w-4 h-4 text-rose-400" />
              <span>Penalties for Male Trespass</span>
            </div>
            <p className="text-xs text-rose-200">
              {currentMetro.penaltyRules}
            </p>
          </div>
        </div>

        <div className="space-y-2.5">
          <div className="bg-gray-900/60 border border-gray-800/80 rounded-xl p-3">
            <div className="text-xs font-bold text-gray-300 flex items-center gap-1.5 mb-1">
              <Clock className="w-4 h-4 text-amber-400" />
              <span>Operating Hours</span>
            </div>
            <p className="text-xs text-gray-300">
              {currentMetro.operatingHours}
            </p>
          </div>

          <div className="bg-gray-900/60 border border-gray-800/80 rounded-xl p-3 flex items-center justify-between">
            <div>
              <div className="text-xs font-bold text-gray-300 flex items-center gap-1.5">
                <PhoneCall className="w-4 h-4 text-pink-400" />
                <span>Station Helpline</span>
              </div>
              <p className="text-xs text-gray-400 mt-0.5">{currentMetro.emergencyHelpline}</p>
            </div>
            <a
              href={`tel:${currentMetro.emergencyHelpline.split(" ")[0].replace(/[^0-9]/g, "")}`}
              className="px-3 py-1.5 bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs rounded-lg shadow-md cursor-pointer"
            >
              Call ↗
            </a>
          </div>
        </div>
      </div>

      {/* Safety highlights */}
      <div className="pt-2">
        <div className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">
          Safety Infrastructure on {currentMetro.systemName}
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
          {currentMetro.keySafetyFeatures.map((feat, idx) => (
            <div key={idx} className="bg-gray-900/40 border border-gray-800 p-2.5 rounded-lg flex items-start gap-2 text-xs text-gray-300">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
              <span>{feat}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
