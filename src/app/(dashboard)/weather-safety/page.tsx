import type { Metadata } from "next";
import { CloudRain, PhoneCall, Wind } from "lucide-react";
import { WeatherSafetyHub } from "@/features/weather/components/WeatherSafetyHub";

export const metadata: Metadata = {
  title: "Monsoon & Extreme Weather Safety Sentinel | HerRoute",
  description:
    "Tactical monsoon flood advisories, mountain ghat landslide protocols, winter expressway fog safety, and disaster helpline directory for solo female travelers in India.",
};

export default function WeatherSafetyPage() {
  return (
    <div className="space-y-6 max-w-6xl mx-auto pb-12">
      <header className="flex flex-col lg:flex-row lg:items-center justify-between gap-5 bg-[#92400E] text-[#FFFFFF] p-6 sm:p-7 rounded-[16px] shadow-[0_8px_22px_rgba(146,64,14,0.2)]">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 text-xs font-medium text-[#92400E] bg-[#FEF3DC] px-2.5 py-1 rounded-[6px]">
            <CloudRain className="w-3.5 h-3.5" strokeWidth={1.6} />
            <span>Monsoon, hill-station &amp; climate advisories</span>
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-normal text-[#FFFFFF] tracking-[-0.02em]">
            Monsoon, Ghats &amp; Weather Sentinel
          </h1>
          <p className="text-sm text-[#FEF3DC] max-w-2xl leading-relaxed">
            Waterlogging, ghat landslides, and winter highway fog trap solo commuters at predictable bottlenecks. Evaluate corridor risk by transit mode, locate high-alert subways, and keep NDRF dispatch numbers within reach.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <a
            href="tel:1078"
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#FFFFFF] hover:bg-[#FEF3DC] text-[#92400E] font-semibold text-xs rounded-[8px] transition-colors"
          >
            <Wind className="w-4 h-4" strokeWidth={1.6} />
            <span className="font-mono tabular-nums">NDRF 1078</span>
          </a>
          <a
            href="tel:112"
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#D9382E] hover:bg-[#B8332A] text-[#FFFFFF] font-medium text-xs rounded-[8px] transition-colors"
          >
            <PhoneCall className="w-4 h-4" strokeWidth={1.6} />
            <span className="font-mono tabular-nums">Emergency 112</span>
          </a>
        </div>
      </header>

      <WeatherSafetyHub />
    </div>
  );
}
