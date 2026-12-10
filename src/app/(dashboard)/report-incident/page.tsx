import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { AlertTriangle, ShieldCheck, MapPin, PhoneCall, PlusCircle } from "lucide-react";
import { getAuthenticatedUser } from "@/lib/auth/session";
import { SafetyReportsFeed } from "@/features/reports/components/SafetyReportsFeed";
import { IncidentSubmissionForm } from "@/features/reports/components/IncidentSubmissionForm";

export const metadata: Metadata = {
  title: "Report Safety Hazard & Safe Havens — HerRoute",
  description:
    "Report street lighting gaps, transit advisories, police booths, and 24/7 safe havens across India.",
};

export default async function ReportIncidentPage() {
  const user = await getAuthenticatedUser();
  if (!user) {
    redirect("/login?next=/report-incident");
  }

  return (
    <div className="space-y-6">
      <header className="rounded-[16px] bg-[#0E4D52] text-[#FFFFFF] p-6 sm:p-7 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-[0_8px_22px_rgba(14,77,82,0.18)]">
        <div>
          <p className="inline-block font-mono text-[12px] text-[#92400E] bg-[#FEF3DC] px-2.5 py-1 rounded-[6px] mb-2 font-medium">
            Community intelligence
          </p>
          <h1 className="font-display text-[32px] font-normal leading-[1.12] tracking-[-0.02em] text-[#FFFFFF]">
            Report hazard or safe haven
          </h1>
          <p className="text-[14px] text-[#D7F2EE] mt-1.5 max-w-2xl leading-[1.55]">
            Log unlit stretches, pre-paid booth status, or 24/7 verified safe havens to guide fellow women travelers.
          </p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <Link
            href="/explore"
            className="h-9.5 px-3.5 rounded-[8px] bg-white/14 hover:bg-white/22 border border-white/20 text-[#FFFFFF] text-[13px] font-medium inline-flex items-center gap-1.5 transition-colors"
          >
            <MapPin className="w-3.5 h-3.5 text-[#5EEAD4]" strokeWidth={1.6} />
            <span>View safety map</span>
          </Link>
          <a
            href="tel:112"
            className="h-9.5 px-3.5 rounded-[8px] bg-[#D9382E] hover:bg-[#B8332A] text-[#FFFFFF] text-[13px] font-medium font-mono tabular-nums inline-flex items-center gap-1.5 transition-colors"
          >
            <PhoneCall className="w-3.5 h-3.5" strokeWidth={1.6} />
            <span>112</span>
          </a>
        </div>
      </header>

      <div className="p-4 rounded-[12px] bg-[#FDECEC] border border-[#B8332A]/25 border-l-4 border-l-[#B8332A] flex items-start gap-3">
        <AlertTriangle className="w-4 h-4 text-[#B8332A] shrink-0 mt-0.5" strokeWidth={1.6} />
        <p className="text-[13px] text-[#5E554A] leading-[1.55]">
          <strong className="font-medium text-[#7F1D1D]">Immediate danger?</strong> This log is for peer situational awareness, not active emergency dispatch. Dial{" "}
          <a href="tel:112" className="inline-flex items-center min-h-[32px] px-1 -my-1 font-mono font-medium text-[#B8332A] hover:underline">
            112
          </a>{" "}
          or open the{" "}
          <Link href="/emergency" className="font-medium text-[#B8332A] hover:underline">
            Emergency Hub
          </Link>
          .
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 bg-[#FFFFFF] border border-[rgba(31,27,22,0.1)] border-t-[3px] border-t-[#D97706] rounded-[14px] p-6 shadow-[0_2px_6px_rgba(14,77,82,0.05)]">
          <div className="pb-4 mb-5 border-b border-[rgba(31,27,22,0.08)] flex items-start gap-2.5">
            <span className="w-8 h-8 rounded-[8px] bg-[#FEF3DC] text-[#D97706] flex items-center justify-center shrink-0 mt-0.5">
              <PlusCircle className="w-4 h-4" strokeWidth={1.6} />
            </span>
            <div>
              <h2 className="text-[16px] font-medium text-[#1F1B16]">
                Submit observation
              </h2>
              <p className="text-[12.5px] text-[#5E554A] mt-0.5">
                Reviewed against DPDP guidelines before map display
              </p>
            </div>
          </div>
          <IncidentSubmissionForm />
        </div>

        <div className="lg:col-span-5 space-y-4">
          <SafetyReportsFeed />

          <div className="p-4 rounded-[12px] bg-[#E7F7EE] border border-[#15803D]/25 text-[12.5px] text-[#14532D] space-y-1">
            <div className="font-medium flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-[#15803D]" strokeWidth={1.6} />
              <span>DPDP Act, 2023 privacy guideline</span>
            </div>
            <p className="leading-[1.5]">
              Exclude private names, personal vehicle plates, private phone numbers, or home addresses from public reports.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
