import type { Metadata } from "next";
import Link from "next/link";
import { CloudRain, PhoneCall, ShieldCheck, AlertTriangle, Wind, Compass } from "lucide-react";
import { WeatherSafetyHub } from "@/features/weather/components/WeatherSafetyHub";

export const metadata: Metadata = {
  title: "Monsoon & Extreme Weather Safety Sentinel | HerRoute",
  description:
    "Tactical monsoon flood advisories, mountain ghat landslide protocols, winter expressway fog safety, and disaster helpline directory for solo female travelers in India.",
};

export default function WeatherSafetyPage() {
  return (
    <div className="space-y-6 max-w-6xl mx-auto pb-12">
      {/* Page Title & Hero */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-gradient-to-r from-cyan-950/70 via-[#0d1c24] to-gray-900 border border-cyan-800/40 p-6 rounded-2xl shadow-xl">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold uppercase tracking-wider text-cyan-400 bg-cyan-950 px-2.5 py-0.5 rounded-full border border-cyan-800 flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-ping" />
              India Climate & Weather Sentinel
            </span>
            <span className="text-xs text-gray-400">• Monsoon & Hill-Station Intelligence</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-black text-white tracking-tight flex items-center gap-2">
            <CloudRain className="w-6 h-6 text-cyan-400" />
            Monsoon, Ghats & Extreme Weather Sentinel
          </h1>
          <p className="text-xs sm:text-sm text-gray-300 max-w-2xl leading-relaxed">
            Severe rainfall, urban waterlogging, mountain landslides, and winter expressway fog trap solo female travelers in isolated bottlenecks. Access real-world vehicle escape protocols, high-risk hotspot directories, and dynamic transit risk scoring.
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <a
            href="tel:1078"
            className="flex items-center gap-2 px-4 py-2.5 bg-cyan-700 hover:bg-cyan-600 text-white font-bold text-xs rounded-xl shadow-lg shadow-cyan-950 transition cursor-pointer"
          >
            <Wind className="w-4 h-4" />
            <span>NDRF 1078</span>
          </a>
          <a
            href="tel:112"
            className="flex items-center gap-2 px-4 py-2.5 bg-red-600 hover:bg-red-500 text-white font-bold text-xs rounded-xl shadow-lg shadow-red-950 transition cursor-pointer"
          >
            <PhoneCall className="w-4 h-4" />
            <span>Emergency 112</span>
          </a>
        </div>
      </div>

      {/* Main Interactive Weather Safety Hub */}
      <WeatherSafetyHub />
    </div>
  );
}
