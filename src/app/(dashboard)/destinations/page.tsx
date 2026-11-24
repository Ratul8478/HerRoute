"use client";

import React, { useState, useEffect } from "react";
import { getDestinations } from "@/features/destinations/actions";
import { DestinationCard } from "@/features/destinations/components/DestinationCard";
import { ALL_INDIAN_STATES, REGIONS_LIST } from "@/features/destinations/statesData";
import type { DestinationSummary, IndianRegion } from "@/features/destinations/types";
import { Search, MapPin, Filter, Sparkles, X, ShieldCheck } from "lucide-react";

export default function DestinationsPage() {
  const [destinations, setDestinations] = useState<DestinationSummary[]>([]);
  const [search, setSearch] = useState<string>("");
  const [selectedRegion, setSelectedRegion] = useState<string>("All");
  const [selectedState, setSelectedState] = useState<string>("all");
  const [isLoading, setIsLoading] = useState<boolean>(true);

  // Filter available states based on selected region
  const availableStates = selectedRegion === "All"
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
    // Reset state selector to "all" when changing region
    setSelectedState("all");
  };

  const handleResetFilters = () => {
    setSearch("");
    setSelectedRegion("All");
    setSelectedState("all");
  };

  const hasActiveFilters = search.trim().length > 0 || selectedRegion !== "All" || selectedState !== "all";

  return (
    <div className="max-w-6xl mx-auto px-4 py-6 space-y-8">
      {/* Header */}
      <div className="p-6 sm:p-8 rounded-3xl bg-gradient-to-r from-gray-900 via-gray-900/90 to-rose-950/40 border border-gray-800 shadow-xl">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-rose-950/60 border border-rose-800/50 text-rose-300 text-xs font-bold mb-3 uppercase tracking-wider">
          <ShieldCheck className="w-3.5 h-3.5 text-rose-400" />
          Pan-India Coverage: 28 States &amp; 8 Union Territories
        </div>
        <h1 className="text-2xl sm:text-4xl font-black text-white tracking-tight">
          Indian Solo Travel Safety Directory
        </h1>
        <p className="text-gray-400 mt-2 max-w-3xl text-sm sm:text-base leading-relaxed">
          Curated safety scores, verified women help desks, nighttime street lighting assessments, and reliable public transit corridors verified across all 36 Indian states and union territories.
        </p>

        {/* Quick Stats Pill Bar */}
        <div className="flex flex-wrap items-center gap-3 mt-5 pt-5 border-t border-gray-800/80 text-xs text-gray-300">
          <span className="flex items-center gap-1 bg-gray-950/60 px-3 py-1.5 rounded-xl border border-gray-800">
            <span className="font-bold text-rose-400">36</span> Covered Entities
          </span>
          <span className="flex items-center gap-1 bg-gray-950/60 px-3 py-1.5 rounded-xl border border-gray-800">
            <span className="font-bold text-emerald-400">112 / 181</span> Unified Helplines
          </span>
          <span className="flex items-center gap-1 bg-gray-950/60 px-3 py-1.5 rounded-xl border border-gray-800">
            <span className="font-bold text-sky-400">7</span> Geo-Zones
          </span>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-gray-900/90 p-5 rounded-3xl border border-gray-800 shadow-xl space-y-4">
        {/* Search Input and State Selector */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {/* Search Box */}
          <div className="md:col-span-2 relative">
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search across all 36 States, UTs, or Hub Cities (e.g. Gangtok, Kochi, Jaipur, Leh)..."
              className="w-full pl-10 pr-10 py-3 rounded-2xl bg-gray-950 border border-gray-800 text-sm text-gray-100 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-rose-500/30 focus:border-rose-500"
            />
            <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-3.5" />
            {search && (
              <button
                type="button"
                onClick={() => setSearch("")}
                className="absolute right-3 top-3 text-gray-400 hover:text-gray-200"
                aria-label="Clear search"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* State Selector Dropdown */}
          <div className="relative">
            <select
              value={selectedState}
              onChange={(e) => setSelectedState(e.target.value)}
              className="w-full py-3 px-4 rounded-2xl bg-gray-950 border border-gray-800 text-sm text-gray-200 focus:outline-none focus:ring-2 focus:ring-rose-500/30 focus:border-rose-500 appearance-none cursor-pointer"
            >
              <option value="all">All States &amp; UTs ({availableStates.length})</option>
              {availableStates.map((st) => (
                <option key={st.code} value={st.name}>
                  {st.name} ({st.type === "union_territory" ? "UT" : "State"})
                </option>
              ))}
            </select>
            <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4 text-gray-400">
              <Filter className="w-4 h-4" />
            </div>
          </div>
        </div>

        {/* Region Filter Pills */}
        <div className="space-y-2 pt-2 border-t border-gray-800/80">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-gray-400 uppercase tracking-wider">
              Filter By Geographic Region:
            </span>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={handleResetFilters}
                className="text-xs font-semibold text-rose-400 hover:text-rose-300 flex items-center gap-1"
              >
                <X className="w-3.5 h-3.5" /> Reset Filters
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {REGIONS_LIST.map((region) => (
              <button
                key={region}
                type="button"
                onClick={() => handleRegionSelect(region)}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all duration-200 ${
                  selectedRegion === region
                    ? "bg-rose-600 text-white shadow-lg shadow-rose-900/30 font-bold"
                    : "bg-gray-950 text-gray-300 hover:bg-gray-800 border border-gray-800/80"
                }`}
              >
                {region}
              </button>
            ))}
          </div>
        </div>

        {/* Results Counter Bar */}
        <div className="flex items-center justify-between pt-2 text-xs text-gray-400 border-t border-gray-800/60">
          <span>
            Showing <strong className="text-gray-200 font-bold">{destinations.length}</strong> of{" "}
            <strong className="text-gray-200 font-bold">36</strong> Indian travel dossiers
          </span>
          {selectedState !== "all" && (
            <span className="text-rose-300 font-medium">Filtered by: {selectedState}</span>
          )}
        </div>
      </div>

      {/* Loading Skeleton */}
      {isLoading && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div
              key={i}
              className="bg-gray-900 rounded-3xl border border-gray-800 p-6 animate-pulse space-y-4"
            >
              <div className="h-4 bg-gray-800 rounded w-1/3"></div>
              <div className="h-6 bg-gray-800 rounded w-2/3"></div>
              <div className="h-16 bg-gray-950 rounded"></div>
              <div className="h-10 bg-gray-950 rounded"></div>
            </div>
          ))}
        </div>
      )}

      {/* Destination Grid */}
      {!isLoading && destinations.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {destinations.map((dest) => (
            <DestinationCard key={dest.id} destination={dest} />
          ))}
        </div>
      )}

      {/* Empty State */}
      {!isLoading && destinations.length === 0 && (
        <div className="bg-gray-900/80 border border-gray-800 rounded-3xl p-12 text-center max-w-lg mx-auto shadow-xl">
          <span className="text-4xl mb-3 block">📍</span>
          <h3 className="text-lg font-bold text-white mb-1">
            No Destinations Found
          </h3>
          <p className="text-sm text-gray-400 mb-5 leading-relaxed">
            We couldn't find any destinations matching your filter criteria. Try resetting your search or exploring other regions.
          </p>
          <button
            type="button"
            onClick={handleResetFilters}
            className="px-5 py-2.5 text-xs font-bold text-white bg-rose-600 hover:bg-rose-500 rounded-xl transition shadow-lg shadow-rose-900/30"
          >
            Reset All Filters
          </button>
        </div>
      )}
    </div>
  );
}
