import type { Metadata } from "next";
import { PhoneCall, Info, ShieldAlert, Shield } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { getAuthenticatedUser } from "@/lib/auth/session";
import { INDIA_EMERGENCY_HELPLINES, EMERGENCY_LEGAL_DISCLAIMER } from "@/features/emergency/constants";
import { EmergencyHelplineCard } from "@/features/emergency/components/EmergencyHelplineCard";
import { EmergencySosSender } from "@/features/emergency/components/EmergencySosSender";
import { EmergencyAudioSiren } from "@/features/emergency/components/EmergencyAudioSiren";
import { FakeCallSimulator } from "@/features/emergency/components/FakeCallSimulator";
import { StealthDisguiseModal } from "@/features/emergency/components/StealthDisguiseModal";
import { NearestStationsList } from "@/features/emergency/components/NearestStationsList";
import { SafetyReportsFeed } from "@/features/reports/components/SafetyReportsFeed";

export const metadata: Metadata = {
  title: "Emergency Hub & Official Helplines — HerRoute",
  description:
    "1-tap official Indian emergency helplines (112, 1090, 181, 139), live GPS SOS dispatch, nearest police desks, and community safety feed.",
};

export default async function EmergencyHubPage() {
  const user = await getAuthenticatedUser();

  return (
    <AppShell userEmail={user?.email}>
      <div className="space-y-6">
        {/* Alpine Mist Emergency Dispatch Header */}
        <section className="alpine-glass rounded-[26px] border-l-4 border-l-[#DC2626] p-6 sm:p-7">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="space-y-1.5">
              <div className="inline-flex items-center gap-2 text-[12px] font-mono bg-red-50 border border-red-200 text-red-700 px-3 py-1 rounded-full">
                <span className="w-2 h-2 rounded-full bg-[#DC2626]" aria-hidden="true" />
                <span className="font-semibold">All-India 24/7 ERSS</span>
                <span className="text-red-300">&middot;</span>
                <span>Toll-free national dispatch</span>
              </div>
              <h1 className="font-display text-[30px] sm:text-[38px] font-normal leading-[1.08] tracking-[-0.025em] text-slate-900">
                In danger? Dial 112 immediately
              </h1>
              <p className="text-[14px] text-slate-600 max-w-2xl leading-[1.55]">
                National Emergency Response Support System coordinates Police, Fire, Ambulance, and State Women Safety units across India.
              </p>
            </div>

            <a
              href="tel:112"
              className="h-11 px-6 rounded-xl bg-[#DC2626] hover:bg-[#B91C1C] text-white font-semibold text-[14.5px] inline-flex items-center justify-center gap-2 shrink-0 shadow-[0_4px_12px_rgba(220,38,38,0.22)] transition-[background-color] duration-150"
            >
              <PhoneCall className="w-4 h-4" strokeWidth={1.8} />
              <span className="font-mono tabular-nums">Call 112 now</span>
            </a>
          </div>

          <div className="mt-5 pt-3.5 border-t border-slate-200 flex items-start gap-2 text-[12px] text-slate-500 leading-[1.5]">
            <Info className="w-3.5 h-3.5 text-amber-600 shrink-0 mt-0.5" strokeWidth={1.6} />
            <p>{EMERGENCY_LEGAL_DISCLAIMER}</p>
          </div>
        </section>

        {/* Instant SOS Dispatch */}
        <section>
          <EmergencySosSender />
        </section>

        {/* Personal Deterrent Utilities */}
        <section className="space-y-3">
          <div className="flex items-center gap-2.5">
            <span className="w-8 h-8 rounded-[8px] bg-[#FDECEC] border border-[#B8332A]/25 text-[#B8332A] flex items-center justify-center">
              <ShieldAlert className="w-4 h-4" strokeWidth={1.6} />
            </span>
            <div>
              <h2 className="text-[18px] font-medium text-[#1F1B16]">
                Personal deterrent utilities
              </h2>
              <p className="text-[13px] text-[#5E554A]">
                Audio alarm, simulated family/police call, and instant screen disguise during uneasy transit
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <EmergencyAudioSiren />
            <FakeCallSimulator />
            <StealthDisguiseModal />
          </div>
        </section>

        {/* Official Helplines Grid */}
        <section className="space-y-3">
          <div className="flex items-center gap-2.5">
            <span className="w-8 h-8 rounded-[8px] bg-[#E6F4F4] border border-[#0F6D72]/25 text-[#0E4D52] flex items-center justify-center">
              <Shield className="w-4 h-4" strokeWidth={1.6} />
            </span>
            <div>
              <h2 className="text-[18px] font-medium text-[#1F1B16]">
                Official Indian emergency helplines
              </h2>
              <p className="text-[13px] text-[#5E554A]">
                Verified toll-free national and state women safety helplines, color-coded by dispatch type
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {INDIA_EMERGENCY_HELPLINES.map((helpline) => (
              <EmergencyHelplineCard key={helpline.id} helpline={helpline} />
            ))}
          </div>
        </section>

        <section>
          <NearestStationsList />
        </section>

        <section>
          <SafetyReportsFeed />
        </section>
      </div>
    </AppShell>
  );
}
