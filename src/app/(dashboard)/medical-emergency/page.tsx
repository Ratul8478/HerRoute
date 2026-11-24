import type { Metadata } from "next";
import Link from "next/link";
import { HeartPulse, PhoneCall, ShieldCheck, Ambulance, AlertTriangle, FileText } from "lucide-react";
import { MedicalEmergencyHub } from "@/features/medical/components/MedicalEmergencyHub";

export const metadata: Metadata = {
  title: "First-Responder Medical & Allergy QR Lockscreen Pass | HerRoute",
  description:
    "Instant emergency medical identity for solo women travelers in India: blood group badge, severe drug allergies, ICE dialers, lockscreen wallpaper generator, and Supreme Court Good Samaritan legal shield.",
};

export default function MedicalEmergencyPage() {
  return (
    <div className="space-y-6 max-w-6xl mx-auto pb-12">
      {/* Page Title & Emergency Directive Banner */}
      <div className="print:hidden flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-gradient-to-r from-red-950/80 via-[#200d12] to-gray-900 border border-red-800/50 p-6 rounded-2xl shadow-xl">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold uppercase tracking-wider text-rose-400 bg-red-950 px-2.5 py-0.5 rounded-full border border-red-800 flex items-center gap-1.5">
              <HeartPulse className="w-3.5 h-3.5 text-red-400 animate-pulse" />
              First-Responder Vitals
            </span>
            <span className="text-xs text-gray-400">• Unconscious & Accident Protocol</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-black text-white tracking-tight flex items-center gap-2">
            <HeartPulse className="w-6 h-6 text-red-500" />
            Emergency Medical & Lockscreen QR Pass
          </h1>
          <p className="text-xs sm:text-sm text-gray-300 max-w-2xl leading-relaxed">
            In unconscious states or severe transit collisions, your smartphone is locked with a PIN or biometrics. This studio generates a high-contrast lockscreen wallpaper with a bold blood group badge, critical anaphylaxis warnings, and an unauthenticated QR code protected by Section 134A Good Samaritan immunity.
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <Link
            href="/trip-dossier"
            className="flex items-center gap-2 px-4 py-2.5 bg-gray-800 hover:bg-gray-700 text-gray-200 border border-gray-700 font-bold text-xs rounded-xl shadow-md transition cursor-pointer"
          >
            <FileText className="w-4 h-4 text-rose-400" />
            <span>Trip Dossier</span>
          </Link>
          <a
            href="tel:108"
            className="flex items-center gap-2 px-4 py-2.5 bg-red-600 hover:bg-red-500 text-white font-bold text-xs rounded-xl shadow-lg shadow-red-950 transition cursor-pointer"
          >
            <Ambulance className="w-4 h-4" />
            <span>Ambulance 108</span>
          </a>
        </div>
      </div>

      {/* Main Hub Component */}
      <MedicalEmergencyHub />
    </div>
  );
}
