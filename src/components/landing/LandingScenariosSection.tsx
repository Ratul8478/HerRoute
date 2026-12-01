"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  MapPin,
  Train,
  Building2,
  Scale,
  ArrowRight,
  CheckCircle2,
  Shield,
  PhoneCall,
} from "lucide-react";

type ScenarioId = "map" | "transit" | "stay" | "legal";

interface ScenarioSpec {
  id: ScenarioId;
  label: string;
  eyebrow: string;
  title: string;
  summary: string;
  href: string;
  cta: string;
  accentBg: string;
  accentText: string;
  topBorder: string;
  pillActive: string;
  icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
}

const SCENARIOS: ScenarioSpec[] = [
  {
    id: "map",
    label: "Live Clear Map",
    eyebrow: "Building-level street clarity",
    title: "Inspect houses, streets, live traffic, and nearest safe desks",
    summary:
      "Switch cleanly between Live Clear daylight footprints, Satellite 3D, and Night view while filtering your nearest 2 km to 25 km radius.",
    href: "/explore",
    cta: "Open Live Safety Map",
    accentBg: "bg-[#E6F4F4]",
    accentText: "text-[#0E4D52]",
    topBorder: "border-t-[#0E4D52]",
    pillActive: "bg-[#0E4D52] text-[#FFFFFF] border-[#0E4D52]",
    icon: MapPin,
  },
  {
    id: "transit",
    label: "Night Transit",
    eyebrow: "Metro, rail & prepaid booths",
    title: "Board the reserved women's coach and verify station booths",
    summary:
      "Locate front or rear women-only metro carriages across Delhi, Mumbai, Bengaluru, Kolkata, and Jaipur alongside pre-boarding cab checks.",
    href: "/transit-safety",
    cta: "Open Transit Guide",
    accentBg: "bg-[#EAEFFA]",
    accentText: "text-[#1E3A6E]",
    topBorder: "border-t-[#2B4C8C]",
    pillActive: "bg-[#2B4C8C] text-[#FFFFFF] border-[#2B4C8C]",
    icon: Train,
  },
  {
    id: "stay",
    label: "Stay Auditor",
    eyebrow: "5-minute arrival inspection",
    title: "Run a 10-point room security check before unpacking",
    summary:
      "Score deadbolts, balcony latches, peephole covers, two-way mirror tests, and infrared hidden-lens checks on arrival.",
    href: "/stay-safety",
    cta: "Open Stay Auditor",
    accentBg: "bg-[#E7F7EE]",
    accentText: "text-[#115E31]",
    topBorder: "border-t-[#15803D]",
    pillActive: "bg-[#15803D] text-[#FFFFFF] border-[#15803D]",
    icon: Building2,
  },
  {
    id: "legal",
    label: "Legal & 112",
    eyebrow: "BNSS & BNS 2023 protections",
    title: "Invoke Zero FIR rights and dial verified state helplines",
    summary:
      "Copy exact statutory phrasing under Section 173(1) BNSS, draft complaints, and reach 112, 1090, 181, or 139 Rail Madad in one tap.",
    href: "/legal-rights",
    cta: "Open Legal & FIR Hub",
    accentBg: "bg-[#F8EAF1]",
    accentText: "text-[#5E1D3F]",
    topBorder: "border-t-[#7C2D56]",
    pillActive: "bg-[#7C2D56] text-[#FFFFFF] border-[#7C2D56]",
    icon: Scale,
  },
];

const REGIONS = [
  { name: "North", count: "8 states", highlight: "Himachal, Uttarakhand, Rajasthan, Punjab", border: "border-t-[#2B4C8C]", tag: "bg-[#EAEFFA] text-[#1E3A6E]" },
  { name: "South", count: "5 states", highlight: "Kerala, Karnataka, Tamil Nadu, Telangana, AP", border: "border-t-[#15803D]", tag: "bg-[#E7F7EE] text-[#115E31]" },
  { name: "West", count: "3 states", highlight: "Maharashtra, Gujarat, Goa", border: "border-t-[#D97706]", tag: "bg-[#FEF3DC] text-[#92400E]" },
  { name: "East", count: "4 states", highlight: "West Bengal, Odisha, Bihar, Jharkhand", border: "border-t-[#0F6D72]", tag: "bg-[#E6F4F4] text-[#0E4D52]" },
  { name: "Central", count: "2 states", highlight: "Madhya Pradesh, Chhattisgarh", border: "border-t-[#B8332A]", tag: "bg-[#FDECEC] text-[#9B271F]" },
  { name: "North-East", count: "6 states", highlight: "Sikkim, Assam, Meghalaya, Arunachal, Mizoram", border: "border-t-[#7C2D56]", tag: "bg-[#F8EAF1] text-[#5E1D3F]" },
  { name: "Union Territories", count: "8 UTs", highlight: "Delhi NCR, Chandigarh, Puducherry, Ladakh, Andaman", border: "border-t-[#0E4D52]", tag: "bg-[#E6F4F4] text-[#0E4D52]" },
];

