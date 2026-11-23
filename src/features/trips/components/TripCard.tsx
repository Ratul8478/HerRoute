"use client";

import React from "react";
import Link from "next/link";
import type { Trip } from "../types";
import { Calendar, MapPin, Share2, ArrowRight } from "lucide-react";

interface TripCardProps {
  trip: Trip;
  onOpenShareModal: (trip: Trip) => void;
}

export function TripCard({ trip, onOpenShareModal }: TripCardProps) {
  const getStatusTheme = (status: Trip["status"]) => {
    switch (status) {
      case "active":
        return {
          bg: "bg-emerald-100 text-emerald-800 border-emerald-300",
          label: "Active Journey",
          dot: "bg-emerald-500 animate-pulse",
        };
      case "planned":
        return {
          bg: "bg-blue-100 text-blue-800 border-blue-300",
          label: "Upcoming Trip",
          dot: "bg-blue-500",
        };
      case "completed":
        return {
          bg: "bg-slate-100 text-slate-700 border-slate-300",
          label: "Completed",
          dot: "bg-slate-400",
        };
      case "cancelled":
        return {
          bg: "bg-rose-100 text-rose-800 border-rose-300",
          label: "Cancelled",
          dot: "bg-rose-500",
        };
    }
  };

  const statusTheme = getStatusTheme(trip.status);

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

  return (
    <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm hover:shadow-md transition-all flex flex-col justify-between">
      <div>
        {/* Header: Destination & Status */}
        <div className="flex items-start justify-between gap-3 mb-3">
          <div className="flex items-center gap-1.5 text-xs font-bold text-terracotta uppercase tracking-wider">
            <MapPin className="w-3.5 h-3.5" />
            <span>{trip.destinationName || "Custom Travel Route"}</span>
          </div>

          <span
            className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-bold border ${statusTheme.bg}`}
          >
            <span className={`w-1.5 h-1.5 rounded-full ${statusTheme.dot}`}></span>
            <span>{statusTheme.label}</span>
          </span>
        </div>

        {/* Title */}
        <h3 className="text-xl font-extrabold text-slate-900 leading-tight mb-2">
          {trip.title}
        </h3>

        {/* Date Range */}
        <div className="flex items-center gap-2 text-xs font-medium text-slate-600 mb-4">
          <Calendar className="w-4 h-4 text-slate-400" />
          <span>
            {formatDate(trip.startDate)} – {formatDate(trip.endDate)}
          </span>
        </div>

        {/* Stops preview */}
        <div className="bg-sand-light/40 border border-sand rounded-2xl p-3 mb-4">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 block mb-1">
            Itinerary Stops ({trip.stops.length})
          </span>
          {trip.stops.length > 0 ? (
            <p className="text-xs text-slate-700 line-clamp-1">
              {trip.stops.map((s) => s.name).join(" → ")}
            </p>
          ) : (
            <p className="text-xs text-slate-400 italic">No specific stops added yet.</p>
          )}
        </div>
      </div>

      {/* Footer: Share & View Links */}
      <div className="flex items-center justify-between pt-3 border-t border-slate-100">
        <button
          onClick={() => onOpenShareModal(trip)}
          type="button"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 hover:text-terracotta transition-colors"
        >
          <Share2 className="w-3.5 h-3.5" />
          <span>Share with Family</span>
        </button>

        <Link
          href={`/trips/${trip.id}`}
          className="inline-flex items-center gap-1 text-xs font-bold text-terracotta hover:text-terracotta-dark group"
        >
          <span>Manage Itinerary</span>
          <ArrowRight className="w-4 h-4 transform group-hover:translate-x-0.5 transition-transform" />
        </Link>
      </div>
    </div>
  );
}
