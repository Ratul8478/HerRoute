"use client";

import React, { useState, useEffect } from "react";
import { getDestinations } from "@/features/destinations/actions";
import { DestinationCard } from "@/features/destinations/components/DestinationCard";
import { ALL_INDIAN_STATES, REGIONS_LIST } from "@/features/destinations/statesData";
import type { DestinationSummary } from "@/features/destinations/types";
import { Search, MapPin, ChevronDown, X, Compass } from "lucide-react";

const REGION_CHIP_STYLES: Record<string, { active: string; idle: string }> = {
  All: {
    active: "bg-[#0E4D52] text-[#FFFFFF] border-[#0E4D52]",
    idle: "bg-[#E6F4F4] text-[#0E4D52] border-[#0F6D72]/20 hover:bg-[#D5ECEC]",
  },
  North: {
    active: "bg-[#2B4C8C] text-[#FFFFFF] border-[#2B4C8C]",
    idle: "bg-[#EAEFFA] text-[#1E3A6E] border-[#2B4C8C]/20 hover:bg-[#DCE5F7]",
  },
  South: {
    active: "bg-[#15803D] text-[#FFFFFF] border-[#15803D]",
    idle: "bg-[#E7F7EE] text-[#14532D] border-[#15803D]/20 hover:bg-[#D5F0E1]",
  },
  West: {
    active: "bg-[#D97706] text-[#FFFFFF] border-[#D97706]",
    idle: "bg-[#FEF3DC] text-[#92400E] border-[#D97706]/25 hover:bg-[#FCE8BE]",
  },
  East: {
    active: "bg-[#0F6D72] text-[#FFFFFF] border-[#0F6D72]",
    idle: "bg-[#E6F4F4] text-[#0E4D52] border-[#0F6D72]/20 hover:bg-[#D5ECEC]",
  },
  Central: {
    active: "bg-[#B8332A] text-[#FFFFFF] border-[#B8332A]",
    idle: "bg-[#FDECEC] text-[#99261E] border-[#B8332A]/20 hover:bg-[#FADADA]",
  },
  "North-East": {
    active: "bg-[#7C2D56] text-[#FFFFFF] border-[#7C2D56]",
    idle: "bg-[#F8EAF1] text-[#5E1D3F] border-[#7C2D56]/20 hover:bg-[#F2DCE7]",
  },
  "Union Territory": {
    active: "bg-[#1E3A6E] text-[#FFFFFF] border-[#1E3A6E]",
    idle: "bg-[#EAEFFA] text-[#1E3A6E] border-[#1E3A6E]/20 hover:bg-[#DCE5F7]",
  },
};

