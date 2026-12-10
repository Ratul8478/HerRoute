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
    setError(null);

    if (!name.trim()) {
      setError("Stop name or waypoint location is required.");
      return;
    }

    setIsSubmitting(true);
    try {
      const result = await addTripStop(tripId, {
        name: name.trim(),
        arrivalTime: arrivalTime.trim() || undefined,
        departureTime: departureTime.trim() || undefined,
      });

      if (!result.success) {
        setError(result.error?.message || "Unable to add waypoint to itinerary.");
        return;
      }

      if (!result.data) {
        setError("Unable to add waypoint to itinerary.");
        return;
      }

      onStopAdded(result.data);
      setName("");
      setArrivalTime("");
      setDepartureTime("");
      onClose();
    } catch {
      setError("An unexpected error occurred while adding the stop.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#1F1B16]/45 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="add-stop-modal-title"
    >
      <div className="bg-[#FFFFFF] border border-[rgba(31,27,22,0.12)] border-t-[3px] border-t-[#2B4C8C] rounded-[16px] w-full max-w-md max-h-[calc(100dvh-2rem)] overflow-y-auto shadow-[0_20px_50px_-16px_rgba(31,27,22,0.24)] overflow-x-hidden">
        <div className="px-6 py-4 border-b border-[#2B4C8C]/15 flex items-center justify-between bg-[#EAEFFA]/70">
          <div className="flex items-center gap-2.5">
            <span className="w-8 h-8 rounded-[8px] bg-[#EAEFFA] border border-[#2B4C8C]/25 flex items-center justify-center text-[#2B4C8C]">
              <MapPin className="w-4 h-4" strokeWidth={1.6} />
            </span>
            <div>
              <h2
                id="add-stop-modal-title"
                className="text-base font-semibold text-[#1F1B16]"
              >
                Add itinerary stop
              </h2>
              <p className="text-xs text-[#5E554A]">
                Log stays, railway stations, or transfer hubs
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="w-8 h-8 rounded-[8px] flex items-center justify-center text-[#6E655A] hover:text-[#1F1B16] hover:bg-[#FFFFFF] transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" strokeWidth={1.5} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {error && (
            <div className="p-3 rounded-[8px] bg-[#FDECEC] border border-[#D9382E]/30 flex items-start gap-2.5 text-xs text-[#9B271F]">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" strokeWidth={1.5} />
              <span>{error}</span>
            </div>
          )}

          <div>
            <label
              htmlFor="stop-name"
              className="block text-[13px] font-semibold text-[#1F1B16] mb-1.5"
            >
              Location or stop name
            </label>
            <input
              id="stop-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Howrah Junction Railway Station, Kolkata"
              className="w-full px-3.5 py-2.5 rounded-[8px] border border-[rgba(31,27,22,0.14)] bg-[#FAF7F2] text-[#1F1B16] text-sm placeholder:text-[#6E655A] focus:outline-none focus:border-[#2B4C8C] focus:bg-[#FFFFFF] transition-colors"
              required
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label
                htmlFor="stop-arrival"
                className="block text-[13px] font-semibold text-[#1F1B16] mb-1.5"
              >
                Arrival <span className="text-[#6E655A] font-normal">(optional)</span>
              </label>
              <input
                id="stop-arrival"
                type="datetime-local"
                value={arrivalTime}
                onChange={(e) => setArrivalTime(e.target.value)}
                className="w-full px-3 py-2.5 rounded-[8px] border border-[rgba(31,27,22,0.14)] bg-[#FAF7F2] text-[#1F1B16] text-xs font-mono tabular-nums focus:outline-none focus:border-[#2B4C8C] focus:bg-[#FFFFFF] transition-colors"
              />
            </div>

            <div>
              <label
                htmlFor="stop-departure"
                className="block text-[13px] font-semibold text-[#1F1B16] mb-1.5"
              >
                Departure <span className="text-[#6E655A] font-normal">(optional)</span>
              </label>
              <input
                id="stop-departure"
                type="datetime-local"
                value={departureTime}
                onChange={(e) => setDepartureTime(e.target.value)}
                className="w-full px-3 py-2.5 rounded-[8px] border border-[rgba(31,27,22,0.14)] bg-[#FAF7F2] text-[#1F1B16] text-xs font-mono tabular-nums focus:outline-none focus:border-[#2B4C8C] focus:bg-[#FFFFFF] transition-colors"
              />
            </div>
          </div>

          <div className="pt-2 flex items-center justify-end gap-2.5 border-t border-[rgba(31,27,22,0.08)]">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-[8px] bg-[#FAF7F2] hover:bg-[#F5EFE6] border border-[rgba(31,27,22,0.1)] text-[#1F1B16] text-sm font-medium transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-4 py-2 rounded-[8px] bg-[#2B4C8C] hover:bg-[#1E3A6E] text-[#FFFFFF] text-sm font-medium transition-colors cursor-pointer disabled:opacity-50"
            >
              {isSubmitting ? "Adding..." : "Add stop"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
