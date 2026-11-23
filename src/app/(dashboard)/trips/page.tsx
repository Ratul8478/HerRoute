"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { getTrips } from "@/features/trips/actions";
import { TripCard } from "@/features/trips/components/TripCard";
import { ShareTripModal } from "@/features/trips/components/ShareTripModal";
import type { Trip } from "@/features/trips/types";
import { Plus, Compass, Calendar, ArrowRight } from "lucide-react";

export default function TripsPage() {
  const [trips, setTrips] = useState<Trip[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState<string>("all");
  const [selectedTripToShare, setSelectedTripToShare] = useState<Trip | null>(null);

  useEffect(() => {
    let isMounted = true;
    getTrips().then((res) => {
      if (isMounted && res.success && res.data) {
        setTrips(res.data);
      }
      if (isMounted) setIsLoading(false);
    });
    return () => {
      isMounted = false;
    };
  }, []);

  const filteredTrips = trips.filter((t) => {
    if (filterStatus === "all") return true;
    return t.status === filterStatus;
  });

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      {/* Header Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <span className="text-xs font-semibold text-terracotta uppercase tracking-wider">
            Traveler Itinerary Hub
          </span>
          <h1 className="text-3xl font-extrabold text-slate-900 mt-1">
            My Solo Travel Journeys
          </h1>
          <p className="text-sm text-slate-600 mt-1 max-w-xl leading-relaxed">
            Organize itinerary stops, schedule automatic check-in safety timers, and broadcast real-time progress to loved ones with secure read-only tracking links.
          </p>
        </div>

        <div>
          <Link
            href="/trips/new"
            className="w-full md:w-auto px-5 py-3 rounded-2xl bg-terracotta hover:bg-terracotta-dark text-white font-bold text-xs shadow-md transition-all flex items-center justify-center gap-2"
          >
            <Plus className="w-4 h-4" />
            <span>Plan New Journey</span>
          </Link>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-2 mb-6 border-b border-slate-200 pb-3">
        {[
          { label: "All Journeys", value: "all" },
          { label: "Active", value: "active" },
          { label: "Planned", value: "planned" },
          { label: "Completed", value: "completed" },
        ].map((tab) => (
          <button
            key={tab.value}
            type="button"
            onClick={() => setFilterStatus(tab.value)}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-colors ${
              filterStatus === tab.value
                ? "bg-slate-900 text-white shadow-sm"
                : "bg-slate-100 text-slate-600 hover:bg-slate-200"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Loading Skeleton */}
      {isLoading && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3].map((i) => (
            <div key={i} className="bg-white rounded-3xl border border-slate-200 p-6 animate-pulse space-y-4">
              <div className="h-4 bg-slate-200 rounded w-1/3"></div>
              <div className="h-6 bg-slate-200 rounded w-3/4"></div>
              <div className="h-16 bg-slate-100 rounded"></div>
            </div>
          ))}
        </div>
      )}

      {/* Trips Grid */}
      {!isLoading && filteredTrips.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredTrips.map((trip) => (
            <TripCard
              key={trip.id}
              trip={trip}
              onOpenShareModal={(t) => setSelectedTripToShare(t)}
            />
          ))}
        </div>
      )}

      {/* Empty State */}
      {!isLoading && filteredTrips.length === 0 && (
        <div className="bg-sand-light/50 border border-sand rounded-3xl p-12 text-center max-w-lg mx-auto">
          <div className="w-16 h-16 rounded-full bg-rose-100 text-terracotta flex items-center justify-center mx-auto mb-4">
            <Compass className="w-8 h-8" />
          </div>
          <h3 className="text-xl font-bold text-slate-900 mb-2">
            No Travel Journeys Found
          </h3>
          <p className="text-xs text-slate-600 mb-6 leading-relaxed">
            You don&apos;t have any {filterStatus !== "all" ? filterStatus : ""} journeys yet. Plan your next solo travel adventure with vetted stops and automated emergency escalation.
          </p>
          <Link
            href="/trips/new"
            className="px-6 py-3 rounded-2xl bg-terracotta hover:bg-terracotta-dark text-white font-bold text-xs shadow-md transition-all inline-flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            <span>Create First Journey</span>
          </Link>
        </div>
      )}

      {/* Share Trip Modal */}
      <ShareTripModal
        isOpen={Boolean(selectedTripToShare)}
        trip={selectedTripToShare}
        onClose={() => setSelectedTripToShare(null)}
      />
    </div>
  );
}
