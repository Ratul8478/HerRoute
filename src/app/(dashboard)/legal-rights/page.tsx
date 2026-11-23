import type { Metadata } from "next";
import Link from "next/link";
import { Scale, ShieldAlert, PhoneCall, FileText, ArrowRight, BookOpen } from "lucide-react";
import { LegalRightsCardDeck } from "@/features/legal/components/LegalRightsCardDeck";
import { FirComplaintBuilder } from "@/features/legal/components/FirComplaintBuilder";
import { PoliceInteractionGuide } from "@/features/legal/components/PoliceInteractionGuide";

export const metadata: Metadata = {
  title: "Women's Legal Rights & Zero FIR Assistant | HerRoute",
  description:
    "Authoritative guide to Zero FIR under Section 173 BNSS, sunset-to-sunrise arrest immunity, free legal aid, and automated formal police complaint drafting for women in India.",
};

export default function LegalRightsPage() {
  return (
    <div className="space-y-6 max-w-6xl mx-auto pb-12">
      {/* Page Title & Hero */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-gradient-to-r from-indigo-950/60 via-[#101426] to-gray-900 border border-indigo-900/40 p-6 rounded-2xl shadow-xl">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold uppercase tracking-wider text-indigo-400 bg-indigo-950 px-2.5 py-0.5 rounded-full border border-indigo-800">
              Indian Criminal Law Protections
            </span>
            <span className="text-xs text-gray-400">• BNSS & BNS 2023 Field Manual</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-black text-white tracking-tight">
            Women&apos;s Legal Rights & Zero FIR Assistant
          </h1>
          <p className="text-xs sm:text-sm text-gray-300 max-w-2xl leading-relaxed">
            Never let a police station turn you away. Understand your statutory rights under Indian criminal law, invoke Zero FIR mandates, and generate formal complaints instantly.
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <a
            href="tel:15100"
            className="flex items-center gap-2 px-4 py-2.5 bg-indigo-700 hover:bg-indigo-600 text-white font-bold text-xs rounded-xl shadow-lg shadow-indigo-950 transition cursor-pointer"
          >
            <Scale className="w-4 h-4" />
            <span>NALSA Legal Aid 15100</span>
          </a>
          <Link
            href="/emergency"
            className="flex items-center gap-2 px-4 py-2.5 bg-red-600 hover:bg-red-500 text-white font-bold text-xs rounded-xl shadow-lg shadow-red-950 transition cursor-pointer"
          >
            <PhoneCall className="w-4 h-4" />
            <span>Emergency 112</span>
          </Link>
        </div>
      </div>

      {/* 1. Core Statutory Legal Rights Card Deck */}
      <section>
        <LegalRightsCardDeck />
      </section>

      {/* 2. Structured Zero FIR Complaint Drafter */}
      <section>
        <FirComplaintBuilder />
      </section>

      {/* 3. Police Thana Interaction Guide & Helplines */}
      <section>
        <PoliceInteractionGuide />
      </section>
    </div>
  );
}
