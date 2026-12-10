"use client";

import React, { useState } from "react";
import { createCheckIn } from "../actions";
import type { CheckIn } from "../types";
import type { Trip } from "@/features/trips/types";
import { X, Clock, AlertCircle, Plus } from "lucide-react";

interface CreateCheckInModalProps {
  isOpen: boolean;
  trips: Trip[];
  onClose: () => void;
  onCheckInCreated: (checkIn: CheckIn) => void;
}

function toLocalDateTimeInput(date: Date): string {
  const offset = date.getTimezoneOffset() * 60000;
  return new Date(date.getTime() - offset).toISOString().slice(0, 16);
}

export function CreateCheckInModal({
  isOpen,
  trips,
  onClose,
  onCheckInCreated,
}: CreateCheckInModalProps) {
  const [tripId, setTripId] = useState(trips[0]?.id || "default-trip");
  const [scheduledFor, setScheduledFor] = useState(() =>
    toLocalDateTimeInput(new Date(Date.now() + 2 * 60 * 60 * 1000))
  );
  const [gracePeriodMinutes, setGracePeriodMinutes] = useState(15);
  const [note, setNote] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const applyPreset = (hoursFromNow: number) => {
    const target = new Date(Date.now() + hoursFromNow * 60 * 60 * 1000);
    setScheduledFor(toLocalDateTimeInput(target));
  };

  const applyTonight = () => {
    const target = new Date();
    target.setHours(21, 0, 0, 0);
    if (target.getTime() < Date.now()) {
      target.setDate(target.getDate() + 1);
    }
    setScheduledFor(toLocalDateTimeInput(target));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!scheduledFor) {
      setError("Please select a check-in time.");
      return;
    }

    const parsedDate = new Date(scheduledFor);
    if (Number.isNaN(parsedDate.getTime())) {
      setError("Please select a valid date and time.");
      return;
    }

    setIsSubmitting(true);
    try {
      const result = await createCheckIn({
        tripId: tripId || "default-trip",
        scheduledFor: parsedDate.toISOString(),
        gracePeriodMinutes,
        note: note.trim() || undefined,
      });

      if (!result.success) {
        setError(result.error?.message || "Could not schedule check-in.");
        return;
      }

      if (!result.data) {
        setError("Could not schedule check-in.");
        return;
      }

      onCheckInCreated(result.data);
      setNote("");
      onClose();
    } catch {
      setError("An unexpected error occurred. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#1F1B16]/45 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="create-checkin-modal-title"
    >
      <div className="bg-[#FFFFFF] border border-[rgba(31,27,22,0.12)] border-t-[3px] border-t-[#15803D] rounded-[16px] w-full max-w-md max-h-[calc(100dvh-2rem)] overflow-y-auto shadow-[0_20px_50px_-16px_rgba(31,27,22,0.24)] overflow-x-hidden">
        <div className="px-6 py-4 border-b border-[#15803D]/15 flex items-center justify-between bg-[#E7F7EE]/65">
          <div className="flex items-center gap-2.5">
            <span className="w-8 h-8 rounded-[8px] bg-[#E7F7EE] border border-[#15803D]/25 flex items-center justify-center text-[#15803D]">
              <Clock className="w-4 h-4" strokeWidth={1.6} />
            </span>
            <div>
              <h2
                id="create-checkin-modal-title"
                className="text-base font-semibold text-[#1F1B16]"
              >
                Schedule safety check-in
              </h2>
              <p className="text-xs text-[#5E554A]">
                Alert contacts automatically if missed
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
              htmlFor="checkin-trip"
              className="block text-[13px] font-semibold text-[#1F1B16] mb-1.5"
            >
              Associated itinerary
            </label>
            <select
              id="checkin-trip"
              value={tripId}
              onChange={(e) => setTripId(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-[8px] border border-[rgba(31,27,22,0.14)] bg-[#FAF7F2] text-[#1F1B16] text-sm focus:outline-none focus:border-[#15803D] focus:bg-[#FFFFFF] transition-colors"
            >
              {trips.length > 0 ? (
                trips.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.title}{t.destinationName ? ` (${t.destinationName})` : ""}
                  </option>
                ))
              ) : (
                <option value="default-trip">Solo transit & personal routine</option>
              )}
            </select>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label
                htmlFor="checkin-time"
                className="block text-[13px] font-semibold text-[#1F1B16]"
              >
                Check-in time
              </label>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => applyPreset(1)}
                  className="px-2 py-0.5 rounded-[6px] bg-[#E7F7EE] hover:bg-[#D2F0DF] text-[11px] font-mono font-semibold text-[#115E31] transition-colors cursor-pointer"
                >
                  +1h
                </button>
                <button
                  type="button"
                  onClick={() => applyPreset(3)}
                  className="px-2 py-0.5 rounded-[6px] bg-[#E7F7EE] hover:bg-[#D2F0DF] text-[11px] font-mono font-semibold text-[#115E31] transition-colors cursor-pointer"
                >
                  +3h
                </button>
                <button
                  type="button"
                  onClick={applyTonight}
                  className="px-2 py-0.5 rounded-[6px] bg-[#EAEFFA] hover:bg-[#DBE5F7] text-[11px] font-semibold text-[#1E3A6E] transition-colors cursor-pointer"
                >
                  21:00
                </button>
              </div>
            </div>
            <input
              id="checkin-time"
              type="datetime-local"
              value={scheduledFor}
              onChange={(e) => setScheduledFor(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-[8px] border border-[rgba(31,27,22,0.14)] bg-[#FAF7F2] text-[#1F1B16] text-sm font-mono tabular-nums focus:outline-none focus:border-[#15803D] focus:bg-[#FFFFFF] transition-colors"
              required
            />
          </div>

          <div>
            <label
              htmlFor="checkin-grace"
              className="block text-[13px] font-semibold text-[#1F1B16] mb-1.5"
            >
              Escalation grace buffer
            </label>
            <select
              id="checkin-grace"
              value={gracePeriodMinutes}
              onChange={(e) => setGracePeriodMinutes(Number(e.target.value))}
              className="w-full px-3.5 py-2.5 rounded-[8px] border border-[rgba(31,27,22,0.14)] bg-[#FAF7F2] text-[#1F1B16] text-sm focus:outline-none focus:border-[#15803D] focus:bg-[#FFFFFF] transition-colors"
            >
              <option value={15}>15 minutes grace (recommended at night)</option>
              <option value={30}>30 minutes grace</option>
              <option value={60}>60 minutes grace</option>
            </select>
          </div>

          <div>
            <label
              htmlFor="checkin-note"
              className="block text-[13px] font-semibold text-[#1F1B16] mb-1.5"
            >
              Context note <span className="text-[#6E655A] font-normal">(optional)</span>
            </label>
            <input
              id="checkin-note"
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="e.g. Boarded Jaipur sleeper coach, arriving 06:30"
              className="w-full px-3.5 py-2.5 rounded-[8px] border border-[rgba(31,27,22,0.14)] bg-[#FAF7F2] text-[#1F1B16] text-sm placeholder:text-[#6E655A] focus:outline-none focus:border-[#15803D] focus:bg-[#FFFFFF] transition-colors"
            />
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
              className="px-4 py-2 rounded-[8px] bg-[#15803D] hover:bg-[#115E31] text-[#FFFFFF] text-sm font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50"
            >
              <Plus className="w-4 h-4" strokeWidth={1.6} />
              <span>{isSubmitting ? "Scheduling..." : "Schedule check-in"}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
