import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { FileText, PhoneCall, Printer, Shield, CreditCard, Sparkles } from "lucide-react";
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
      {/* Page Title & Hero */}
      <div className="print:hidden flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-gradient-to-r from-rose-950/70 via-[#1c0f16] to-gray-900 border border-rose-800/40 p-6 rounded-2xl shadow-xl">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold uppercase tracking-wider text-rose-400 bg-rose-950 px-2.5 py-0.5 rounded-full border border-rose-800 flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-rose-400" />
              Offline Physical Resilience
            </span>
            <span className="text-xs text-gray-400">• Zero-Battery Travel Armor</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-black text-white tracking-tight flex items-center gap-2">
            <FileText className="w-6 h-6 text-rose-400" />
            Offline Trip Dossier & Pocket Emergency Card
          </h1>
          <p className="text-xs sm:text-sm text-gray-300 max-w-2xl leading-relaxed">
            In remote regions of India, phones get lost, batteries drain, and cellular towers fail. A physical, printed emergency card tucked in your wallet or daypack guarantees instant access to local police desks, medical vitals, and statutory BNSS Zero FIR rights.
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <Link
            href="/legal-rights"
            className="flex items-center gap-2 px-4 py-2.5 bg-gray-800 hover:bg-gray-700 text-gray-200 border border-gray-700 font-bold text-xs rounded-xl shadow-md transition cursor-pointer"
          >
            <Shield className="w-4 h-4 text-indigo-400" />
            <span>BNSS Rights</span>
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

      {/* Main Interactive Dossier Hub */}
      <TripDossierHub />
    </div>
  );
}
