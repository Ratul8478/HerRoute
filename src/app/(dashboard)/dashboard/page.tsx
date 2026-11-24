import type { Metadata } from "next";
import Link from "next/link";
import { Shield, Clock, MapPin, PhoneCall, Plus, CheckCircle2, Navigation, HeartPulse } from "lucide-react";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Traveler Dashboard — HerRoute",
  description: "Monitor active trips, scheduled check-ins, and verified local safety context.",
};

export default async function DashboardPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  let displayName = "Traveler";
  if (user) {
    const { data: profile } = await supabase
      .from("profiles")
      .select("display_name")
      .eq("id", user.id)
      .single();
    if (profile?.display_name) {
      displayName = profile.display_name;
    }
  }

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-6 rounded-3xl bg-gradient-to-r from-gray-900 via-gray-900/90 to-rose-950/30 border border-gray-800 shadow-xl">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-rose-950/50 border border-rose-800/40 text-rose-300 text-xs font-semibold mb-2">
            <span className="w-2 h-2 rounded-full bg-emerald-400"></span> Active Safety Protection
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            Namaste, {displayName}!
          </h1>
          <p className="text-sm text-gray-400 mt-1">
            Where is your next solo journey taking you across India?
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <Link
            href="/active-journey"
            className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs shadow-md transition flex items-center gap-1.5"
          >
            <Navigation className="w-4 h-4" /> Live Guardian
          </Link>
          <Link
            href="/explore"
            className="px-4 py-2.5 rounded-xl bg-terracotta hover:bg-terracotta-dark text-white font-semibold text-xs shadow-md transition flex items-center gap-1.5"
          >
            <MapPin className="w-4 h-4" /> Live Safety Map
          </Link>
          <Link
            href="/destinations"
            className="px-4 py-2.5 rounded-xl bg-gray-800 hover:bg-gray-700 text-gray-200 font-semibold text-xs border border-gray-700 transition flex items-center gap-1.5"
          >
            <Shield className="w-4 h-4 text-rose-400" /> City Dossiers
          </Link>
        </div>
      </div>

      {/* Main Grid: Check-In Status & Emergency Box */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Next Scheduled Check-In Card */}
        <div className="md:col-span-2 p-6 rounded-2xl bg-gray-900/70 border border-gray-800 relative overflow-hidden">
          <div className="flex items-start justify-between mb-4">
            <div>
              <span className="text-xs font-semibold text-rose-400 uppercase tracking-wider flex items-center gap-1">
                <Clock className="w-3.5 h-3.5" /> Next Scheduled Check-In
              </span>
              <h2 className="text-xl font-bold text-white mt-1">Arrival Check-In: Jaipur</h2>
            </div>
            <span className="px-2.5 py-1 rounded-full bg-emerald-950/60 border border-emerald-800/40 text-emerald-400 text-xs font-semibold">
              On Schedule
            </span>
          </div>

          <p className="text-xs text-gray-400 leading-relaxed mb-6">
            Your trusted emergency contacts will automatically receive a safety update when you confirm. If you miss your schedule by 30 minutes, an escalation notice will be dispatched.
          </p>

          <div className="flex flex-col sm:flex-row items-center gap-3">
            <Link
              href="/check-ins"
              className="w-full sm:w-auto px-6 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-sm shadow-lg shadow-emerald-950/60 transition flex items-center justify-center gap-2"
            >
              <CheckCircle2 className="w-4 h-4" /> I&apos;m Safe (1-Tap Confirm)
            </Link>
            <Link
              href="/explore"
              className="w-full sm:w-auto px-4 py-3 rounded-xl bg-gray-800 hover:bg-gray-700 text-gray-300 font-medium text-xs text-center transition"
            >
              View Nearby Verified Safe Havens
            </Link>
          </div>
        </div>

        {/* Emergency Shortcuts Card */}
        <div className="p-6 rounded-2xl bg-gradient-to-b from-rose-950/30 to-gray-900/80 border border-rose-900/30 flex flex-col justify-between">
          <div>
            <div className="w-10 h-10 rounded-xl bg-rose-600/20 border border-rose-500/30 flex items-center justify-center text-rose-400 mb-3">
              <PhoneCall className="w-5 h-5 animate-pulse" />
            </div>
            <h3 className="text-lg font-bold text-white mb-1">Emergency Shortcuts</h3>
            <p className="text-xs text-gray-400 leading-relaxed mb-4">
              Tap directly to dial authoritative national helplines from your phone.
            </p>
          </div>

          <div className="space-y-2">
            <a
              href="tel:112"
              className="w-full py-2.5 px-3.5 rounded-xl bg-rose-700 hover:bg-rose-600 text-white text-xs font-bold transition flex items-center justify-between shadow-md"
            >
              <span>National All-in-One</span>
              <span className="font-mono text-sm bg-rose-900/80 px-2 py-0.5 rounded">112</span>
            </a>
            <a
              href="tel:1090"
              className="w-full py-2 px-3.5 rounded-xl bg-gray-800 hover:bg-gray-700 border border-gray-700 text-gray-200 text-xs font-semibold transition flex items-center justify-between"
            >
              <span>Women Power Line</span>
              <span className="font-mono text-xs bg-gray-900 px-2 py-0.5 rounded text-rose-400">1090</span>
            </a>
            <Link
              href="/active-journey"
              className="w-full py-2 px-3.5 rounded-xl bg-emerald-950/60 hover:bg-emerald-900/60 border border-emerald-800 text-emerald-200 text-xs font-semibold transition flex items-center justify-between"
            >
              <span className="flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping"></span>
                Live Journey Guardian (Cab Alarm)
              </span>
              <span className="text-emerald-400">Launch →</span>
            </Link>
            <Link
              href="/medical-emergency"
              className="w-full py-2 px-3.5 rounded-xl bg-red-950/60 hover:bg-red-900/60 border border-red-800 text-red-200 text-xs font-semibold transition flex items-center justify-between"
            >
              <span className="flex items-center gap-1.5">
                <HeartPulse className="w-3.5 h-3.5 text-red-400" />
                Emergency Medical & Lockscreen QR
              </span>
              <span className="text-red-400">Lockscreen Pass →</span>
            </Link>
            <Link
              href="/trip-dossier"
              className="w-full py-2 px-3.5 rounded-xl bg-rose-950/60 hover:bg-rose-900/60 border border-rose-800 text-rose-200 text-xs font-semibold transition flex items-center justify-between"
            >
              <span>Offline Dossier & Pocket Pass</span>
              <span className="text-rose-400">Print Card →</span>
            </Link>
            <Link
              href="/weather-safety"
              className="w-full py-2 px-3.5 rounded-xl bg-cyan-950/60 hover:bg-cyan-900/60 border border-cyan-800 text-cyan-200 text-xs font-semibold transition flex items-center justify-between"
            >
              <span>Monsoon & Weather Sentinel</span>
              <span className="text-cyan-400">Risk Check →</span>
            </Link>
            <Link
              href="/transit-safety"
              className="w-full py-2 px-3.5 rounded-xl bg-purple-950/60 hover:bg-purple-900/60 border border-purple-800 text-purple-200 text-xs font-semibold transition flex items-center justify-between"
            >
              <span>Metro & Night Transit Safety</span>
              <span className="text-purple-400">View Guide →</span>
            </Link>
            <Link
              href="/stay-safety"
              className="w-full py-2 px-3.5 rounded-xl bg-emerald-950/60 hover:bg-emerald-900/60 border border-emerald-800 text-emerald-200 text-xs font-semibold transition flex items-center justify-between"
            >
              <span>Room & Stay Security Auditor</span>
              <span className="text-emerald-400">Start Sweep →</span>
            </Link>
            <Link
              href="/legal-rights"
              className="w-full py-2 px-3.5 rounded-xl bg-indigo-950/60 hover:bg-indigo-900/60 border border-indigo-800 text-indigo-200 text-xs font-semibold transition flex items-center justify-between"
            >
              <span>Women's Legal Rights & Zero FIR</span>
              <span className="text-indigo-400">Draft FIR →</span>
            </Link>
            <Link
              href="/report-incident"
              className="w-full py-2 px-3.5 rounded-xl bg-amber-950/60 hover:bg-amber-900/60 border border-amber-800 text-amber-200 text-xs font-semibold transition flex items-center justify-between"
            >
              <span>Report Hazard / Safe Haven</span>
              <span className="text-amber-400">Contribute →</span>
            </Link>
            <Link
              href="/explore"
              className="w-full py-2 text-center text-xs text-rose-400 hover:text-rose-300 block font-semibold transition"
            >
              View Nearby Safe Desks & Stations →
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
