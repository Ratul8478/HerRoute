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
          bg: "bg-[#E7F7EE] text-[#115E31] border-[#15803D]/25",
          topBorder: "border-t-[#15803D]",
          label: "Active",
          dot: "bg-[#15803D]",
        };
      case "planned":
        return {
          bg: "bg-[#EAEFFA] text-[#1E3A6E] border-[#2B4C8C]/25",
          topBorder: "border-t-[#2B4C8C]",
          label: "Planned",
          dot: "bg-[#2B4C8C]",
        };
      case "completed":
        return {
          bg: "bg-[#E6F4F4] text-[#0E4D52] border-[#0F6D72]/25",
          topBorder: "border-t-[#0E4D52]",
          label: "Completed",
          dot: "bg-[#0E4D52]",
        };
      case "cancelled":
        return {
          bg: "bg-[#FDECEC] text-[#9B271F] border-[#D9382E]/25",
          topBorder: "border-t-[#B8332A]",
          label: "Cancelled",
          dot: "bg-[#B8332A]",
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
    <div
      className={`bg-[#FFFFFF] hover:border-[rgba(31,27,22,0.18)] rounded-[14px] border border-[rgba(31,27,22,0.09)] border-t-[3px] ${statusTheme.topBorder} p-5 shadow-[0_2px_6px_rgba(31,27,22,0.04)] transition-[border-color,box-shadow] duration-150 flex flex-col justify-between`}
    >
      <div>
        <div className="flex items-start justify-between gap-2.5 mb-2.5">
          <div className="flex items-center gap-1.5 text-[12px] font-semibold text-[#1E3A6E] min-w-0">
            <MapPin className="w-3.5 h-3.5 shrink-0" strokeWidth={1.6} />
            <span className="truncate">{trip.destinationName || "Custom route"}</span>
          </div>

          <span
            className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11.5px] font-semibold border shrink-0 ${statusTheme.bg}`}
          >
            <span className={`w-1.5 h-1.5 rounded-full ${statusTheme.dot}`} aria-hidden="true" />
            <span>{statusTheme.label}</span>
          </span>
        </div>

        <h3 className="text-[18px] font-semibold text-[#1F1B16] leading-snug mb-2">
          {trip.title}
        </h3>

        <div className="flex items-center gap-2 font-mono text-[12px] text-[#5E554A] mb-4 tabular-nums">
          <Calendar className="w-3.5 h-3.5 text-[#2B4C8C]" strokeWidth={1.5} />
          <span>
            {formatDate(trip.startDate)} – {formatDate(trip.endDate)}
          </span>
        </div>

        <div className="bg-[#FAF7F2] border border-[rgba(31,27,22,0.08)] rounded-[8px] p-3 mb-4">
          <span className="font-mono text-[11.5px] font-medium text-[#0E4D52] block mb-0.5 tabular-nums">
            Stops ({trip.stops.length})
          </span>
          {trip.stops.length > 0 ? (
            <p className="text-[12.5px] text-[#1F1B16] line-clamp-1">
              {trip.stops.map((s) => s.name).join(" → ")}
            </p>
          ) : (
            <p className="text-[12.5px] text-[#6E655A]">No stops logged yet</p>
          )}
        </div>
      </div>

      <div className="flex items-center justify-between pt-3 border-t border-[rgba(31,27,22,0.08)]">
        <button
          onClick={() => onOpenShareModal(trip)}
          type="button"
          className="inline-flex items-center gap-1.5 text-[12.5px] font-medium text-[#5E554A] hover:text-[#0E4D52] cursor-pointer"
        >
          <Share2 className="w-3.5 h-3.5" strokeWidth={1.5} />
          <span>Share</span>
        </button>

        <Link
          href={`/trips/${trip.id}`}
          className="inline-flex items-center gap-1 text-[13px] font-semibold text-[#1E3A6E] hover:text-[#0E4D52] group"
        >
          <span>Manage itinerary</span>
          <ArrowRight
            className="w-3.5 h-3.5 transition-transform duration-150 group-hover:translate-x-0.5"
            strokeWidth={1.5}
          />
        </Link>
      </div>
    </div>
  );
}
