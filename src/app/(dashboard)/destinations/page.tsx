"use client";

import React, { useState, useEffect } from "react";
import { getDestinations } from "@/features/destinations/actions";
import { DestinationCard } from "@/features/destinations/components/DestinationCard";
import type { DestinationSummary } from "@/features/destinations/types";

export default function DestinationsPage() {
  const [destinations, setDestinations] = useState<DestinationSummary[]>([]);
  const [search, setSearch] = useState<string>("");
  const [selectedState, setSelectedState] = useState<string>("all");
  const [isLoading, setIsLoading] = useState<boolean>(true);

  const states = [
    { label: "All States", value: "all" },
    { label: "Rajasthan", value: "Rajasthan" },
    { label: "Karnataka", value: "Karnataka" },
    { label: "Maharashtra", value: "Maharashtra" },
    { label: "Delhi NCR", value: "Delhi NCR" },
    { label: "Himachal Pradesh", value: "Himachal Pradesh" },
  ];

  useEffect(() => {
    let isMounted = true;
    setIsLoading(true);

    getDestinations(search, selectedState).then((result) => {
      if (isMounted && result.success && result.data) {
        setDestinations(result.data);
      }
      if (isMounted) setIsLoading(false);
    });

    return () => {
      isMounted = false;
    };
  }, [search, selectedState]);

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      {/* Header */}
      <div className="mb-8">
        <span className="text-xs font-semibold text-terracotta uppercase tracking-wider">
          Destination Intelligence
        </span>
        <h1 className="text-3xl font-extrabold text-slate-900 mt-1">
          Indian Solo Travel Safety Directory
        </h1>
        <p className="text-slate-600 mt-2 max-w-2xl text-sm leading-relaxed">
          Curated safety scores, verified women help desks, nighttime street lighting assessments, and reliable public transit corridors verified by local authorities and travelers.
        </p>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm mb-8 space-y-4">
        {/* Search Input */}
        <div className="relative">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by city (e.g. Jaipur, Bengaluru, Mumbai)..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-terracotta/20 focus:border-terracotta"
          />
          <svg
            className="w-5 h-5 text-slate-400 absolute left-3 top-3"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
            />
          </svg>
        </div>

        {/* State Filter Pills */}
        <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100">
          <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider mr-1">
            Filter by Region:
          </span>
          {states.map((st) => (
            <button
              key={st.value}
              type="button"
              onClick={() => setSelectedState(st.value)}
              className={`px-3 py-1 rounded-lg text-xs font-semibold transition-colors ${
                selectedState === st.value
                  ? "bg-slate-900 text-white shadow-sm"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200"
              }`}
            >
              {st.label}
            </button>
          ))}
        </div>
      </div>

      {/* Loading Skeleton */}
      {isLoading && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="bg-white rounded-2xl border border-slate-200 p-6 animate-pulse space-y-4"
            >
              <div className="h-4 bg-slate-200 rounded w-1/3"></div>
              <div className="h-6 bg-slate-200 rounded w-2/3"></div>
              <div className="h-16 bg-slate-100 rounded"></div>
              <div className="h-10 bg-slate-100 rounded"></div>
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
        <div className="bg-sand-light/50 border border-sand rounded-2xl p-12 text-center max-w-lg mx-auto">
          <span className="text-4xl mb-3 block">📍</span>
          <h3 className="text-lg font-bold text-slate-900 mb-1">
            No Destinations Found
          </h3>
          <p className="text-sm text-slate-600 mb-4">
            We couldn't find any destinations matching your search. Try resetting the filters or searching for another city.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearch("");
              setSelectedState("all");
            }}
            className="px-4 py-2 text-xs font-bold text-white bg-terracotta hover:bg-terracotta-dark rounded-xl transition-colors"
          >
            Reset Filters
          </button>
        </div>
      )}
    </div>
  );
}
