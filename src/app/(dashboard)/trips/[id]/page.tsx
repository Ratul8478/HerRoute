"use client";

import React, { useState, useEffect, use } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getTripById, updateTripStatus, deleteTripStop } from "@/features/trips/actions";
import { TripTimeline } from "@/features/trips/components/TripTimeline";
import { AddStopModal } from "@/features/trips/components/AddStopModal";
import { ShareTripModal } from "@/features/trips/components/ShareTripModal";
import type { Trip, TripStop } from "@/features/trips/types";
import type { TripStatus } from "@/types/database.types";
import { Calendar, MapPin, Share2, Plus, ArrowLeft, RefreshCw } from "lucide-react";

interface TripDetailPageProps {
  params: Promise<{ id: string }>;
}

export default function TripDetailPage({ params }: TripDetailPageProps) {
  const { id } = use(params);
  const [trip, setTrip] = useState<Trip | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isAddStopOpen, setIsAddStopOpen] = useState(false);
  const [isShareOpen, setIsShareOpen] = useState(false);
  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);

  useEffect(() => {
    let isMounted = true;
    getTripById(id).then((res) => {
      if (isMounted && res.success && res.data) setTrip(res.data);
      if (isMounted) setIsLoading(false);
    });
    return () => {
      isMounted = false;
    };
  }, [id]);

  if (!isLoading && !trip) {
    notFound();
  }

  const handleStatusChange = async (newStatus: TripStatus) => {
    if (!trip) return;
    setIsUpdatingStatus(true);
    const res = await updateTripStatus(trip.id, { status: newStatus });
    setIsUpdatingStatus(false);
    if (res.success) setTrip((prev) => (prev ? { ...prev, status: newStatus } : null));
  };

  const handleStopAdded = (newStop: TripStop) => {
    setTrip((prev) => (prev ? { ...prev, stops: [...prev.stops, newStop] } : null));
  };

  const handleDeleteStop = async (stopId: string) => {
    const res = await deleteTripStop(stopId);
    if (res.success) {
      setTrip((prev) =>
        prev ? { ...prev, stops: prev.stops.filter((s) => s.id !== stopId) } : null
      );
    }
  };

  const formatDate = (dateStr: string) => {
    try {
      return new Date(dateStr).toLocaleDateString("en-IN", {
        month: "short",
        day: "numeric",
        year: "numeric",
      });
    } catch {
      return dateStr;
    }
  };

  if (isLoading || !trip) {
    return (
      <div className="py-14 text-center text-[#5E554A] text-[13px] flex flex-col items-center gap-2">
        <RefreshCw className="w-5 h-5 text-[#2B4C8C] animate-spin" strokeWidth={1.5} />
        <span>Loading itinerary</span>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <Link
          href="/trips"
          className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#1E3A6E] hover:text-[#0E4D52] transition-[color] duration-150"
        >
          <ArrowLeft className="w-4 h-4" strokeWidth={1.6} />
          <span>Back to journeys</span>
        </Link>
      </div>

      <div className="bg-[#FFFFFF] rounded-[16px] border border-[rgba(31,27,22,0.09)] border-t-[3px] border-t-[#2B4C8C] p-6 shadow-[0_2px_8px_rgba(31,27,22,0.04)]">
        <div className="flex flex-col md:flex-row md:items-start justify-between gap-5 pb-5 border-b border-[rgba(31,27,22,0.08)]">
          <div>
            <div className="flex items-center gap-2 text-[12.5px] text-[#6E655A] mb-1.5">
              <span className="inline-flex items-center gap-1 text-[#1E3A6E] bg-[#EAEFFA] px-2.5 py-0.5 rounded-full font-semibold">
                <MapPin className="w-3.5 h-3.5" strokeWidth={1.6} />
                {trip.destinationName || "India route"}
              </span>
              <span>·</span>
              <span className="font-mono text-[11.5px] tabular-nums">
                Created {new Date(trip.createdAt).toLocaleDateString("en-IN")}
              </span>
            </div>

            <h1 className="font-display text-[30px] sm:text-[36px] font-normal leading-[1.12] tracking-[-0.02em] text-[#1F1B16]">
              {trip.title}
            </h1>

            <div className="flex items-center gap-2 font-mono text-[13px] text-[#5E554A] mt-2 tabular-nums">
              <Calendar className="w-4 h-4 text-[#2B4C8C]" strokeWidth={1.5} />
              <span>
                {formatDate(trip.startDate)} – {formatDate(trip.endDate)}
              </span>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 shrink-0">
            <select
              value={trip.status}
              disabled={isUpdatingStatus}
              onChange={(e) => handleStatusChange(e.target.value as TripStatus)}
              aria-label="Update journey status"
              className="h-9 px-3 rounded-[8px] border border-[#2B4C8C]/25 text-[13px] font-semibold bg-[#EAEFFA] text-[#1E3A6E] focus:outline-none focus:border-[#2B4C8C] cursor-pointer disabled:opacity-50"
            >
              <option value="planned">Status: Planned</option>
              <option value="active">Status: Active</option>
              <option value="completed">Status: Completed</option>
              <option value="cancelled">Status: Cancelled</option>
            </select>

            <button
              onClick={() => setIsShareOpen(true)}
              type="button"
              className="h-9 px-4 rounded-[8px] bg-[#D97706] hover:bg-[#B45309] text-[#FFFFFF] text-[13px] font-medium flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Share2 className="w-3.5 h-3.5" strokeWidth={1.6} />
              <span>Share link</span>
            </button>
          </div>
        </div>

        {trip.notes && (
          <div className="pt-5">
            <span className="text-[12px] font-semibold text-[#0E4D52] block mb-1.5">
              Stay &amp; transit notes
            </span>
            <p className="text-[14px] text-[#1F1B16] bg-[#FAF7F2] p-4 rounded-[10px] border border-[rgba(31,27,22,0.08)] leading-[1.6]">
              {trip.notes}
            </p>
          </div>
        )}
      </div>

      <div className="bg-[#FFFFFF] rounded-[16px] border border-[rgba(31,27,22,0.09)] border-t-[3px] border-t-[#0E4D52] p-6 shadow-[0_2px_8px_rgba(31,27,22,0.04)]">
        <div className="flex items-center justify-between gap-4 pb-5 border-b border-[rgba(31,27,22,0.08)] mb-5">
          <div>
            <h2 className="text-[18px] font-semibold text-[#1F1B16]">
              Itinerary stops &amp; milestones
            </h2>
            <p className="text-[13px] text-[#5E554A] mt-0.5">
              Visible on read-only share links for your safety circle
            </p>
          </div>

          <button
            onClick={() => setIsAddStopOpen(true)}
            type="button"
            className="h-9 px-3.5 rounded-[8px] bg-[#2B4C8C] hover:bg-[#1E3A6E] text-[#FFFFFF] text-[13px] font-medium flex items-center gap-1.5 cursor-pointer shrink-0"
          >
            <Plus className="w-4 h-4" strokeWidth={1.6} />
            <span>Add stop</span>
          </button>
        </div>

        <TripTimeline stops={trip.stops} onDeleteStop={handleDeleteStop} />
      </div>

      <AddStopModal
        isOpen={isAddStopOpen}
        tripId={trip.id}
        onClose={() => setIsAddStopOpen(false)}
        onStopAdded={handleStopAdded}
      />

      <ShareTripModal
        isOpen={isShareOpen}
        trip={trip}
        onClose={() => setIsShareOpen(false)}
      />
    </div>
  );
}
