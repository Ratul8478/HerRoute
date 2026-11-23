"use client";

import React, { useState } from "react";
import { PREPAID_BOOTHS_DIRECTORY } from "../data";
import { Shield, MapPin, PhoneCall, Clock, CheckCircle2, AlertTriangle } from "lucide-react";

export function PrepaidBoothDirectory() {
  const [selectedCity, setSelectedCity] = useState<string>("All");

  const cities = ["All", ...Array.from(new Set(PREPAID_BOOTHS_DIRECTORY.map((b) => b.city)))];

  const filteredBooths =
    selectedCity === "All"
      ? PREPAID_BOOTHS_DIRECTORY
      : PREPAID_BOOTHS_DIRECTORY.filter((b) => b.city === selectedCity);

  return (
    <div className="bg-[#111827] border border-gray-800 rounded-2xl p-5 shadow-xl space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-gray-800">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-1.5 rounded-lg bg-emerald-950 text-emerald-400 border border-emerald-800">
              <Shield className="w-4 h-4" />
            </span>
            <h3 className="text-sm font-bold text-white uppercase tracking-wider">
              Verified Traffic Police Pre-Paid Booths Directory
            </h3>
          </div>
          <p className="text-xs text-gray-400 mt-0.5">
            Physical counter locations at major Indian railway stations & airports to avoid cab scams & touts
          </p>
        </div>

        {/* City Filter Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
          {cities.map((city) => (
            <button
              key={city}
              onClick={() => setSelectedCity(city)}
              className={`text-xs font-semibold px-3 py-1.5 rounded-xl transition cursor-pointer whitespace-nowrap ${
                selectedCity === city
                  ? "bg-emerald-600 text-white shadow-md shadow-emerald-950"
                  : "bg-gray-800 text-gray-400 hover:text-white"
              }`}
            >
              {city}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
        {filteredBooths.map((booth) => (
          <div
            key={booth.id}
            className="bg-[#0a0e17] border border-gray-800 rounded-xl p-4 flex flex-col justify-between space-y-3"
          >
            <div>
              <div className="flex items-center justify-between gap-2 mb-1.5">
                <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-400 bg-emerald-950/80 px-2 py-0.5 rounded border border-emerald-800">
                  {booth.city} • Police Pre-Paid
                </span>
                <span className="text-xs text-gray-400 flex items-center gap-1">
                  <Clock className="w-3 h-3 text-amber-400" />
                  <span>{booth.operatingHours}</span>
                </span>
              </div>

              <h4 className="text-sm font-bold text-white">{booth.transitHubName}</h4>

              <div className="flex items-start gap-2 mt-2 text-xs text-gray-300">
                <MapPin className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                <p>
                  <strong>Counter Location:</strong> {booth.counterLocation}
                </p>
              </div>

              <div className="bg-amber-950/30 border border-amber-900/50 p-2.5 rounded-lg mt-3 text-xs text-amber-200/90 leading-relaxed">
                <strong>Safety Verification Tip:</strong> {booth.verificationTip}
              </div>
            </div>

            <div className="flex items-center justify-between pt-2 border-t border-gray-800/80">
              <span className="text-xs text-gray-400">
                Grievance Line: <strong className="text-gray-200">{booth.policeHelpline}</strong>
              </span>

              <a
                href={`tel:${booth.policeHelpline.split(" ")[0].replace(/[^0-9]/g, "")}`}
                className="flex items-center gap-1 px-3 py-1.5 bg-gray-800 hover:bg-gray-700 text-white font-bold text-xs rounded-lg border border-gray-700 transition cursor-pointer"
              >
                <PhoneCall className="w-3.5 h-3.5 text-emerald-400" />
                <span>Call Police Booth</span>
              </a>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
