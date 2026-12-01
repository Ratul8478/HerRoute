import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { FileText, PhoneCall, Shield } from "lucide-react";
import { getAuthenticatedUser } from "@/lib/auth/session";
import { TripDossierHub } from "@/features/dossier/components/TripDossierHub";

export const metadata: Metadata = {
  title: "Offline Trip Safety Dossier & Pocket Emergency Card | HerRoute",
  description:
    "Generate printable wallet-sized emergency safety cards and full A4 dossiers for solo women travelers in India: emergency contacts, local police stations, medical bio, and BNSS Zero FIR notices.",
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
            <span>Offline physical resilience &middot; Print-ready sheet</span>
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-normal text-[#FFFFFF] tracking-[-0.02em]">
            Offline Trip Dossier &amp; Pocket Emergency Card
          </h1>
          <p className="text-sm text-[#D7F2EE] max-w-2xl leading-relaxed">
            When phone batteries drain or highway cellular coverage drops, a folded card in your wallet or backpack carries local police landlines, medical vitals, and statutory BNSS Zero FIR rights.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <Link
            href="/legal-rights"
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#FFFFFF] hover:bg-[#F8EAF1] text-[#5E1D3F] font-semibold text-xs rounded-[8px] transition-colors"
          >
            <Shield className="w-4 h-4" strokeWidth={1.6} />
            <span>BNSS rights</span>
          </Link>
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
