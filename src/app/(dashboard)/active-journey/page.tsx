import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Navigation, PhoneCall, ShieldCheck, AlertTriangle, ShieldAlert, Sparkles, MapPin } from "lucide-react";
import { getAuthenticatedUser } from "@/lib/auth/session";
import { ActiveJourneyDashboard } from "@/features/guardian/components/ActiveJourneyDashboard";

export const metadata: Metadata = {
  title: "Live Solo Journey Guardian & Route Deviance Alarm | HerRoute",
  description:
    "Real-time GPS journey tracking, cab route deviance detection, prolonged stop sentinel, and automated 120s emergency escalation for women travelers in India.",
};

export default async function ActiveJourneyPage() {
  const user = await getAuthenticatedUser();
  if (!user) {
    redirect("/login?next=/active-journey");
  }
  return (
    <div className="space-y-6 max-w-6xl mx-auto pb-12">
      {/* Page Title & Hero */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-gradient-to-r from-emerald-950/70 via-[#0d1f1c] to-gray-900 border border-emerald-800/40 p-6 rounded-2xl shadow-xl">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-400 bg-emerald-950 px-2.5 py-0.5 rounded-full border border-emerald-800 flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
              Live Route Guardian
            </span>
            <span className="text-xs text-gray-400">• Real-Time GPS Sentinel</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-black text-white tracking-tight flex items-center gap-2">
            <Navigation className="w-6 h-6 text-emerald-400" />
            Live Solo Journey Guardian
          </h1>
          <p className="text-xs sm:text-sm text-gray-300 max-w-2xl leading-relaxed">
            Active satellite tracking designed for solo cab, auto-rickshaw, and night bus commutes. Continuously monitors your distance to destination, computes real-time ground speed, and sounds a high-priority 120-second alarm if the driver detours or makes an unannounced prolonged stop.
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <Link
            href="/transit-safety"
            className="flex items-center gap-2 px-4 py-2.5 bg-gray-800 hover:bg-gray-700 text-gray-200 border border-gray-700 font-bold text-xs rounded-xl shadow-md transition cursor-pointer"
          >
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            <span>Pre-Paid Booths</span>
          </Link>
          <Link
            href="/emergency"
            className="flex items-center gap-2 px-4 py-2.5 bg-red-600 hover:bg-red-500 text-white font-bold text-xs rounded-xl shadow-lg shadow-red-950 transition cursor-pointer"
          >
            <PhoneCall className="w-4 h-4" />
            <span>Emergency 112</span>
          </Link>
        </div>
      </div>

      {/* Main Active Journey Dashboard */}
      <ActiveJourneyDashboard />

      {/* Tactical Transit Safety Instructions for Solo Women in India */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-4">
        <div className="bg-[#111827] border border-gray-800 rounded-xl p-4 space-y-2">
          <div className="flex items-center gap-2 text-rose-400 font-bold text-sm">
            <AlertTriangle className="w-4 h-4" />
            <span>Child-Lock Pre-Ride Check</span>
          </div>
          <p className="text-xs text-gray-400 leading-relaxed">
            Before boarding any app-based cab or auto-rickshaw, test both rear doors from the inside to ensure child-locks are not engaged. If engaged, ask the driver to unlock immediately or reject the ride.
          </p>
        </div>

        <div className="bg-[#111827] border border-gray-800 rounded-xl p-4 space-y-2">
          <div className="flex items-center gap-2 text-amber-400 font-bold text-sm">
            <ShieldAlert className="w-4 h-4" />
            <span>120-Second Escalation Window</span>
          </div>
          <p className="text-xs text-gray-400 leading-relaxed">
            If your cab stops for &gt; 3 minutes or deviates significantly, HerRoute triggers a prominent warning beep. If unacknowledged within 120s, a 1-tap SOS SMS with live coordinates is pre-formatted for trusted contacts.
          </p>
        </div>

        <div className="bg-[#111827] border border-gray-800 rounded-xl p-4 space-y-2">
          <div className="flex items-center gap-2 text-emerald-400 font-bold text-sm">
            <Sparkles className="w-4 h-4" />
            <span>Decoy & Fake Call Integration</span>
          </div>
          <p className="text-xs text-gray-400 leading-relaxed">
            If you feel uncomfortable with the driver’s demeanor, trigger our Hindi/English Fake Call Companion from the Defensive Toolkit to establish a strong perceived deterrence of family monitoring.
          </p>
        </div>
      </div>
    </div>
  );
}
