"use client";

import React, { useState } from "react";
import { createCheckIn } from "../actions";
import type { CheckIn } from "../types";
import type { Trip } from "@/features/trips/types";
import { X, Clock, Calendar, AlertCircle, Plus } from "lucide-react";

interface CreateCheckInModalProps {
  isOpen: boolean;
  trips: Trip[];
  onClose: () => void;
  onCheckInCreated: (checkIn: CheckIn) => void;
}

export function CreateCheckInModal({
  isOpen,
  trips,
  onClose,
  onCheckInCreated,
}: CreateCheckInModalProps) {
  // Default to 2 hours from now formatted for datetime-local input
  const defaultDate = new Date(Date.now() + 2 * 60 * 60 * 1000)
    .toISOString()
    .slice(0, 16);

  const [tripId, setTripId] = useState(trips[0]?.id || "default-trip");
  const [scheduledFor, setScheduledFor] = useState(defaultDate);
  const [gracePeriodMinutes, setGracePeriodMinutes] = useState(30);
  const [note, setNote] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const applyPreset = (hoursOffset: number) => {
    const target = new Date(Date.now() + hoursOffset * 60 * 60 * 1000)
      .toISOString()
      .slice(0, 16);
    setScheduledFor(target);
  };

  const applyTonight = () => {
    const tonight = new Date();
    tonight.setHours(21, 0, 0, 0);
    if (tonight.getTime() <= Date.now()) {
      tonight.setDate(tonight.getDate() + 1);
    }
    setScheduledFor(tonight.toISOString().slice(0, 16));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError(null);

    // Convert local datetime-local to ISO string
    const isoString = new Date(scheduledFor).toISOString();

    const result = await createCheckIn({
      tripId: tripId || (trips[0]?.id ?? "default-trip"),
      scheduledFor: isoString,
      gracePeriodMinutes,
      note: note || undefined,
    });

    setIsSubmitting(false);

    if (result.success && result.data) {
      onCheckInCreated(result.data);
      setNote("");
      onClose();
    } else if (!result.success) {
      setError(result.error.message);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="create-checkin-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in"
    >
      <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-slate-200">
        <div className="flex items-center justify-between pb-4 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <span className="p-2 rounded-xl bg-rose-50 text-terracotta">
              <Clock className="w-5 h-5" />
            </span>
            <div>
              <h2 id="create-checkin-modal-title" className="text-lg font-bold text-slate-900">
                Schedule Safety Check-In
              </h2>
              <p className="text-xs text-slate-500">Timer alerts contacts if you don&apos;t confirm safety</p>
            </div>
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
          {/* Preset Buttons */}
          <div>
            <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1.5">
              Quick Timing Presets
            </label>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => applyPreset(1)}
                className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-100 hover:bg-slate-200 text-slate-700 transition"
              >
                In 1 Hour
              </button>
              <button
                type="button"
                onClick={() => applyPreset(3)}
                className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-100 hover:bg-slate-200 text-slate-700 transition"
              >
                In 3 Hours
              </button>
              <button
                type="button"
                onClick={applyTonight}
                className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-100 hover:bg-slate-200 text-slate-700 transition"
              >
                Tonight 21:00
              </button>
            </div>
          </div>

          {/* Associated Journey */}
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
              Associated Journey
            </label>
            <select
              value={tripId}
              onChange={(e) => setTripId(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-terracotta/20 focus:border-terracotta bg-white"
            >
              {trips.length > 0 ? (
                trips.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.title} ({t.destinationName || "Route"})
                  </option>
                ))
              ) : (
                <option value="default-trip">Current Daily Solo Route</option>
              )}
            </select>
          </div>

          {/* Scheduled Date/Time */}
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
              Target Check-In Time
            </label>
            <input
              type="datetime-local"
              required
              value={scheduledFor}
              onChange={(e) => setScheduledFor(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-terracotta/20 focus:border-terracotta"
            />
          </div>

          {/* Grace Period */}
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
              Escalation Grace Period
            </label>
            <select
              value={gracePeriodMinutes}
              onChange={(e) => setGracePeriodMinutes(Number(e.target.value))}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-terracotta/20 focus:border-terracotta bg-white"
            >
              <option value={15}>15 Minutes (High Alert transit / late night)</option>
              <option value={30}>30 Minutes (Recommended standard)</option>
              <option value={60}>60 Minutes (Flexible schedule)</option>
            </select>
            <p className="text-[11px] text-slate-500 mt-1">
              If you don&apos;t tap &quot;I&apos;m Safe&quot; within this grace window after the target time, SMS alerts will be triggered.
            </p>
          </div>

          {/* Note */}
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
              Checkpoint Context <span className="text-slate-400 font-normal">(Optional)</span>
            </label>
            <input
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="e.g. Taking metro to Indiranagar, expected home by 21:00"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-terracotta/20 focus:border-terracotta"
            />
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
              {isSubmitting ? "Starting Timer..." : "Activate Check-In Timer"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
