import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Navigation, PhoneCall, ShieldCheck, AlertTriangle, ShieldAlert, Radio } from "lucide-react";
import { getAuthenticatedUser } from "@/lib/auth/session";
import { ActiveJourneyDashboard } from "@/features/guardian/components/ActiveJourneyDashboard";

export const metadata: Metadata = {
  title: "Live Journey Guardian — HerRoute",
  description:
    "Real-time GPS journey tracking, cab route deviance detection, and 120s escalation sentinel for women travelers in India.",
};

export default async function ActiveJourneyPage() {
  const user = await getAuthenticatedUser();
  if (!user) {
    redirect("/login?next=/active-journey");
  }

  return (
    <div className="space-y-6">
      <header className="rounded-[16px] bg-[#0E4D52] text-[#FFFFFF] p-6 sm:p-7 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-[0_8px_22px_rgba(14,77,82,0.18)]">
        <div>
          <div className="inline-flex items-center gap-1.5 font-mono text-[12px] text-[#0E4D52] bg-[#D7F2EE] px-2.5 py-1 rounded-[6px] mb-2 font-medium">
            <Navigation className="w-3.5 h-3.5" strokeWidth={1.6} />
            <span>GPS transit telemetry</span>
          </div>
          <h1 className="font-display text-[32px] font-normal leading-[1.12] tracking-[-0.02em] text-[#FFFFFF]">
            Live journey guardian
          </h1>
          <p className="text-[14px] text-[#D7F2EE] mt-1.5 max-w-2xl leading-[1.55]">
            Tracks distance to destination and flags unannounced prolonged stops or route detours with a 120-second safety prompt.
          </p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <Link
            href="/transit-safety"
            className="h-9.5 px-3.5 rounded-[8px] bg-[#FFFFFF] hover:bg-[#E7F7EE] text-[#14532D] text-[13px] font-medium inline-flex items-center gap-1.5 transition-colors"
          >
            <ShieldCheck className="w-4 h-4 text-[#15803D]" strokeWidth={1.6} />
            <span>Pre-paid booths</span>
          </Link>
          <Link
            href="/emergency"
            className="h-9.5 px-3.5 rounded-[8px] bg-[#D9382E] hover:bg-[#B8332A] text-[#FFFFFF] text-[13px] font-medium font-mono tabular-nums inline-flex items-center gap-1.5 transition-colors"
          >
            <PhoneCall className="w-3.5 h-3.5" strokeWidth={1.6} />
            <span>112</span>
          </Link>
        </div>
      </header>

      <ActiveJourneyDashboard />

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
        <div className="bg-[#FFFFFF] border border-[rgba(31,27,22,0.1)] border-t-[3px] border-t-[#D97706] rounded-[12px] p-4 space-y-2 shadow-[0_2px_6px_rgba(14,77,82,0.04)]">
          <div className="flex items-center gap-2 text-[#1F1B16] font-medium text-[14px]">
            <span className="w-7 h-7 rounded-[7px] bg-[#FEF3DC] text-[#D97706] flex items-center justify-center">
              <AlertTriangle className="w-4 h-4" strokeWidth={1.6} />
            </span>
            <span>Child-lock check</span>
          </div>
          <p className="text-[13px] text-[#5E554A] leading-[1.5]">
            Test rear door handles from the inside before boarding cabs or autos so child-locks are never engaged.
          </p>
        </div>

        <div className="bg-[#FFFFFF] border border-[rgba(31,27,22,0.1)] border-t-[3px] border-t-[#B8332A] rounded-[12px] p-4 space-y-2 shadow-[0_2px_6px_rgba(14,77,82,0.04)]">
          <div className="flex items-center gap-2 text-[#1F1B16] font-medium text-[14px]">
            <span className="w-7 h-7 rounded-[7px] bg-[#FDECEC] text-[#B8332A] flex items-center justify-center">
              <ShieldAlert className="w-4 h-4" strokeWidth={1.6} />
            </span>
            <span>120-second window</span>
          </div>
          <p className="text-[13px] text-[#5E554A] leading-[1.5]">
            Stationary stops exceeding 3 minutes or major detours start a prompt before staging an SMS SOS draft.
          </p>
        </div>

        <div className="bg-[#FFFFFF] border border-[rgba(31,27,22,0.1)] border-t-[3px] border-t-[#15803D] rounded-[12px] p-4 space-y-2 shadow-[0_2px_6px_rgba(14,77,82,0.04)]">
          <div className="flex items-center gap-2 text-[#1F1B16] font-medium text-[14px]">
            <span className="w-7 h-7 rounded-[7px] bg-[#E7F7EE] text-[#15803D] flex items-center justify-center">
              <Radio className="w-4 h-4" strokeWidth={1.6} />
            </span>
            <span>Fake call companion</span>
          </div>
          <p className="text-[13px] text-[#5E554A] leading-[1.5]">
            Launch the simulated family/inspector call from the Emergency Hub if you want visible deterrence during transit.
          </p>
        </div>
      </div>
    </div>
  );
}
