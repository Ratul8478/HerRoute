"use client";

import React, { useState } from "react";
import type { TripStop } from "../types";
import { MapPin, Clock, Trash2, Compass } from "lucide-react";

interface TripTimelineProps {
  stops: TripStop[];
  onDeleteStop: (stopId: string) => Promise<void>;
}

function formatStopTime(iso?: string | null) {
  if (!iso) return null;
  try {
    return new Date(iso).toLocaleString("en-IN", {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return iso;
  }
}

export function TripTimeline({ stops, onDeleteStop }: TripTimelineProps) {
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const handleDelete = async (stop: TripStop) => {
    if (!confirm(`Remove "${stop.name}" from your itinerary stops?`)) return;
    setDeletingId(stop.id);
    try {
      await onDeleteStop(stop.id);
    } finally {
      setDeletingId(null);
    }
  };

  if (stops.length === 0) {
    return (
      <div className="text-center py-12 px-4 rounded-[12px] border border-dashed border-[#0F6D72]/30 bg-[#E6F4F4]/45">
        <span className="w-10 h-10 rounded-[10px] bg-[#E6F4F4] border border-[#0F6D72]/25 inline-flex items-center justify-center text-[#0E4D52] mb-3">
          <Compass className="w-5 h-5" strokeWidth={1.6} />
        </span>
        <h3 className="text-sm font-semibold text-[#1F1B16] mb-1">
          No waypoints logged yet
        </h3>
        <p className="text-xs text-[#5E554A] max-w-sm mx-auto leading-relaxed">
          Add stays, railway junctions, or transit checkpoints so trusted contacts know where you plan to be at each stage.
        </p>
      </div>
    );
  }

  return (
    <div className="relative pl-6 space-y-4 before:content-[''] before:absolute before:left-[11px] before:top-3 before:bottom-3 before:w-[1.5px] before:bg-[#2B4C8C]/25">
      {stops.map((stop, index) => (
        <div key={stop.id} className="relative group">
          <span className="absolute -left-6 top-3.5 w-[22px] h-[22px] rounded-full bg-[#2B4C8C] text-[#FFFFFF] flex items-center justify-center text-[11px] font-mono tabular-nums font-semibold ring-4 ring-[#FFFFFF]">
            {index + 1}
          </span>

          <div className="p-4 rounded-[12px] border border-[rgba(31,27,22,0.09)] bg-[#FAF7F2] hover:border-[#2B4C8C]/35 transition-colors flex items-start justify-between gap-4">
            <div className="space-y-1.5 min-w-0">
              <div className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-[#2B4C8C] shrink-0" strokeWidth={1.6} />
                <h4 className="text-sm font-semibold text-[#1F1B16] truncate">
                  {stop.name}
                </h4>
              </div>

              {(stop.arrivalTime || stop.departureTime) && (
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#5E554A] font-mono tabular-nums pl-6">
                  {stop.arrivalTime && (
                    <span className="inline-flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5 text-[#15803D]" strokeWidth={1.5} />
                      Arr: {formatStopTime(stop.arrivalTime)}
                    </span>
                  )}
                  {stop.departureTime && (
                    <span className="inline-flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5 text-[#0E4D52]" strokeWidth={1.5} />
                      Dep: {formatStopTime(stop.departureTime)}
                    </span>
                  )}
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={() => handleDelete(stop)}
              disabled={deletingId === stop.id}
              aria-label={`Remove stop ${stop.name}`}
              className="p-1.5 rounded-[8px] text-[#6E655A] hover:text-[#DC2626] hover:bg-[#DC2626]/[0.08] transition-colors cursor-pointer disabled:opacity-50"
            >
              <Trash2 className="w-4 h-4" strokeWidth={1.5} />
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}
