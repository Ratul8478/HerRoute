import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { FileText, PhoneCall } from "lucide-react";
import { getAuthenticatedUser } from "@/lib/auth/session";
import { TripDossierHub } from "@/features/dossier/components/TripDossierHub";

export const metadata: Metadata = {
  title: "Digital Pocket Safety Card & Trip Dossier | HerRoute",
  description:
    "Create a compact PAN-card-styled SafeHer Digital Travel Safety Card with scannable QR code and optional traveler photo, or print a full A4 safety dossier for solo travel in India.",
};

export default async function TripDossierPage() {
  const user = await getAuthenticatedUser();
  if (!user) {
    redirect("/login?next=/trip-dossier");
  }

  return (
    <div className="space-y-6 max-w-6xl mx-auto pb-12">
      <header className="print:hidden flex flex-col lg:flex-row lg:items-center justify-between gap-5 bg-[#0E4D52] text-[#FFFFFF] p-6 sm:p-7 rounded-[16px] shadow-[0_8px_22px_rgba(14,77,82,0.2)]">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 text-xs font-medium text-[#0E4D52] bg-[#D7F2EE] px-2.5 py-1 rounded-[6px]">
            <FileText className="w-3.5 h-3.5" strokeWidth={1.6} />
            <span>Session-only digital safety card &middot; Print-ready A4 dossier</span>
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-normal text-[#FFFFFF] tracking-[-0.02em]">
            Digital Pocket Safety Card &amp; Trip Dossier
          </h1>
          <p className="text-sm text-[#D7F2EE] max-w-2xl leading-relaxed">
            Enter your trip, medical, stay, and emergency contact details to generate a PAN-card-proportioned SafeHer safety card with a scannable QR code, or switch to the full A4 dossier for offline printing.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <a
            href="tel:112"
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#D9382E] hover:bg-[#B8332A] text-[#FFFFFF] font-medium text-xs rounded-[8px] transition-colors"
          >
            <PhoneCall className="w-4 h-4" strokeWidth={1.6} />
            <span className="font-mono tabular-nums">Emergency 112</span>
          </a>
        </div>
      </header>

      <TripDossierHub />
    </div>
  );
}
