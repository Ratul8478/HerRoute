"use client";

import React, { useState } from "react";
import { addTripStop } from "../actions";
import type { TripStop } from "../types";
import { X, MapPin, AlertCircle } from "lucide-react";

interface AddStopModalProps {
  isOpen: boolean;
  tripId: string;
  onClose: () => void;
  onStopAdded: (stop: TripStop) => void;
}

export function AddStopModal({
  isOpen,
  tripId,
  onClose,
  onStopAdded,
}: AddStopModalProps) {
  const [name, setName] = useState("");
  const [arrivalTime, setArrivalTime] = useState("");
  const [departureTime, setDepartureTime] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError(null);

    const result = await addTripStop(tripId, {
      name,
      arrivalTime: arrivalTime || undefined,
      departureTime: departureTime || undefined,
    });

    setIsSubmitting(false);

    if (result.success && result.data) {
      onStopAdded(result.data);
      setName("");
      setArrivalTime("");
      setDepartureTime("");
      onClose();
    } else if (!result.success) {
      setError(result.error.message);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="add-stop-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in"
    >
      <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-200">
        <div className="flex items-center justify-between pb-4 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <span className="p-2 rounded-xl bg-rose-50 text-terracotta">
              <MapPin className="w-5 h-5" />
            </span>
            <h2 id="add-stop-modal-title" className="text-lg font-bold text-slate-900">
              Add Itinerary Stop
            </h2>
          </div>

          <button
            onClick={onClose}
            type="button"
            aria-label="Close modal"
            className="text-slate-400 hover:text-slate-600 p-1 rounded-full transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {error && (
          <div className="my-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4 mt-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
              Stop or Landmark Name
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Zostel Jaipur, MI Road"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-terracotta/20 focus:border-terracotta"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                Planned Arrival
              </label>
              <input
                type="text"
                value={arrivalTime}
                onChange={(e) => setArrivalTime(e.target.value)}
                placeholder="e.g. 14:00 (Day 1)"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-terracotta/20 focus:border-terracotta"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                Planned Departure
              </label>
              <input
                type="text"
                value={departureTime}
                onChange={(e) => setDepartureTime(e.target.value)}
                placeholder="e.g. 10:00 (Day 3)"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-terracotta/20 focus:border-terracotta"
              />
            </div>
          </div>

          <div className="pt-4 flex items-center justify-end gap-2 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-5 py-2.5 rounded-xl text-xs font-bold text-white bg-terracotta hover:bg-terracotta-dark shadow-md transition-all disabled:opacity-50"
            >
              {isSubmitting ? "Adding Stop..." : "Add to Itinerary"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
