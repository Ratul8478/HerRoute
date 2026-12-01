import type { Metadata } from "next";
import Link from "next/link";
import { Scale, PhoneCall } from "lucide-react";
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
      <header className="flex flex-col lg:flex-row lg:items-center justify-between gap-5 bg-[#5E1D3F] text-[#FFFFFF] p-6 sm:p-7 rounded-[16px] shadow-[0_8px_22px_rgba(94,29,63,0.2)]">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 text-xs font-medium text-[#5E1D3F] bg-[#F8EAF1] px-2.5 py-1 rounded-[6px]">
            <Scale className="w-3.5 h-3.5" strokeWidth={1.6} />
            <span>Statutory criminal law &middot; BNSS &amp; BNS 2023</span>
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-normal text-[#FFFFFF] tracking-[-0.02em]">
            Women&apos;s Legal Rights &amp; Zero FIR Assistant
          </h1>
          <p className="text-sm text-[#F8EAF1] max-w-2xl leading-relaxed">
            Reference your statutory protections under Indian law, invoke Zero FIR filing rules regardless of jurisdiction, and draft a formal written complaint for immediate submission.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <a
            href="tel:15100"
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#FFFFFF] hover:bg-[#F8EAF1] text-[#5E1D3F] font-semibold text-xs rounded-[8px] transition-colors"
          >
            <Scale className="w-4 h-4" strokeWidth={1.6} />
            <span className="font-mono tabular-nums">NALSA Legal Aid 15100</span>
          </a>
          <Link
            href="/emergency"
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#D9382E] hover:bg-[#B8332A] text-[#FFFFFF] font-medium text-xs rounded-[8px] transition-colors"
          >
            <PhoneCall className="w-4 h-4" strokeWidth={1.6} />
            <span className="font-mono tabular-nums">Emergency 112</span>
          </Link>
        </div>
      </header>

      <section>
        <LegalRightsCardDeck />
      </section>

      <section>
        <FirComplaintBuilder />
      </section>

      <section>
        <PoliceInteractionGuide />
      </section>
    </div>
  );
}
