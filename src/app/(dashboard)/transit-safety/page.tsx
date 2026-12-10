import type { Metadata } from "next";
import Link from "next/link";
import { Train, Shield, PhoneCall } from "lucide-react";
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
      <header className="flex flex-col lg:flex-row lg:items-center justify-between gap-5 bg-[#1E3A6E] text-[#FFFFFF] p-6 sm:p-7 rounded-[16px] shadow-[0_8px_22px_rgba(30,58,110,0.2)]">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 text-xs font-medium text-[#1E3A6E] bg-[#EAEFFA] px-2.5 py-1 rounded-[6px]">
            <Train className="w-3.5 h-3.5" strokeWidth={1.6} />
            <span>Night transit field guide &middot; Metro, rail &amp; booths</span>
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-normal text-[#FFFFFF] tracking-[-0.02em]">
            Metro, Railway &amp; Highway Transit Safety
          </h1>
          <p className="text-sm text-[#D8E3F8] max-w-2xl leading-relaxed">
            Reserved women&apos;s metro coach positions, verified traffic police pre-paid taxi counters at Indian stations, and practical pre-boarding checks for overnight travel.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <a
            href="tel:139"
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-white/14 hover:bg-white/22 text-[#FFFFFF] border border-white/20 font-medium text-xs rounded-[8px] transition-colors"
          >
            <Train className="w-4 h-4 text-[#93C5FD]" strokeWidth={1.6} />
            <span className="font-mono tabular-nums">Rail Madad 139</span>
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
        <NightTravelChecklist />
      </section>

      <section>
        <MetroCoachNavigator />
      </section>

      <section>
        <PrepaidBoothDirectory />
      </section>

      <section className="bg-[#FFFFFF] border border-[rgba(31,27,22,0.1)] border-t-[3px] border-t-[#D97706] rounded-[14px] p-6 space-y-4 shadow-[0_2px_6px_rgba(14,77,82,0.05)]">
        <div className="flex items-center gap-2.5 pb-3 border-b border-[rgba(31,27,22,0.08)]">
          <span className="w-8 h-8 rounded-[8px] bg-[#FEF3DC] border border-[#D97706]/30 text-[#92400E] flex items-center justify-center shrink-0">
            <Shield className="w-4 h-4" strokeWidth={1.6} />
          </span>
          <h2 className="text-base font-medium text-[#1F1B16]">
            Overnight long-distance transit protocols
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {TRANSIT_SAFETY_RULES.map((rule) => (
            <div
              key={rule.id}
              className={`p-4 rounded-[12px] border flex flex-col justify-between ${
                rule.severity === "critical"
                  ? "bg-[#FDECEC]/60 border-[#B8332A]/25"
                  : "bg-[#EAEFFA]/55 border-[#2B4C8C]/20"
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span
                    className={`text-[11px] font-medium px-2 py-0.5 rounded-[5px] capitalize ${
                      rule.severity === "critical"
                        ? "bg-[#B8332A] text-[#FFFFFF]"
                        : "bg-[#2B4C8C] text-[#FFFFFF]"
                    }`}
                  >
                    {rule.category.replace(/_/g, " ")}
                  </span>
                  {rule.helplineShortcode && (
                    <a
                      href={`tel:${rule.helplineShortcode}`}
                      className="text-[11px] font-mono tabular-nums font-medium text-[#0E4D52] bg-[#FFFFFF] hover:bg-[#E6F4F4] px-2.5 min-h-[32px] rounded-[5px] border border-[#0F6D72]/25 transition-colors inline-flex items-center gap-1"
                    >
                      <PhoneCall className="w-3.5 h-3.5 text-[#B8332A]" strokeWidth={1.6} />
                      <span>Dial {rule.helplineShortcode}</span>
                    </a>
                  )}
                </div>
                <h3 className="text-sm font-medium text-[#1F1B16] mb-1">{rule.title}</h3>
                <p className="text-xs text-[#5E554A] leading-relaxed">{rule.guideline}</p>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
