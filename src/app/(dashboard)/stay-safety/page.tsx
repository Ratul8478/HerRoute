import type { Metadata } from "next";
import Link from "next/link";
import { Bed, ShieldAlert, PhoneCall, Key, Lock, Eye, CheckCircle2 } from "lucide-react";
import { RoomSafetyAuditor } from "@/features/stays/components/RoomSafetyAuditor";
import { HiddenLensDetectorGuide } from "@/features/stays/components/HiddenLensDetectorGuide";
import { HotelSafetyProtocols } from "@/features/stays/components/HotelSafetyProtocols";

export const metadata: Metadata = {
  title: "Safe Accommodations & Room Security Auditor | HerRoute",
  description:
    "10-Point room security audit checklist, hidden camera optical sweep guide, and hotel booking safety protocols for solo female travelers across India.",
};

export default function StaySafetyPage() {
  return (
    <div className="space-y-6 max-w-6xl mx-auto pb-12">
      {/* Page Title & Hero */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-gradient-to-r from-emerald-950/60 via-[#0e1c16] to-gray-900 border border-emerald-900/40 p-6 rounded-2xl shadow-xl">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-400 bg-emerald-950 px-2.5 py-0.5 rounded-full border border-emerald-800">
              Accommodation Security Auditor
            </span>
            <span className="text-xs text-gray-400">• Room Safety & Privacy Verification</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-black text-white tracking-tight">
            Hotel, Guest House & Hostel Safety
          </h1>
          <p className="text-xs sm:text-sm text-gray-300 max-w-2xl leading-relaxed">
            Perform an objective 5-minute security sweep of your room upon arrival. Verify deadbolts, inspect for covert pinhole lenses, and execute two-way mirror reflection tests.
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <Link
            href="/emergency"
            className="flex items-center gap-2 px-4 py-2.5 bg-red-600 hover:bg-red-500 text-white font-bold text-xs rounded-xl shadow-lg shadow-red-950 transition cursor-pointer"
          >
            <PhoneCall className="w-4 h-4" />
            <span>Room SOS 112</span>
          </Link>
        </div>
      </div>

      {/* 1. 10-Point Room Security Inspection Auditor */}
      <section>
        <RoomSafetyAuditor />
      </section>

      {/* 2. Hidden Camera & Optical Lens Detector Guide */}
      <section>
        <HiddenLensDetectorGuide />
      </section>

      {/* 3. Women-First Hotel Booking & Check-In Protocols */}
      <section>
        <HotelSafetyProtocols />
      </section>
    </div>
  );
}
