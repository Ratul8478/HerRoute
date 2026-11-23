"use client";

import React, { useState } from "react";
import type { TripStop } from "../types";
import { MapPin, Clock, Trash2 } from "lucide-react";

interface TripTimelineProps {
  stops: TripStop[];
  onDeleteStop: (stopId: string) => Promise<void>;
}

export function TripTimeline({ stops, onDeleteStop }: TripTimelineProps) {
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const handleDelete = async (stopId: string, name: string) => {
    if (confirm(`Remove stop "${name}" from itinerary?`)) {
      setDeletingId(stopId);
      await onDeleteStop(stopId);
      setDeletingId(null);
    }
  };

  if (stops.length === 0) {
    return (
      <div className="bg-sand-light/50 border border-dashed border-sand-dark rounded-2xl p-8 text-center">
        <span className="text-3xl mb-2 block">🗺️</span>
        <h4 className="text-sm font-bold text-slate-800">No Itinerary Stops Added</h4>
        <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
          Add hotels, train stations, or tourist stops so your emergency contacts and check-in timer can follow your progress.
        </p>
      </div>
    );
  }

  return (
    <div className="relative pl-6 space-y-6 before:absolute before:left-2.5 before:top-3 before:bottom-3 before:w-0.5 before:bg-slate-200">
      {stops.map((stop, idx) => (
        <div key={stop.id} className="relative flex items-start justify-between gap-4 group">
          {/* Timeline node */}
          <div className="absolute -left-6 top-1.5 w-5 h-5 rounded-full border-2 border-white bg-terracotta text-white flex items-center justify-center text-[10px] font-bold shadow-sm">
            {idx + 1}
          </div>

          <div className="bg-white border border-slate-200 rounded-2xl p-4 flex-1 shadow-sm hover:shadow transition-shadow">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h4 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-terracotta" />
                  <span>{stop.name}</span>
                </h4>

                <div className="flex flex-wrap items-center gap-3 mt-2 text-xs text-slate-500">
                  {stop.arrivalTime && (
                    <span className="flex items-center gap-1">
                      <Clock className="w-3 h-3 text-slate-400" />
                      Arrival: <strong className="text-slate-700">{stop.arrivalTime}</strong>
                    </span>
                  )}
                  {stop.departureTime && (
                    <span className="flex items-center gap-1">
                      <Clock className="w-3 h-3 text-slate-400" />
                      Departure: <strong className="text-slate-700">{stop.departureTime}</strong>
                    </span>
                  )}
                </div>
              </div>

              <button
                type="button"
                onClick={() => handleDelete(stop.id, stop.name)}
                disabled={deletingId === stop.id}
                aria-label={`Remove stop ${stop.name}`}
                className="text-slate-400 hover:text-rose-600 transition-colors p-1 rounded-lg disabled:opacity-50"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
