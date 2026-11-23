"use client";

import React, { useState, useEffect, use } from "react";
import Link from "next/link";
import { notFound, useRouter } from "next/navigation";
import { getTripById, updateTripStatus, deleteTripStop } from "@/features/trips/actions";
import { TripTimeline } from "@/features/trips/components/TripTimeline";
import { AddStopModal } from "@/features/trips/components/AddStopModal";
import { ShareTripModal } from "@/features/trips/components/ShareTripModal";
import type { Trip, TripStop } from "@/features/trips/types";
import type { TripStatus } from "@/types/database.types";
import {
  Calendar,
  MapPin,
  Share2,
  Plus,
  ArrowLeft,
  CheckCircle2,
  Clock,
  Shield,
} from "lucide-react";

interface TripDetailPageProps {
  params: Promise<{ id: string }>;
}

export default function TripDetailPage({ params }: TripDetailPageProps) {
  const { id } = use(params);
  const router = useRouter();

  const [trip, setTrip] = useState<Trip | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isAddStopOpen, setIsAddStopOpen] = useState(false);
  const [isShareOpen, setIsShareOpen] = useState(false);
  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);

  useEffect(() => {
    let isMounted = true;
    getTripById(id).then((res) => {
      if (isMounted && res.success && res.data) {
        setTrip(res.data);
      }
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
    if (res.success) {
      setTrip((prev) => (prev ? { ...prev, status: newStatus } : null));
    }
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
      <div className="max-w-4xl mx-auto px-4 py-12 text-center">
        <div className="w-8 h-8 border-3 border-terracotta border-t-transparent rounded-full animate-spin mx-auto mb-3"></div>
        <p className="text-xs font-semibold text-slate-500">Loading Journey Itinerary...</p>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      {/* Back button */}
      <div className="mb-6">
        <Link
          href="/trips"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-800 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to All Journeys</span>
        </Link>
      </div>

      {/* Main Header Banner */}
      <div className="bg-white rounded-3xl border border-slate-200 p-8 shadow-sm mb-8">
        <div className="flex flex-col md:flex-row md:items-start justify-between gap-6 pb-6 border-b border-slate-100">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="text-xs font-bold text-terracotta uppercase tracking-wider flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5" />
                {trip.destinationName || "India Route"}
              </span>
              <span>•</span>
              <span className="text-xs font-medium text-slate-500">
                Created {new Date(trip.createdAt).toLocaleDateString("en-IN")}
              </span>
            </div>

            <h1 className="text-3xl font-black text-slate-900 leading-tight">
              {trip.title}
            </h1>

            <div className="flex items-center gap-2 text-sm font-semibold text-slate-600 mt-2">
              <Calendar className="w-4 h-4 text-slate-400" />
              <span>
                {formatDate(trip.startDate)} – {formatDate(trip.endDate)}
              </span>
            </div>
          </div>

          {/* Action Deck: Status + Share */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <select
              value={trip.status}
              disabled={isUpdatingStatus}
              onChange={(e) => handleStatusChange(e.target.value as TripStatus)}
              className="px-4 py-2.5 rounded-xl border border-slate-200 text-xs font-bold bg-slate-50 text-slate-800 focus:outline-none focus:ring-2 focus:ring-terracotta/20 cursor-pointer disabled:opacity-50"
            >
              <option value="planned">Status: Planned</option>
              <option value="active">Status: Active</option>
              <option value="completed">Status: Completed</option>
              <option value="cancelled">Status: Cancelled</option>
            </select>

            <button
              onClick={() => setIsShareOpen(true)}
              type="button"
              className="px-4 py-2.5 rounded-xl bg-terracotta hover:bg-terracotta-dark text-white text-xs font-bold transition flex items-center justify-center gap-1.5 shadow-sm"
            >
              <Share2 className="w-4 h-4" />
              <span>Share with Loved Ones</span>
            </button>
          </div>
        </div>

        {/* Accommodation / Notes snippet */}
        {trip.notes && (
          <div className="pt-6">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400 block mb-1">
              Accommodation & Route Notes
            </span>
            <p className="text-sm text-slate-700 bg-sand-light/50 p-4 rounded-2xl border border-sand leading-relaxed">
              {trip.notes}
            </p>
          </div>
        )}
      </div>

      {/* Itinerary Stops Section */}
      <div className="bg-white rounded-3xl border border-slate-200 p-8 shadow-sm">
        <div className="flex items-center justify-between pb-6 border-b border-slate-100 mb-6">
          <div>
            <h2 className="text-xl font-bold text-slate-900">
              Itinerary Stops & Safety Milestones
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Stops are automatically shared with your safety circle.
            </p>
          </div>

          <button
            onClick={() => setIsAddStopOpen(true)}
            type="button"
            className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold transition flex items-center gap-1.5 shadow-sm"
          >
            <Plus className="w-4 h-4" />
            <span>Add Stop</span>
          </button>
        </div>

        <TripTimeline stops={trip.stops} onDeleteStop={handleDeleteStop} />
      </div>

      {/* Modals */}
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
