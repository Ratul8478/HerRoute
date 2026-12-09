"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createTrip } from "@/features/trips/actions";
import { CURATED_DESTINATIONS } from "@/features/destinations/seedData";
import { Compass, ArrowLeft, AlertCircle } from "lucide-react";

export default function NewTripPage() {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [destinationId, setDestinationId] = useState(CURATED_DESTINATIONS[0].id);
  const [startDate, setStartDate] = useState(new Date().toISOString().split("T")[0]);
  const [endDate, setEndDate] = useState(
    new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString().split("T")[0]
  );
  const [notes, setNotes] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError(null);

    const result = await createTrip({
      title,
      destinationId,
      startDate,
      endDate,
      notes: notes || undefined,
    });

    setIsSubmitting(false);

    if (result.success && result.data) {
      router.push(`/trips/${result.data.id}`);
    } else if (!result.success) {
      setError(result.error.message);
    }
  };

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <Link
          href="/trips"
          className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#1E3A6E] hover:text-[#0E4D52] transition-[color] duration-150"
        >
          <ArrowLeft className="w-4 h-4" strokeWidth={1.6} />
          <span>Back to journeys</span>
        </Link>
      </div>

      <div className="bg-[#FFFFFF] rounded-[16px] border border-[rgba(31,27,22,0.09)] border-t-[3px] border-t-[#2B4C8C] p-6 sm:p-7 shadow-[0_2px_8px_rgba(31,27,22,0.04)]">
        <div className="flex items-start gap-3 pb-5 border-b border-[rgba(31,27,22,0.08)] mb-6">
          <div className="w-10 h-10 rounded-[10px] bg-[#EAEFFA] text-[#2B4C8C] flex items-center justify-center shrink-0">
            <Compass className="w-5 h-5" strokeWidth={1.6} />
          </div>
          <div>
            <h1 className="font-display text-[26px] font-normal leading-[1.15] text-[#1F1B16]">
              Plan a solo journey
            </h1>
            <p className="text-[13.5px] text-[#5E554A] mt-0.5">
              Connect itinerary dates with local Indian destination dossiers and check-in alerts
            </p>
          </div>
        </div>

        {error && (
          <div className="mb-5 p-3 rounded-[8px] bg-[#FDECEC] border border-[#D9382E]/30 text-[#9B271F] text-[13px] flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" strokeWidth={1.5} />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-[13px] font-semibold text-[#1F1B16] mb-1.5">
              Journey title
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Solo heritage & transit loop in Kolkata and Darjeeling"
              className="w-full h-10 px-3.5 rounded-[8px] bg-[#FAF7F2] border border-[rgba(31,27,22,0.14)] text-[14px] text-[#1F1B16] placeholder-[#6E655A] focus:outline-none focus:bg-[#FFFFFF] focus:border-[#2B4C8C]"
            />
          </div>

          <div>
            <label className="block text-[13px] font-semibold text-[#1F1B16] mb-1.5">
              Primary destination (India)
            </label>
            <select
              value={destinationId}
              onChange={(e) => setDestinationId(e.target.value)}
              className="w-full h-10 px-3.5 rounded-[8px] bg-[#FAF7F2] border border-[rgba(31,27,22,0.14)] text-[14px] text-[#1F1B16] focus:outline-none focus:bg-[#FFFFFF] focus:border-[#2B4C8C]"
            >
              {CURATED_DESTINATIONS.map((dest) => (
                <option key={dest.id} value={dest.id}>
                  {dest.name}, {dest.state} ({dest.safetyScore}/10)
                </option>
              ))}
            </select>
            <p className="text-[12px] text-[#6E655A] mt-1">
              Links verified police stations, 24/7 hospitals, and state helplines to your trip sheet.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-[13px] font-semibold text-[#1F1B16] mb-1.5">
                Start date
              </label>
              <input
                type="date"
                required
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full h-10 px-3.5 rounded-[8px] bg-[#FAF7F2] border border-[rgba(31,27,22,0.14)] font-mono text-[13.5px] text-[#1F1B16] focus:outline-none focus:bg-[#FFFFFF] focus:border-[#2B4C8C]"
              />
            </div>

            <div>
              <label className="block text-[13px] font-semibold text-[#1F1B16] mb-1.5">
                End date
              </label>
              <input
                type="date"
                required
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="w-full h-10 px-3.5 rounded-[8px] bg-[#FAF7F2] border border-[rgba(31,27,22,0.14)] font-mono text-[13.5px] text-[#1F1B16] focus:outline-none focus:bg-[#FFFFFF] focus:border-[#2B4C8C]"
              />
            </div>
          </div>

          <div>
            <label className="block text-[13px] font-semibold text-[#1F1B16] mb-1.5">
              Stay &amp; transit notes <span className="text-[#6E655A] font-normal">(optional)</span>
            </label>
            <textarea
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Guesthouse address, arrival train number, or local coordinator details"
              className="w-full p-3.5 rounded-[8px] bg-[#FAF7F2] border border-[rgba(31,27,22,0.14)] text-[13.5px] text-[#1F1B16] placeholder-[#6E655A] focus:outline-none focus:bg-[#FFFFFF] focus:border-[#2B4C8C] resize-none"
            />
          </div>

          <div className="pt-4 flex items-center justify-end gap-2.5 border-t border-[rgba(31,27,22,0.08)]">
            <Link
              href="/trips"
              className="h-9 px-4 rounded-[8px] text-[13px] font-medium text-[#5E554A] hover:text-[#1F1B16] inline-flex items-center"
            >
              Cancel
            </Link>
            <button
              type="submit"
              disabled={isSubmitting}
              className="h-9 px-4 rounded-[8px] text-[13.5px] font-medium text-[#FFFFFF] bg-[#2B4C8C] hover:bg-[#1E3A6E] transition-[background-color] duration-150 disabled:opacity-50 cursor-pointer"
            >
              {isSubmitting ? "Creating journey" : "Create journey"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
