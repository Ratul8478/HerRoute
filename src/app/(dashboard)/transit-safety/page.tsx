import type { Metadata } from "next";
import Link from "next/link";
import { Train, Bus, Shield, PhoneCall, AlertTriangle, ArrowRight, ShieldCheck } from "lucide-react";
import { DashboardHeader } from "@/components/layout/DashboardHeader";
import { MetroCoachNavigator } from "@/features/transit/components/MetroCoachNavigator";
import { PrepaidBoothDirectory } from "@/features/transit/components/PrepaidBoothDirectory";
import { NightTravelChecklist } from "@/features/transit/components/NightTravelChecklist";
import { TRANSIT_SAFETY_RULES } from "@/features/transit/data";

export const metadata: Metadata = {
  title: "India Transit Safety & Night Navigation Guide | HerRoute",
  description:
    "Verified women's metro coach locations, traffic police pre-paid taxi booths, and IRCTC night transit security guides for solo female travelers in India.",
};

export default function TransitSafetyPage() {
  return (
    <div className="space-y-6 max-w-6xl mx-auto pb-12">
      {/* Page Title & Hero */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-gradient-to-r from-purple-950/60 via-[#131127] to-gray-900 border border-purple-900/40 p-6 rounded-2xl shadow-xl">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold uppercase tracking-wider text-purple-400 bg-purple-950 px-2.5 py-0.5 rounded-full border border-purple-800">
              India Night Transit Intelligence
            </span>
            <span className="text-xs text-gray-400">• Evidence-Based Field Guide</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-black text-white tracking-tight">
            Metro, Railway & Highway Transit Safety
          </h1>
          <p className="text-xs sm:text-sm text-gray-300 max-w-2xl leading-relaxed">
            Essential tactical knowledge for solo female commuters: reserved coach formations, verified police pre-paid taxi booths at major junctions, and night transit protocols.
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <a
            href="tel:139"
            className="flex items-center gap-2 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-xl shadow-lg shadow-indigo-950 transition cursor-pointer"
          >
            <Train className="w-4 h-4" />
            <span>Rail Madad 139</span>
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

      {/* 1. Pre-Boarding Night Checklist */}
      <section>
        <NightTravelChecklist />
      </section>

      {/* 2. Metro Coach Navigator */}
      <section>
        <MetroCoachNavigator />
      </section>

      {/* 3. Traffic Police Pre-Paid Booths Directory */}
      <section>
        <PrepaidBoothDirectory />
      </section>

      {/* 4. Critical Transit Safety Rules (IRCTC & Highway Buses) */}
      <section className="bg-[#111827] border border-gray-800 rounded-2xl p-5 shadow-xl space-y-4">
        <div className="flex items-center gap-2 pb-2 border-b border-gray-800">
          <Shield className="w-4 h-4 text-rose-400" />
          <h3 className="text-sm font-bold text-white uppercase tracking-wider">
            Critical Transit Protocols for Overnight Long-Distance Travel
          </h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {TRANSIT_SAFETY_RULES.map((rule) => (
            <div
              key={rule.id}
              className={`p-4 rounded-xl border flex flex-col justify-between ${
                rule.severity === "critical"
                  ? "bg-red-950/20 border-red-900/60 text-gray-200"
                  : "bg-gray-900/40 border-gray-800 text-gray-300"
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-rose-400 bg-rose-950/80 px-2 py-0.5 rounded border border-rose-900">
                    {rule.category.toUpperCase().replace("_", " ")}
                  </span>
                  {rule.helplineShortcode && (
                    <a
                      href={`tel:${rule.helplineShortcode}`}
                      className="text-[11px] font-bold text-indigo-300 bg-indigo-950/80 px-2 py-0.5 rounded border border-indigo-800 hover:text-white"
                    >
                      Dial {rule.helplineShortcode} ↗
                    </a>
                  )}
                </div>
                <h4 className="text-xs font-bold text-white mb-1">{rule.title}</h4>
                <p className="text-xs text-gray-400 leading-relaxed">{rule.guideline}</p>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
