import type { Metadata } from "next";
import React from "react";
import { notFound } from "next/navigation";
import { getSharedTripByToken } from "@/features/trips/actions";
import { BrandMark } from "@/components/layout/BrandMark";
import { Calendar, MapPin, PhoneCall, HeartHandshake } from "lucide-react";

export const metadata: Metadata = {
  title: "Shared Trip Itinerary — HerRoute",
  robots: { index: false, follow: false },
};

interface SharePageProps {
  params: Promise<{ token: string }>;
}

export default async function SharedTripPage({ params }: SharePageProps) {
  const { token } = await params;
  const result = await getSharedTripByToken(token);

  if (!result.success || !result.data) {
    notFound();
  }

  const trip = result.data;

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

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "active":
        return {
          bg: "bg-[#E7F7EE] text-[#115E31] border-[#15803D]/25",
          text: "Active travel journey",
          dot: "bg-[#15803D]",
        };
      case "planned":
        return {
          bg: "bg-[#EAEFFA] text-[#1E3A6E] border-[#2B4C8C]/25",
          text: "Upcoming itinerary",
          dot: "bg-[#2B4C8C]",
        };
      case "completed":
        return {
          bg: "bg-[#E6F4F4] text-[#0E4D52] border-[#0F6D72]/25",
          text: "Safely completed",
          dot: "bg-[#0E4D52]",
        };
      default:
        return {
          bg: "bg-[#FDECEC] text-[#9B271F] border-[#D9382E]/25",
          text: "Cancelled",
          dot: "bg-[#B8332A]",
        };
    }
  };

  const statusBadge = getStatusBadge(trip.status);

  return (
    <div className="min-h-screen bg-[#F5EFE6] text-[#1F1B16] pb-14">
      <div className="bg-[#0E4D52] border-b border-[#09363A] px-4 py-4">
        <div className="max-w-3xl mx-auto flex flex-wrap items-center justify-between gap-3">
          <BrandMark href="/" size="md" variant="onDark" />

          <span className="text-xs font-semibold text-[#115E31] bg-[#E7F7EE] px-3 py-1.5 rounded-full inline-flex items-center gap-1.5">
            <HeartHandshake className="w-3.5 h-3.5 text-[#15803D]" strokeWidth={1.6} />
            <span>Family &amp; trusted circle view</span>
          </span>
        </div>
      </div>

      <div className="max-w-3xl mx-auto space-y-6 pt-8 px-4">
        {/* Hero Itinerary Card */}
        <section className="bg-[#FFFFFF] rounded-[16px] border border-[rgba(31,27,22,0.09)] border-t-[3px] border-t-[#2B4C8C] p-6 sm:p-8 shadow-[0_2px_8px_rgba(31,27,22,0.04)]">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[rgba(31,27,22,0.08)]">
            <div>
              <span className="text-xs font-semibold text-[#1E3A6E] block mb-1">
                {trip.travelerDisplayName}&apos;s solo itinerary
              </span>
              <h1 className="font-display text-2xl sm:text-3xl font-normal text-[#1F1B16] tracking-[-0.02em] leading-tight">
                {trip.tripTitle}
              </h1>
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mt-2 text-xs text-[#5E554A]">
                <span className="inline-flex items-center gap-1.5 font-medium text-[#0E4D52]">
                  <MapPin className="w-3.5 h-3.5" strokeWidth={1.6} />
                  <span>
                    {trip.destinationName}, {trip.destinationState}
                  </span>
                </span>
                <span className="text-[#6E655A]">&middot;</span>
                <span className="inline-flex items-center gap-1.5 font-mono tabular-nums">
                  <Calendar className="w-3.5 h-3.5 text-[#2B4C8C]" strokeWidth={1.5} />
                  <span>
                    {formatDate(trip.startDate)} – {formatDate(trip.endDate)}
                  </span>
                </span>
              </div>
            </div>

            <span
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border self-start sm:self-auto shrink-0 ${statusBadge.bg}`}
            >
              <span className={`w-1.5 h-1.5 rounded-full ${statusBadge.dot}`} />
              <span>{statusBadge.text}</span>
            </span>
          </div>

          {trip.notes && (
            <div className="pt-5">
              <h2 className="text-xs font-semibold text-[#0E4D52] mb-1.5">
                Route &amp; accommodation notes
              </h2>
              <p className="text-sm text-[#1F1B16] bg-[#FAF7F2] p-4 rounded-[10px] border border-[rgba(31,27,22,0.08)] leading-relaxed">
                {trip.notes}
              </p>
            </div>
          )}
        </section>

        {/* Stops Timeline */}
        <section className="bg-[#FFFFFF] rounded-[16px] border border-[rgba(31,27,22,0.09)] border-t-[3px] border-t-[#0E4D52] p-6 sm:p-8 shadow-[0_2px_8px_rgba(31,27,22,0.04)]">
          <div className="pb-4 border-b border-[rgba(31,27,22,0.08)] mb-6">
            <h2 className="text-base font-semibold text-[#1F1B16]">
              Planned itinerary stops (<span className="font-mono tabular-nums text-[#0E4D52]">{trip.stops.length}</span>)
            </h2>
            <p className="text-xs text-[#6E655A] mt-0.5">
              Declared transit waypoints and stay locations where check-ins occur.
            </p>
          </div>

          {trip.stops.length > 0 ? (
            <div className="relative pl-6 space-y-4 before:absolute before:left-[11px] before:top-3 before:bottom-3 before:w-[1.5px] before:bg-[#0E4D52]/25">
              {trip.stops.map((stop, idx) => (
                <div key={stop.id} className="relative flex items-start gap-4">
                  <div className="absolute -left-6 top-2 w-[22px] h-[22px] rounded-full bg-[#0E4D52] text-[#FFFFFF] flex items-center justify-center text-[11px] font-mono tabular-nums font-semibold ring-4 ring-[#FFFFFF]">
                    {idx + 1}
                  </div>

                  <div className="bg-[#FAF7F2] border border-[rgba(31,27,22,0.08)] rounded-[12px] p-4 flex-1">
                    <h3 className="text-sm font-semibold text-[#1F1B16]">{stop.name}</h3>
                    <div className="flex flex-wrap items-center gap-4 mt-1.5 text-xs text-[#5E554A] font-mono tabular-nums">
                      {stop.arrivalTime && (
                        <span>
                          Arrival: <strong className="font-semibold text-[#115E31]">{stop.arrivalTime}</strong>
                        </span>
                      )}
                      {stop.departureTime && (
                        <span>
                          Departure: <strong className="font-semibold text-[#1E3A6E]">{stop.departureTime}</strong>
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-xs text-[#6E655A]">No specific waypoints declared yet.</p>
          )}
        </section>

        {/* Destination Hotlines */}
        <section className="bg-[#FFFFFF] border border-[rgba(31,27,22,0.09)] border-t-[3px] border-t-[#B8332A] rounded-[16px] p-6 shadow-[0_2px_8px_rgba(31,27,22,0.04)]">
          <div className="flex items-start gap-3 mb-4">
            <span className="w-9 h-9 rounded-[8px] bg-[#FDECEC] border border-[#D9382E]/25 text-[#B8332A] flex items-center justify-center shrink-0">
              <PhoneCall className="w-4 h-4" strokeWidth={1.6} />
            </span>
            <div>
              <h2 className="text-base font-semibold text-[#1F1B16]">
                Emergency contacts for {trip.destinationName}
              </h2>
              <p className="text-xs text-[#5E554A] mt-0.5">
                Toll-free regional police and women helplines. Tap to dial directly.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {trip.emergencyHotlines.map((contact, idx) => (
              <a
                key={idx}
                href={`tel:${contact.number.replace(/[^0-9+*#-]/g, "")}`}
                className="flex items-center justify-between p-3.5 rounded-[10px] bg-[#FAF7F2] hover:bg-[#FDECEC]/60 border border-[rgba(31,27,22,0.09)] text-[#1F1B16] transition-colors group"
              >
                <span className="text-xs font-semibold">{contact.name}</span>
                <span className="font-mono tabular-nums text-xs font-semibold text-[#FFFFFF] bg-[#B8332A] group-hover:bg-[#9B271F] px-2.5 py-1 rounded-[6px] transition-colors">
                  {contact.number}
                </span>
              </a>
            ))}
          </div>
        </section>

        <footer className="text-center text-xs text-[#6E655A] py-3 font-mono tabular-nums">
          HerRoute Solo Travel Safety &middot; Shared itinerary verified at{" "}
          {new Date(trip.verifiedAt).toLocaleTimeString("en-IN")}
        </footer>
      </div>
    </div>
  );
}