export function LandingScenariosSection() {
  const [activeId, setActiveId] = useState<ScenarioId>("map");
  const active = SCENARIOS.find((s) => s.id === activeId) || SCENARIOS[0];

  return (
    <>
      {/* Interactive Scenario Themes Section */}
      <section className="py-16 sm:py-20 bg-[#FAF5EC] border-b border-[rgba(14,77,82,0.1)]">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
            <div>
              <span className="inline-block font-mono text-[12px] font-medium text-[#0E4D52] bg-[#E6F4F4] border border-[#0F6D72]/25 px-2.5 py-1 rounded-[6px] mb-3">
                Scenario playbooks
              </span>
              <h2 className="font-display text-[32px] sm:text-[38px] font-normal leading-[1.12] tracking-[-0.02em] text-[#09363A]">
                Color-coded tools for every stage of your route
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-2" role="tablist" aria-label="Safety scenario themes">
              {SCENARIOS.map((item) => {
                const Icon = item.icon;
                const isSelected = item.id === activeId;
                return (
                  <button
                    key={item.id}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onClick={() => setActiveId(item.id)}
                    className={`h-9 px-3.5 rounded-[8px] border text-[13px] font-medium inline-flex items-center gap-1.5 transition-[background-color,color,border-color] duration-150 cursor-pointer ${
                      isSelected
                        ? item.pillActive
                        : "bg-[#FFFFFF] border-[rgba(31,27,22,0.12)] text-[#5E554A] hover:text-[#1F1B16] hover:bg-[#F5EFE6]"
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" strokeWidth={1.6} />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div
            key={active.id}
            className={`rounded-[16px] bg-[#FFFFFF] border border-[rgba(31,27,22,0.1)] border-t-[3px] ${active.topBorder} p-6 sm:p-8 shadow-[0_8px_24px_rgba(14,77,82,0.06)] grid grid-cols-1 lg:grid-cols-12 gap-8 items-center animate-panel-switch`}
          >
            <div className="lg:col-span-6 space-y-4">
              <span className={`inline-block font-mono text-[11.5px] font-semibold px-2.5 py-1 rounded-[6px] ${active.accentBg} ${active.accentText}`}>
                {active.eyebrow}
              </span>
              <h3 className="font-display text-[26px] sm:text-[30px] font-normal leading-[1.18] text-[#1F1B16]">
                {active.title}
              </h3>
              <p className="text-[14.5px] leading-[1.6] text-[#5E554A]">
                {active.summary}
              </p>
              <div className="pt-1">
                <Link
                  href={active.href}
                  className="inline-flex items-center gap-2 h-10 px-4 rounded-[8px] bg-[#0E4D52] hover:bg-[#09363A] text-[#FFFFFF] text-[13.5px] font-medium transition-[background-color] duration-150"
                >
                  <span>{active.cta}</span>
                  <ArrowRight className="w-4 h-4" strokeWidth={1.6} />
                </Link>
              </div>
            </div>

            <div className="lg:col-span-6">
              {active.id === "map" && (
                <div className="rounded-[12px] bg-[#FAF7F2] border border-[#0E4D52]/20 p-5 space-y-4">
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <span className="text-[12.5px] font-semibold text-[#0E4D52]">
                      Nearest radius filter
                    </span>
                    <div className="flex items-center gap-1.5">
                      {["2 km", "5 km", "10 km", "25 km"].map((r, i) => (
                        <span
                          key={r}
                          className={`px-2 py-0.5 rounded-[5px] font-mono text-[11.5px] ${
                            i === 1 ? "bg-[#0E4D52] text-[#FFFFFF]" : "bg-[#FFFFFF] text-[#5E554A] border border-[rgba(31,27,22,0.1)]"
                          }`}
                        >
                          {r}
                        </span>
                      ))}
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="p-3 rounded-[10px] bg-[#FFFFFF] border border-[#2B4C8C]/20">
                      <span className="text-[11px] font-mono font-semibold text-[#2B4C8C]">POLICE DESK</span>
                      <p className="text-[13px] font-medium text-[#1F1B16] mt-1">Mahila Thana · 1.2 km</p>
                    </div>
                    <div className="p-3 rounded-[10px] bg-[#FFFFFF] border border-[#15803D]/20">
                      <span className="text-[11px] font-mono font-semibold text-[#15803D]">24/7 MEDICAL</span>
                      <p className="text-[13px] font-medium text-[#1F1B16] mt-1">Trauma Center · 1.8 km</p>
                    </div>
                  </div>
                </div>
              )}

              {active.id === "transit" && (
                <div className="rounded-[12px] bg-[#FAF7F2] border border-[#2B4C8C]/20 p-5 space-y-4">
                  <div className="flex items-center justify-between text-[12.5px]">
                    <span className="font-semibold text-[#1E3A6E]">Delhi Metro · Platform alignment</span>
                    <span className="font-mono text-[11.5px] text-[#2B4C8C]">Coach 01 Women Only</span>
                  </div>
                  <div className="grid grid-cols-4 gap-2">
                    {["01 Women", "02 Gen", "03 Gen", "04 Gen"].map((coach, i) => (
                      <div
                        key={coach}
                        className={`p-2.5 rounded-[8px] text-center font-mono text-[11.5px] font-semibold border ${
                          i === 0
                            ? "bg-[#9B271F] border-[#9B271F] text-[#FFFFFF]"
                            : "bg-[#FFFFFF] border-[rgba(31,27,22,0.12)] text-[#5E554A]"
                        }`}
                      >
                        {coach}
                      </div>
                    ))}
                  </div>
                  <div className="flex items-center gap-2 text-[12.5px] text-[#115E31] bg-[#E7F7EE] px-3 py-2 rounded-[8px]">
                    <CheckCircle2 className="w-4 h-4 shrink-0" strokeWidth={1.6} />
                    <span>Pre-paid traffic police taxi booth coordinates included</span>
                  </div>
                </div>
              )}

              {active.id === "stay" && (
                <div className="rounded-[12px] bg-[#FAF7F2] border border-[#15803D]/20 p-5 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-[12.5px] font-semibold text-[#115E31]">Arrival room sweep</span>
                    <span className="font-mono text-[12px] font-semibold text-[#15803D] bg-[#E7F7EE] px-2 py-0.5 rounded-[5px]">
                      90/100 Verified
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-[rgba(31,27,22,0.08)] overflow-hidden">
                    <div className="h-full w-[90%] rounded-full bg-[#15803D]" />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1 text-[12.5px]">
                    <div className="p-2.5 rounded-[8px] bg-[#FFFFFF] border border-[#15803D]/20 flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-[#15803D] shrink-0" strokeWidth={1.6} />
                      <span>Internal deadbolt &amp; chain</span>
                    </div>
                    <div className="p-2.5 rounded-[8px] bg-[#FFFFFF] border border-[#15803D]/20 flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-[#15803D] shrink-0" strokeWidth={1.6} />
                      <span>Dark-room IR lens sweep</span>
                    </div>
                  </div>
                </div>
              )}

              {active.id === "legal" && (
                <div className="rounded-[12px] bg-[#FAF7F2] border border-[#7C2D56]/25 p-5 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-[12px] font-mono font-semibold text-[#7C2D56]">
                      Section 173(1) BNSS 2023
                    </span>
                    <span className="inline-flex items-center gap-1 text-[11.5px] font-mono font-semibold text-[#B8332A]">
                      <PhoneCall className="w-3.5 h-3.5" strokeWidth={1.6} />
                      112 · 1090
                    </span>
                  </div>
                  <p className="text-[13px] text-[#1F1B16] bg-[#FFFFFF] p-3.5 rounded-[8px] border border-[rgba(31,27,22,0.1)] leading-[1.55]">
                    &ldquo;Right to file a Zero FIR at any police station across India regardless of territorial jurisdiction.&rdquo;
                  </p>
                  <div className="flex items-center gap-2 text-[12px] text-[#5E1D3F]">
                    <Shield className="w-4 h-4 text-[#7C2D56] shrink-0" strokeWidth={1.6} />
                    <span>Instant wording copy + NALSA 15100 Legal Aid reference</span>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Pan-India 7-Region Coverage Matrix */}
      <section className="pt-16 sm:pt-20 max-w-[1200px] mx-auto px-4 sm:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
          <div>
            <span className="inline-block font-mono text-[12px] font-medium text-[#1E3A6E] bg-[#EAEFFA] border border-[#2B4C8C]/25 px-2.5 py-1 rounded-[6px] mb-2">
              Pan-India atlas
            </span>
            <h2 className="font-display text-[28px] sm:text-[34px] font-normal leading-[1.15] tracking-[-0.02em] text-[#09363A]">
              All 28 states &amp; 8 union territories across 7 regions
            </h2>
          </div>
          <Link
            href="/destinations"
            className="inline-flex items-center gap-1.5 text-[13.5px] font-semibold text-[#0E4D52] hover:text-[#B8332A] transition-[color] duration-150 shrink-0"
          >
            <span>Browse all 36 dossiers</span>
            <ArrowRight className="w-4 h-4" strokeWidth={1.6} />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          {REGIONS.map((reg) => (
            <Link
              key={reg.name}
              href="/destinations"
              className={`group p-4 rounded-[12px] bg-[#FFFFFF] border border-[rgba(31,27,22,0.1)] border-t-[3px] ${reg.border} hover:border-[rgba(14,77,82,0.3)] transition-[border-color,background-color] duration-150 flex flex-col justify-between gap-2`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-[15px] font-semibold text-[#1F1B16]">{reg.name}</span>
                <span className={`font-mono text-[11px] font-semibold px-2 py-0.5 rounded-[5px] ${reg.tag}`}>
                  {reg.count}
                </span>
              </div>
              <p className="text-[12.5px] text-[#5E554A] leading-[1.45]">{reg.highlight}</p>
            </Link>
          ))}
        </div>
      </section>
    </>
  );
}
