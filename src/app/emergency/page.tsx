import type { Metadata } from "next";
import { PhoneCall, AlertTriangle, Shield, HeartHandshake, Info, ShieldAlert } from "lucide-react";
import { DashboardHeader } from "@/components/layout/DashboardHeader";
import { BottomNav } from "@/components/layout/BottomNav";
import { INDIA_EMERGENCY_HELPLINES, EMERGENCY_LEGAL_DISCLAIMER } from "@/features/emergency/constants";
import { EmergencyHelplineCard } from "@/features/emergency/components/EmergencyHelplineCard";
import { EmergencySosSender } from "@/features/emergency/components/EmergencySosSender";
import { EmergencyAudioSiren } from "@/features/emergency/components/EmergencyAudioSiren";
import { FakeCallSimulator } from "@/features/emergency/components/FakeCallSimulator";
import { StealthDisguiseModal } from "@/features/emergency/components/StealthDisguiseModal";
import { NearestStationsList } from "@/features/emergency/components/NearestStationsList";
import { SafetyReportsFeed } from "@/features/reports/components/SafetyReportsFeed";

export const metadata: Metadata = {
  title: "Emergency Hub & Official Helplines | HerRoute",
  description:
    "1-Tap Official Indian Emergency Helplines (112, 1090, 181, 139), Live GPS SOS Dispatch, Nearest Stations & Community Safety Feed.",
};

export default function EmergencyHubPage() {
  return (
    <div className="min-h-screen bg-[#0a0e17] text-gray-100 pb-24 lg:pb-12">
      <DashboardHeader />

      <main className="max-w-6xl mx-auto px-4 py-6 space-y-6">
        {/* Critical Emergency Banner */}
        <section className="rounded-2xl border-2 border-red-600/70 bg-gradient-to-r from-red-950/90 via-[#250d14] to-gray-900 p-5 shadow-2xl relative overflow-hidden">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-start gap-3.5">
              <span className="w-12 h-12 rounded-2xl bg-red-600 flex items-center justify-center text-white shrink-0 shadow-lg shadow-red-950 animate-pulse">
                <PhoneCall className="w-6 h-6 fill-current" />
              </span>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-red-400 bg-red-950/80 px-2 py-0.5 rounded border border-red-800">
                    Emergency Hotline
                  </span>
                  <span className="text-xs text-gray-400">All-India 24/7 ERSS</span>
                </div>
                <h1 className="text-xl sm:text-2xl font-black text-white mt-1 tracking-tight">
                  In Danger? Dial 112 Immediately
                </h1>
                <p className="text-xs sm:text-sm text-red-200/90 mt-1 max-w-xl">
                  National Emergency Response Support System (ERSS) coordinates Police, Fire, Ambulance, and State Women Safety units nationwide.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3 shrink-0">
              <a
                href="tel:112"
                className="w-full sm:w-auto flex items-center justify-center gap-2 py-3 px-6 rounded-xl bg-red-600 hover:bg-red-500 text-white font-black text-base shadow-xl shadow-red-950 transition cursor-pointer"
              >
                <PhoneCall className="w-5 h-5 fill-current" />
                <span>Call 112 Now</span>
              </a>
            </div>
          </div>

          {/* Legal disclaimer */}
          <div className="mt-4 pt-3 border-t border-red-900/50 flex items-start gap-2 text-[11px] text-gray-400 leading-snug">
            <Info className="w-3.5 h-3.5 text-rose-400 shrink-0 mt-0.5" />
            <p>{EMERGENCY_LEGAL_DISCLAIMER}</p>
          </div>
        </section>

        {/* Instant SOS Dispatch to Family / Trusted Contacts */}
        <section>
          <EmergencySosSender />
        </section>

        {/* Tactical Defense & Deterrent Toolkit */}
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base sm:text-lg font-bold text-white flex items-center gap-2">
                <ShieldAlert className="w-5 h-5 text-rose-500" />
                <span>Tactical Defense & Deterrent Toolkit</span>
              </h2>
              <p className="text-xs text-gray-400">
                Loud deterrent alarms, simulated incoming calls, and instant screen disguise for high-risk transit situations
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
            <EmergencyAudioSiren />
            <FakeCallSimulator />
            <StealthDisguiseModal />
          </div>
        </section>

        {/* Official Indian Emergency Helplines */}
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base sm:text-lg font-bold text-white flex items-center gap-2">
                <Shield className="w-5 h-5 text-rose-400" />
                <span>Official Indian Emergency Helplines</span>
              </h2>
              <p className="text-xs text-gray-400">
                Verified toll-free national numbers and specialized women safety squads
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
            {INDIA_EMERGENCY_HELPLINES.map((helpline) => (
              <EmergencyHelplineCard key={helpline.id} helpline={helpline} />
            ))}
          </div>
        </section>

        {/* Nearest Verified Emergency Stations (Police, 24/7 Hospitals) */}
        <section>
          <NearestStationsList />
        </section>

        {/* Community Safety Reports & Hazard Alerts */}
        <section>
          <SafetyReportsFeed />
        </section>
      </main>

      <BottomNav />
    </div>
  );
}
