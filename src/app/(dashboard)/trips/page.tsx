"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { getTrips } from "@/features/trips/actions";
import { TripCard } from "@/features/trips/components/TripCard";
import { ShareTripModal } from "@/features/trips/components/ShareTripModal";
import type { Trip } from "@/features/trips/types";
import { Plus, Compass } from "lucide-react";

export default function TripsPage() {
  const [trips, setTrips] = useState<Trip[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState<string>("all");
  const [selectedTripToShare, setSelectedTripToShare] = useState<Trip | null>(null);

  useEffect(() => {
    let isMounted = true;
    getTrips().then((res) => {
      if (isMounted && res.success && res.data) setTrips(res.data);
      if (isMounted) setIsLoading(false);
    });
    return () => {
      isMounted = false;
    };
  }, []);

  const filteredTrips = trips.filter((t) =>
    filterStatus === "all" ? true : t.status === filterStatus
  );

  return (
    <div className="space-y-6">
      <header className="rounded-[16px] bg-[#1E3A6E] text-[#FFFFFF] p-6 sm:p-7 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-[0_8px_22px_rgba(30,58,110,0.2)]">
        <div>
          <p className="inline-block font-mono text-[12px] text-[#1E3A6E] bg-[#EAEFFA] px-2.5 py-1 rounded-[6px] mb-2 font-medium">
            Traveler itinerary log
          </p>
          <h1 className="font-display text-[32px] font-normal leading-[1.12] tracking-[-0.02em] text-[#FFFFFF]">
            My solo travel journeys
          </h1>
          <p className="text-[14px] text-[#D8E3F8] mt-1.5 max-w-2xl leading-[1.55]">
            Organize route stops, pair scheduled check-ins, and generate read-only tracking links for trusted family members.
          </p>
        </div>

        <Link
          href="/trips/new"
          className="h-10 px-4 rounded-[8px] bg-[#D97706] hover:bg-[#B45309] text-[#FFFFFF] font-medium text-[13.5px] inline-flex items-center justify-center gap-2 transition-[background-color] duration-150 shrink-0"
        >
          <Plus className="w-4 h-4" strokeWidth={1.7} />
          <span>Plan new journey</span>
        </Link>
      </header>

      <div className="flex items-center gap-2 border-b border-[rgba(31,27,22,0.08)] pb-3 overflow-x-auto">
        {[
          { label: "All journeys", value: "all" },
          { label: "Active", value: "active" },
          { label: "Planned", value: "planned" },
          { label: "Completed", value: "completed" },
        ].map((tab) => (
          <button
            key={tab.value}
            type="button"
            onClick={() => setFilterStatus(tab.value)}
            className={`h-8.5 px-3.5 rounded-[8px] border text-[13px] font-medium transition-[background-color,color] duration-150 cursor-pointer shrink-0 ${
              filterStatus === tab.value
                ? "bg-[#2B4C8C] text-[#FFFFFF] border-[#2B4C8C]"
                : "bg-[#EAEFFA] text-[#1E3A6E] border-[#2B4C8C]/20 hover:bg-[#DCE5F7]"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {isLoading && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {[1, 2, 3].map((i) => (
            <div key={i} className="bg-[#FDFBF7] rounded-[14px] border border-[rgba(31,27,22,0.08)] p-5 space-y-3">
              <div className="h-3.5 bg-[#EFE9DF] rounded-[4px] w-1/3" />
              <div className="h-5 bg-[#EFE9DF] rounded-[4px] w-3/4" />
              <div className="h-14 bg-[#EFE9DF]/70 rounded-[8px]" />
            </div>
          ))}
        </div>
      )}

      {!isLoading && filteredTrips.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredTrips.map((trip) => (
            <TripCard
              key={trip.id}
              trip={trip}
              onOpenShareModal={(t) => setSelectedTripToShare(t)}
            />
          ))}
        </div>
      )}

      {!isLoading && filteredTrips.length === 0 && (
        <div className="bg-[#FDFBF7] border border-[rgba(31,27,22,0.08)] rounded-[14px] p-10 text-center max-w-md mx-auto">
          <div className="w-10 h-10 rounded-[10px] bg-[#EFE9DF] text-[#99261E] flex items-center justify-center mx-auto mb-3">
            <Compass className="w-5 h-5" strokeWidth={1.5} />
          </div>
          <h3 className="text-[16px] font-medium text-[#1F1B16] mb-1">
            No journeys logged
          </h3>
          <p className="text-[13px] text-[#5E554A] mb-5 leading-[1.55]">
            Plan your next Indian itinerary with verified stops and scheduled safety confirmations.
          </p>
          <Link
            href="/trips/new"
            className="h-9 px-4 rounded-[8px] bg-[#B8332A] hover:bg-[#9B271F] text-[#FDFBF7] font-medium text-[13px] inline-flex items-center gap-2"
          >
            <Plus className="w-4 h-4" strokeWidth={1.5} />
            <span>Create first journey</span>
          </Link>
        </div>
      )}

      <ShareTripModal
        isOpen={Boolean(selectedTripToShare)}
        trip={selectedTripToShare}
        onClose={() => setSelectedTripToShare(null)}
      />
    </div>
  );
}
