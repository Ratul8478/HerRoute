import Link from "next/link";
import { ArrowLeft, AlertTriangle } from "lucide-react";
import { BrandMark } from "@/components/layout/BrandMark";

export default function SafetyDisclaimersPage() {
  return (
    <div className="min-h-screen bg-[#F5EFE6] text-[#1F1B16]">
      <header className="border-b border-white/12 bg-[#0E4D52] text-[#FDFBF7]">
        <div className="max-w-[960px] mx-auto px-4 sm:px-8 h-16 flex items-center justify-between">
          <BrandMark href="/" size="sm" variant="onDark" />
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-[13.5px] font-medium text-[#D7F2EE] hover:text-[#FFFFFF]"
          >
            <ArrowLeft className="w-4 h-4" strokeWidth={1.5} />
            <span>Back to atlas</span>
          </Link>
        </div>
      </header>

      <main className="max-w-[760px] mx-auto px-4 sm:px-8 py-12 space-y-6">
        <div className="inline-flex items-center gap-2 text-[12px] font-mono text-[#92400E] bg-[#FEF3DC] border border-[#D97706]/30 px-3 py-1 rounded-[6px]">
          <AlertTriangle className="w-3.5 h-3.5" strokeWidth={1.6} />
          <span>Transparency &amp; scoring basis</span>
        </div>

        <h1 className="font-display text-[36px] leading-[1.12] tracking-[-0.02em] text-[#09363A]">
          Methodology &amp; safety disclaimers
        </h1>

        <div className="rounded-[16px] bg-[#FFFFFF] border border-[rgba(31,27,22,0.1)] border-t-[3px] border-t-[#D97706] p-6 sm:p-8 space-y-5 text-[14.5px] leading-[1.65] text-[#5E554A] shadow-[0_2px_8px_rgba(14,77,82,0.06)]">
          <p>
            Destination indices combine three explicit sub-dimensions: solo travel confidence, nighttime corridor lighting, and public transit reliability, paired with named state helplines and primary official sources.
          </p>
          <p>
            HerRoute is a trip planning, contextual awareness, and check-in workflow tool. It is not an emergency responder, ambulance provider, or police dispatch system.
          </p>
          <p>
            In any physical emergency anywhere in India, dial{" "}
            <a href="tel:112" className="font-mono font-medium text-[#B8332A] bg-[#FDECEC] px-1.5 py-0.5 rounded hover:underline">
              112
            </a>{" "}
            (National ERSS),{" "}
            <a href="tel:1090" className="font-mono font-medium text-[#2B4C8C] bg-[#EAEFFA] px-1.5 py-0.5 rounded hover:underline">
              1090
            </a>{" "}
            (Women Power Line), or{" "}
            <a href="tel:181" className="font-mono font-medium text-[#0E4D52] bg-[#E6F4F4] px-1.5 py-0.5 rounded hover:underline">
              181
            </a>{" "}
            directly.
          </p>
        </div>
      </main>
    </div>
  );
}
