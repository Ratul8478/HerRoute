import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getSharedTripByToken } from "@/features/trips/actions";
import {
  Shield,
  Calendar,
  MapPin,
  Clock,
  PhoneCall,
  CheckCircle2,
  HeartHandshake,
} from "lucide-react";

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
          bg: "bg-emerald-100 text-emerald-800 border-emerald-300",
          text: "Active Travel Journey",
          dot: "bg-emerald-500 animate-pulse",
        };
      case "planned":
        return {
          bg: "bg-blue-100 text-blue-800 border-blue-300",
          text: "Upcoming Itinerary",
          dot: "bg-blue-500",
        };
      case "completed":
        return {
          bg: "bg-slate-100 text-slate-700 border-slate-300",
          text: "Safely Completed",
          dot: "bg-slate-400",
        };
      default:
        return {
          bg: "bg-rose-100 text-rose-800 border-rose-300",
          text: "Cancelled",
          dot: "bg-rose-400",
        };
    }
  };

  const statusBadge = getStatusBadge(trip.status);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 py-10 px-4">
      <div className="max-w-3xl mx-auto space-y-6">
        {/* Brand bar */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-200">
          <div className="flex items-center gap-2">
            <span className="w-8 h-8 rounded-xl bg-gradient-to-br from-rose-600 to-rose-800 flex items-center justify-center shadow-md">
              <Shield className="w-4 h-4 text-white" />
            </span>
            <span className="text-lg font-bold tracking-tight text-slate-900">
              Her<span className="text-terracotta">Route</span>
            </span>
          </div>

          <span className="text-xs font-semibold text-slate-500 bg-white px-3 py-1 rounded-full border border-slate-200 shadow-sm flex items-center gap-1.5">
            <HeartHandshake className="w-3.5 h-3.5 text-emerald-600" />
            <span>Family & Loved Ones Portal</span>
          </span>
        </div>

        {/* Hero Card */}
        <div className="bg-white rounded-3xl border border-slate-200 p-8 shadow-sm">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-100">
            <div>
              <span className="text-xs font-bold text-terracotta uppercase tracking-wider block mb-1">
                {trip.travelerDisplayName}&apos;s Solo Itinerary
              </span>
              <h1 className="text-2xl sm:text-3xl font-black text-slate-900 leading-tight">
                {trip.tripTitle}
              </h1>
              <div className="flex items-center gap-3 mt-2 text-xs font-semibold text-slate-600">
                <span className="flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-terracotta" />
                  {trip.destinationName}, {trip.destinationState}
                </span>
                <span>•</span>
                <span className="flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5 text-slate-400" />
                  {formatDate(trip.startDate)} – {formatDate(trip.endDate)}
                </span>
              </div>
            </div>

            <span
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border self-start sm:self-auto ${statusBadge.bg}`}
            >
              <span className={`w-2 h-2 rounded-full ${statusBadge.dot}`} />
              <span>{statusBadge.text}</span>
            </span>
          </div>

          {/* Traveler Notes */}
          {trip.notes && (
            <div className="pt-6">
              <h2 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                Route & Accommodation Notes
              </h2>
              <p className="text-xs text-slate-700 bg-sand-light/50 p-4 rounded-2xl border border-sand leading-relaxed">
                {trip.notes}
              </p>
            </div>
          )}
        </div>

        {/* Itinerary Timeline */}
        <div className="bg-white rounded-3xl border border-slate-200 p-8 shadow-sm">
          <div className="pb-4 border-b border-slate-100 mb-6">
            <h2 className="text-lg font-bold text-slate-900">
              Planned Itinerary Stops ({trip.stops.length})
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Verified checkpoints where safety check-ins occur.
            </p>
          </div>

          {trip.stops.length > 0 ? (
            <div className="relative pl-6 space-y-6 before:absolute before:left-2.5 before:top-3 before:bottom-3 before:w-0.5 before:bg-slate-200">
              {trip.stops.map((stop, idx) => (
                <div key={stop.id} className="relative flex items-start gap-4">
                  <div className="absolute -left-6 top-1.5 w-5 h-5 rounded-full border-2 border-white bg-terracotta text-white flex items-center justify-center text-[10px] font-bold shadow-sm">
                    {idx + 1}
                  </div>

                  <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 flex-1">
                    <h3 className="text-sm font-bold text-slate-900">
                      {stop.name}
                    </h3>
                    <div className="flex flex-wrap items-center gap-3 mt-1.5 text-xs text-slate-500">
                      {stop.arrivalTime && (
                        <span>
                          Arrival: <strong className="text-slate-700">{stop.arrivalTime}</strong>
                        </span>
                      )}
                      {stop.departureTime && (
                        <span>
                          Departure: <strong className="text-slate-700">{stop.departureTime}</strong>
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-xs text-slate-500 italic">No specific stops declared yet.</p>
          )}
        </div>

        {/* Destination Emergency Hotlines */}
        <div className="bg-gradient-to-br from-rose-50 to-orange-50 border border-rose-200 rounded-3xl p-6 shadow-sm">
          <div className="flex items-center gap-2 mb-3">
            <span className="p-2 rounded-xl bg-rose-100 text-rose-700">
              <PhoneCall className="w-5 h-5" />
            </span>
            <div>
              <h2 className="text-base font-bold text-rose-950">
                Direct Emergency Contacts ({trip.destinationName})
              </h2>
              <p className="text-xs text-rose-800">
                Toll-free verified helplines for this region. Tap to dial directly.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-4">
            {trip.emergencyHotlines.map((contact, idx) => (
              <a
                key={idx}
                href={`tel:${contact.number.replace(/[^0-9+*#-]/g, "")}`}
                className="flex items-center justify-between p-3.5 rounded-xl bg-white/90 hover:bg-white border border-rose-200 shadow-sm text-slate-900 transition-all group"
              >
                <span className="text-xs font-bold">{contact.name}</span>
                <span className="text-sm font-black text-rose-600 bg-rose-50 px-2.5 py-1 rounded-lg group-hover:bg-rose-600 group-hover:text-white transition-colors">
                  {contact.number}
                </span>
              </a>
            ))}
          </div>
        </div>

        {/* Footer Notice */}
        <div className="text-center text-xs text-slate-400 py-4">
          HerRoute Solo Female Travel Safety • Secure family broadcast verified at {new Date(trip.verifiedAt).toLocaleTimeString("en-IN")}
        </div>
      </div>
    </div>
  );
}