export default function DestinationsPage() {
  const [destinations, setDestinations] = useState<DestinationSummary[]>([]);
  const [search, setSearch] = useState<string>("");
  const [selectedRegion, setSelectedRegion] = useState<string>("All");
  const [selectedState, setSelectedState] = useState<string>("all");
  const [isLoading, setIsLoading] = useState<boolean>(true);

  const availableStates =
    selectedRegion === "All"
      ? ALL_INDIAN_STATES
      : ALL_INDIAN_STATES.filter((s) => s.region === selectedRegion);

  useEffect(() => {
    let isMounted = true;
    setIsLoading(true);

    getDestinations(search, selectedState, selectedRegion).then((result) => {
      if (isMounted && result.success && result.data) {
        setDestinations(result.data);
      }
      if (isMounted) setIsLoading(false);
    });

    return () => {
      isMounted = false;
    };
  }, [search, selectedState, selectedRegion]);

  const handleRegionSelect = (region: string) => {
    setSelectedRegion(region);
    setSelectedState("all");
  };

  const handleResetFilters = () => {
    setSearch("");
    setSelectedRegion("All");
    setSelectedState("all");
  };

  const hasActiveFilters =
    search.trim().length > 0 || selectedRegion !== "All" || selectedState !== "all";

  return (
    <div className="space-y-6">
      {/* Peacock Teal Header Banner */}
      <header className="rounded-[16px] bg-[#0E4D52] text-[#FDFBF7] p-6 sm:p-7 flex flex-col lg:flex-row lg:items-end justify-between gap-5 shadow-[0_6px_18px_rgba(14,77,82,0.16)]">
        <div>
          <p className="inline-flex items-center gap-2 font-mono text-[12px] text-[#09363A] bg-[#D7F2EE] px-2.5 py-1 rounded-[6px] tabular-nums mb-2.5 font-medium">
            <Compass className="w-3.5 h-3.5 text-[#0E4D52]" strokeWidth={1.6} />
            <span>28 states · 8 union territories · 7 regions</span>
          </p>
          <h1 className="font-display text-[32px] sm:text-[38px] font-normal leading-[1.1] tracking-[-0.02em] text-[#FFFFFF]">
            India safety dossier directory
          </h1>
          <p className="text-[14.5px] text-[#D7F2EE] mt-2 max-w-2xl leading-[1.55]">
            City-by-city assessments covering night street lighting, public transit corridors, verified women&apos;s desks, and state helplines across India.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0 font-mono text-[12px] tabular-nums">
          <span className="px-3 py-1.5 rounded-[8px] bg-white/12 border border-white/15 text-[#FFFFFF]">
            <strong>36</strong> dossiers
          </span>
          <span className="px-3 py-1.5 rounded-[8px] bg-[#D9382E] text-[#FFFFFF] font-medium">
            112 &amp; 181 active
          </span>
        </div>
      </header>

      {/* Filter & Search Panel */}
      <div className="bg-[#FFFFFF] p-4 sm:p-5 rounded-[14px] border border-[rgba(31,27,22,0.1)] border-t-[3px] border-t-[#0F6D72] shadow-[0_2px_8px_rgba(14,77,82,0.05)] space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <div className="md:col-span-2 relative">
            <Search
              className="w-4 h-4 text-[#0E4D52] absolute left-3.5 top-3 pointer-events-none"
              strokeWidth={1.6}
            />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search city, state, or union territory"
              className="w-full h-10 pl-10 pr-9 rounded-[8px] bg-[#F5EFE6]/80 border border-[rgba(14,77,82,0.18)] text-[14px] text-[#1F1B16] placeholder-[#6E655A] focus:outline-none focus:bg-[#FFFFFF] focus:border-[#0F6D72] focus:ring-2 focus:ring-[#0F6D72]/15 transition-[background-color,border-color] duration-150"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch("")}
                className="absolute right-3 top-3 text-[#6E655A] hover:text-[#1F1B16] cursor-pointer"
                aria-label="Clear search"
              >
                <X className="w-4 h-4" strokeWidth={1.5} />
              </button>
            )}
          </div>

          <div className="relative">
            <select
              value={selectedState}
              onChange={(e) => setSelectedState(e.target.value)}
              aria-label="Filter by state or union territory"
              className="w-full h-10 pl-3.5 pr-9 rounded-[8px] bg-[#F5EFE6]/80 border border-[rgba(14,77,82,0.18)] text-[13.5px] text-[#1F1B16] focus:outline-none focus:bg-[#FFFFFF] focus:border-[#0F6D72] appearance-none cursor-pointer"
            >
              <option value="all">All states &amp; UTs ({availableStates.length})</option>
              {availableStates.map((st) => (
                <option key={st.code} value={st.name}>
                  {st.name} ({st.type === "union_territory" ? "UT" : "State"})
                </option>
              ))}
            </select>
            <ChevronDown
              className="w-4 h-4 text-[#0E4D52] pointer-events-none absolute right-3 top-3"
              strokeWidth={1.6}
            />
          </div>
        </div>

        {/* Colorful Region Filter Chips */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-3 border-t border-[rgba(31,27,22,0.08)]">
          <div className="flex flex-wrap items-center gap-1.5">
            {REGIONS_LIST.map((region) => {
              const style = REGION_CHIP_STYLES[region] || REGION_CHIP_STYLES.All;
              const isSelected = selectedRegion === region;
              return (
                <button
                  key={region}
                  type="button"
                  onClick={() => handleRegionSelect(region)}
                  className={`h-9 px-3.5 rounded-[8px] border text-[13px] font-medium transition-[background-color,color,border-color] duration-150 cursor-pointer ${
                    isSelected ? style.active : style.idle
                  }`}
                >
                  {region}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-3 text-[12.5px] text-[#5E554A] shrink-0 tabular-nums">
            <span>
              Showing <strong className="font-semibold text-[#0E4D52]">{destinations.length}</strong> of 36
            </span>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={handleResetFilters}
                className="text-[#B8332A] hover:text-[#1F1B16] font-medium inline-flex items-center gap-1 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" strokeWidth={1.5} />
                <span>Reset</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Loading Skeleton */}
      {isLoading && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div
              key={i}
              className="bg-[#FFFFFF] rounded-[14px] border border-[rgba(31,27,22,0.08)] p-5 space-y-3"
            >
              <div className="h-3.5 bg-[#E6F4F4] rounded-[4px] w-1/3" />
              <div className="h-5 bg-[#EFE9DF] rounded-[4px] w-2/3" />
              <div className="h-14 bg-[#FAF7F2] rounded-[8px]" />
              <div className="h-10 bg-[#FAF7F2] rounded-[8px]" />
            </div>
          ))}
        </div>
      )}

      {/* Destination Grid */}
      {!isLoading && destinations.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {destinations.map((dest) => (
            <DestinationCard key={dest.id} destination={dest} />
          ))}
        </div>
      )}

      {/* Empty State */}
      {!isLoading && destinations.length === 0 && (
        <div className="bg-[#FFFFFF] border border-[rgba(31,27,22,0.1)] rounded-[14px] p-10 text-center max-w-md mx-auto">
          <div className="w-10 h-10 rounded-[10px] bg-[#E6F4F4] flex items-center justify-center mx-auto mb-3 text-[#0E4D52]">
            <MapPin className="w-5 h-5" strokeWidth={1.6} />
          </div>
          <h3 className="text-[16px] font-medium text-[#1F1B16] mb-1">
            No matching destinations
          </h3>
          <p className="text-[13.5px] text-[#5E554A] mb-5 leading-[1.55]">
            Clear your search term or switch regions to view all 36 Indian dossiers.
          </p>
          <button
            type="button"
            onClick={handleResetFilters}
            className="h-9 px-4 text-[13px] font-medium text-[#FFFFFF] bg-[#B8332A] hover:bg-[#9B271F] rounded-[8px] transition-[background-color] duration-150 cursor-pointer"
          >
            Reset filters
          </button>
        </div>
      )}
    </div>
  );
}
