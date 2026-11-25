import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { AlertTriangle, ShieldCheck, MapPin, PhoneCall, Sparkles, PlusCircle } from "lucide-react";
import { getAuthenticatedUser } from "@/lib/auth/session";
import { SafetyReportsFeed } from "@/features/reports/components/SafetyReportsFeed";
import { IncidentSubmissionForm } from "@/features/reports/components/IncidentSubmissionForm";

export const metadata: Metadata = {
  title: "Report Safety Incident & Safe Havens | HerRoute",
  description:
    "Crowdsourced safety reporting for solo female travelers in India: report unlit streets, harassment spots, police aid booths, and verified safe havens.",
};

export default async function ReportIncidentPage() {
  const user = await getAuthenticatedUser();
  if (!user) {
    redirect("/login?next=/report-incident");
  }
  return (
    <div className="space-y-6 max-w-6xl mx-auto pb-12">
      {/* Page Title & Hero */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-gradient-to-r from-amber-950/60 via-[#1a1410] to-gray-900 border border-amber-800/40 p-6 rounded-2xl shadow-xl">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold uppercase tracking-wider text-amber-400 bg-amber-950 px-2.5 py-0.5 rounded-full border border-amber-800 flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
              Community Defense Network
            </span>
            <span className="text-xs text-gray-400">• Crowdsourced Safety Intelligence</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-black text-white tracking-tight flex items-center gap-2">
            <AlertTriangle className="w-6 h-6 text-amber-400" />
            Report Safety Incident & Safe Havens
          </h1>
          <p className="text-xs sm:text-sm text-gray-300 max-w-2xl leading-relaxed">
            Report unlit stretches, aggressive tout hotspots, police aid booths, or safe havens (24/7 pharmacies, well-lit tea stalls). Your anonymous report directly alerts solo female travelers across India.
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <Link
            href="/explore"
            className="flex items-center gap-2 px-4 py-2.5 bg-gray-800 hover:bg-gray-700 text-gray-200 border border-gray-700 font-bold text-xs rounded-xl shadow-md transition cursor-pointer"
          >
            <MapPin className="w-4 h-4 text-rose-400" />
            <span>View Live Map</span>
          </Link>
          <a
            href="tel:112"
            className="flex items-center gap-2 px-4 py-2.5 bg-red-600 hover:bg-red-500 text-white font-bold text-xs rounded-xl shadow-lg shadow-red-950 transition cursor-pointer"
          >
            <PhoneCall className="w-4 h-4" />
            <span>Emergency 112</span>
          </a>
        </div>
      </div>

      {/* Immediate Threat Alert Banner */}
      <div className="p-4 rounded-xl bg-red-950/40 border border-red-800/60 flex items-start gap-3">
        <AlertTriangle className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />
        <div className="text-xs text-red-200 leading-relaxed">
          <strong className="text-white font-semibold">In immediate physical danger?</strong> This form is for community situational awareness. In active threat scenarios, do not wait for moderation — immediately dial{" "}
          <a href="tel:112" className="underline font-bold text-white">National Police Helpline 112</a> or tap the{" "}
          <Link href="/emergency" className="underline font-bold text-red-300">Emergency Hub</Link>.
        </div>
      </div>

      {/* Interactive Form & Live Community Feed */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column: Comprehensive Incident Submission Form */}
        <div className="lg:col-span-7 bg-[#111827] border border-gray-800 rounded-2xl p-6 shadow-xl">
          <div className="flex items-center justify-between mb-5 pb-3 border-b border-gray-800">
            <div>
              <h2 className="text-base font-bold text-white flex items-center gap-2">
                <PlusCircle className="w-5 h-5 text-amber-400" />
                Submit New Safety Report
              </h2>
              <p className="text-xs text-gray-400 mt-0.5">
                All submissions undergo automated sanity checks and community peer review.
              </p>
            </div>
          </div>

          <IncidentSubmissionForm />
        </div>

        {/* Right Column: Live Feed of Community Reports */}
        <div className="lg:col-span-5 space-y-4">
          <div className="bg-[#111827] border border-gray-800 rounded-2xl p-5 shadow-xl space-y-3">
            <div className="flex items-center justify-between pb-3 border-b border-gray-800">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
                Live Verified Reports
              </h3>
              <span className="text-[11px] text-gray-400">Community Reviewed</span>
            </div>

            <p className="text-xs text-gray-400 leading-relaxed">
              Explore safety alerts and safe havens submitted by fellow travelers in India. Upvote alerts you can confirm to elevate their trust score.
            </p>

            <SafetyReportsFeed />
          </div>

          {/* DPDP Legal & Privacy Note */}
          <div className="p-4 rounded-xl bg-gray-900/60 border border-gray-800/80 text-[11px] text-gray-400 space-y-1">
            <div className="text-gray-300 font-semibold flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-rose-400" />
              DPDP Act 2023 Community Guidelines
            </div>
            <p>
              Under India&apos;s Digital Personal Data Protection Act, never include personal names, vehicle numbers, phone numbers, or residential addresses in public safety descriptions.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
