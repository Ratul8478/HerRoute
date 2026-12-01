import type { Metadata } from "next";
import Link from "next/link";
import { HeartPulse, Ambulance, FileText } from "lucide-react";
import { MedicalEmergencyHub } from "@/features/medical/components/MedicalEmergencyHub";

export const metadata: Metadata = {
  title: "First-Responder Medical & Allergy QR Lockscreen Pass | HerRoute",
  description:
    "Instant emergency medical identity for solo women travelers in India: blood group badge, severe drug allergies, ICE dialers, lockscreen wallpaper generator, and Supreme Court Good Samaritan legal shield.",
};

export default function MedicalEmergencyPage() {
  return (
    <div className="space-y-6 max-w-6xl mx-auto pb-12">
      <header className="print:hidden flex flex-col lg:flex-row lg:items-center justify-between gap-5 bg-[#9B271F] text-[#FFFFFF] p-6 sm:p-7 rounded-[16px] shadow-[0_8px_22px_rgba(155,39,31,0.2)]">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 text-xs font-medium text-[#9B271F] bg-[#FDECEC] px-2.5 py-1 rounded-[6px]">
            <HeartPulse className="w-3.5 h-3.5" strokeWidth={1.6} />
            <span>First-responder vitals &middot; Unconscious protocol</span>
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-normal text-[#FFFFFF] tracking-[-0.02em]">
            Emergency Medical &amp; Lockscreen QR Pass
          </h1>
          <p className="text-sm text-[#FDECEC] max-w-2xl leading-relaxed">
            When a phone stays locked with a PIN or biometrics after a collision or fainting spell, a high-contrast lockscreen pass gives paramedics your blood group, drug allergies, ICE contacts, and Section 134A Good Samaritan protections in seconds.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <Link
            href="/trip-dossier"
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-white/14 hover:bg-white/22 text-[#FFFFFF] border border-white/20 font-medium text-xs rounded-[8px] transition-colors"
          >
            <FileText className="w-4 h-4 text-[#FDE68A]" strokeWidth={1.6} />
            <span>Trip dossier</span>
          </Link>
          <a
            href="tel:108"
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#FFFFFF] hover:bg-[#FEF3DC] text-[#9B271F] font-semibold text-xs rounded-[8px] transition-colors shadow-[0_2px_8px_rgba(0,0,0,0.12)]"
          >
            <Ambulance className="w-4 h-4" strokeWidth={1.7} />
            <span className="font-mono tabular-nums">Ambulance 108</span>
          </a>
        </div>
      </header>

      <MedicalEmergencyHub />
    </div>
  );
}
