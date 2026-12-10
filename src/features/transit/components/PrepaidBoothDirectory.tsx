"use client";

import React, { useState } from "react";
import { PREPAID_BOOTHS_DIRECTORY } from "../data";
import { Shield, MapPin, PhoneCall, Clock } from "lucide-react";

export function PrepaidBoothDirectory() {
  const [selectedCity, setSelectedCity] = useState<string>("All");

  const cities = ["All", ...Array.from(new Set(PREPAID_BOOTHS_DIRECTORY.map((b) => b.city)))];

  const filteredBooths =
    selectedCity === "All"
      ? PREPAID_BOOTHS_DIRECTORY
      : PREPAID_BOOTHS_DIRECTORY.filter((b) => b.city === selectedCity);

  return (
    <div className="bg-[#FFFFFF] border border-[rgba(31,27,22,0.1)] border-t-[3px] border-t-[#15803D] rounded-[14px] p-6 space-y-5 shadow-[0_2px_6px_rgba(14,77,82,0.05)]">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-[rgba(31,27,22,0.08)]">
        <div className="flex items-start gap-2.5">
          <span className="w-8 h-8 rounded-[8px] bg-[#E7F7EE] border border-[#15803D]/25 text-[#15803D] flex items-center justify-center shrink-0 mt-0.5">
            <Shield className="w-4 h-4" strokeWidth={1.6} />
          </span>
          <div>
            <h3 className="text-base font-medium text-[#1F1B16]">
              Traffic police pre-paid taxi booths
            </h3>
            <p className="text-xs text-[#6E655A] mt-0.5">
              Official receipt counters at major railway junctions and airport terminals to bypass street touts.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
          {cities.map((city) => (
            <button
              key={city}
              type="button"
              onClick={() => setSelectedCity(city)}
              className={`text-xs font-medium px-3.5 min-h-[36px] rounded-[8px] border transition-colors cursor-pointer whitespace-nowrap inline-flex items-center ${
                selectedCity === city
                  ? "bg-[#15803D] text-[#FFFFFF] border-[#15803D]"
                  : "bg-[#E7F7EE] text-[#14532D] border-[#15803D]/20 hover:bg-[#D5F0E1]"
              }`}
            >
              {city}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filteredBooths.map((booth) => (
          <div
            key={booth.id}
            className="bg-[#FAF7F2] border border-[rgba(31,27,22,0.1)] rounded-[12px] p-4 flex flex-col justify-between space-y-3"
          >
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                <span className="text-[11px] font-medium text-[#14532D] bg-[#E7F7EE] border border-[#15803D]/25 px-2 py-0.5 rounded-[5px]">
                  {booth.city} &middot; Police pre-paid
                </span>
                <span className="text-xs text-[#92400E] bg-[#FEF3DC] px-2 py-0.5 rounded-[5px] font-mono tabular-nums inline-flex items-center gap-1">
                  <Clock className="w-3 h-3 text-[#D97706]" strokeWidth={1.6} />
                  <span>{booth.operatingHours}</span>
                </span>
              </div>

              <h4 className="text-sm font-medium text-[#1F1B16]">{booth.transitHubName}</h4>

              <div className="flex items-start gap-2 mt-2 text-xs text-[#5E554A]">
                <MapPin className="w-4 h-4 text-[#B8332A] shrink-0 mt-0.5" strokeWidth={1.6} />
                <p>
                  <strong className="font-medium text-[#1F1B16]">Counter: </strong>
                  {booth.counterLocation}
                </p>
              </div>

              <div className="bg-[#FEF3DC]/80 border border-[#D97706]/30 p-2.5 rounded-[8px] mt-3 text-xs text-[#5E554A] leading-relaxed">
                <strong className="font-medium text-[#92400E]">Verification tip: </strong>
                {booth.verificationTip}
              </div>
            </div>

            <div className="flex items-center justify-between pt-3 border-t border-[rgba(31,27,22,0.08)] gap-3">
              <span className="text-xs text-[#6E655A]">
                Desk line:{" "}
                <strong className="font-mono tabular-nums font-medium text-[#1F1B16]">
                  {booth.policeHelpline}
                </strong>
              </span>

              <a
                href={`tel:${booth.policeHelpline.split(" ")[0].replace(/[^0-9]/g, "")}`}
                className="inline-flex items-center gap-1.5 px-3 min-h-[36px] bg-[#0E4D52] hover:bg-[#09363A] text-[#FFFFFF] font-medium text-xs rounded-[8px] transition-colors shrink-0"
              >
                <PhoneCall className="w-3.5 h-3.5 text-[#5EEAD4]" strokeWidth={1.6} />
                <span>Call booth</span>
              </a>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
