"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { ArrowRight, CheckCircle2 } from "lucide-react";

const CORRIDORS = [
  {
    city: "Jaipur",
    state: "Rajasthan",
    slug: "jaipur",
    coords: "26.91° N · 75.78° E",
    route: "Jaipur Junction to C-Scheme Corridor",
    checkInTime: "21:30 IST",
    helpline: "1090",
    score: "8.7",
    pct: 87,
    solo: 90,
    lighting: 81,
    transit: 86,
    tagBg: "bg-[#FEF3DC] text-[#92400E] border-[#D97706]/30",
    barFill: "bg-[#D97706]",
    badge: "bg-[#FEF3DC] text-[#92400E] border-[#D97706]/30",
    note: "Tourist police desks active along MI Road and C-Scheme corridors",
  },
  {
    city: "Mumbai",
    state: "Maharashtra",
    slug: "mumbai",
    coords: "19.07° N · 72.87° E",
    route: "CSMT Terminal to Colaba Causeway",
    checkInTime: "22:15 IST",
    helpline: "103",
    score: "9.3",
    pct: 93,
    solo: 95,
    lighting: 92,
    transit: 94,
    tagBg: "bg-[#E7F7EE] text-[#14532D] border-[#15803D]/30",
    barFill: "bg-[#15803D]",
    badge: "bg-[#E7F7EE] text-[#14532D] border-[#15803D]/30",
    note: "Dedicated Western Line ladies compartments and metered cab ranks",
  },
  {
    city: "Kochi",
    state: "Kerala",
    slug: "kochi",
    coords: "9.93° N · 76.26° E",
    route: "Ernakulam Jn to Fort Kochi Ferry",
    checkInTime: "20:45 IST",
    helpline: "1515",
    score: "9.0",
    pct: 90,
    solo: 91,
    lighting: 88,
    transit: 90,
    tagBg: "bg-[#E6F4F4] text-[#0E4D52] border-[#0F6D72]/30",
    barFill: "bg-[#0F6D72]",
    badge: "bg-[#E6F4F4] text-[#0E4D52] border-[#0F6D72]/30",
    note: "Fort Kochi ferry terminals and Pink Police beats verified until 23:00",
  },
  {
    city: "Gangtok",
    state: "Sikkim",
    slug: "gangtok",
    coords: "27.33° N · 88.61° E",
    route: "SNT Bus Stand to MG Marg Promenade",
    checkInTime: "19:30 IST",
    helpline: "181",
    score: "9.2",
    pct: 92,
    solo: 94,
    lighting: 89,
    transit: 91,
    tagBg: "bg-[#EAEFFA] text-[#1E3A6E] border-[#2B4C8C]/30",
    barFill: "bg-[#2B4C8C]",
    badge: "bg-[#EAEFFA] text-[#1E3A6E] border-[#2B4C8C]/30",
    note: "Pedestrian MG Marg corridor and pre-booked taxi stands regulated locally",
  },
];

export function LandingAtlasPreview() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return;
    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % CORRIDORS.length);
    }, 4500);
    return () => clearInterval(timer);
  }, [paused]);

  const active = CORRIDORS[activeIndex];

  return (
    <div
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      className="mt-12 sm:mt-14 rounded-t-[16px] border border-b-0 border-[#0E4D52]/20 bg-[#FFFFFF] shadow-[0_14px_36px_-12px_rgba(14,77,82,0.18)] overflow-hidden animate-stagger-2"
    >
      <div className="px-5 py-3 bg-[#0E4D52] text-[#FDFBF7] flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5" aria-hidden="true">
            <span className="w-2.5 h-2.5 rounded-full bg-[#F87171]" />
            <span className="w-2.5 h-2.5 rounded-full bg-[#FBBF24]" />
            <span className="w-2.5 h-2.5 rounded-full bg-[#34D399]" />
          </div>
          <span className="text-[12.5px] font-medium text-[#E2F3F2]">
            HerRoute Atlas · Pan-India Field Dossier
          </span>
        </div>
        <span className="font-mono text-[11.5px] text-[#8ECACA] tabular-nums hidden sm:inline">
          {active.coords}
        </span>
      </div>

      <div className="p-5 sm:p-7 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Kinetic Check-In & Animated Sub-Score Telemetry */}
        <div key={active.slug} className="lg:col-span-5 space-y-4 animate-panel-switch">
          <div className="p-4 rounded-[12px] bg-[#E7F7EE] border border-[#15803D]/25">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[12px] font-medium text-[#14532D]">
                Scheduled arrival check-in
              </span>
              <span className="inline-flex items-center gap-1.5 text-[11.5px] font-medium text-[#15803D] bg-[#FFFFFF] px-2 py-0.5 rounded-[6px] border border-[#15803D]/20">
                <CheckCircle2 className="w-3 h-3" strokeWidth={1.7} />
                On schedule
              </span>
            </div>
            <p className="text-[16px] font-semibold text-[#09363A]">{active.route}</p>
            <p className="font-mono text-[12px] text-[#14532D] tabular-nums mt-1">
              Next confirmation {active.checkInTime} · Grace window 30 min
            </p>
          </div>

          <div className="p-3.5 rounded-[12px] bg-[#FAF7F2] border border-[rgba(31,27,22,0.08)] space-y-2.5">
            <div className="flex items-center justify-between text-[12px]">
              <span className="font-medium text-[#1F1B16]">{active.city} corridor index</span>
              <Link
                href={`/destinations/${active.slug}`}
                className="font-medium text-[#0E4D52] hover:text-[#B8332A] inline-flex items-center gap-1 transition-[color] duration-150"
              >
                <span>Open dossier</span>
                <ArrowRight className="w-3 h-3" strokeWidth={1.6} />
              </Link>
            </div>
            {[
              { label: "Solo travel", val: active.solo, color: "bg-[#15803D]" },
              { label: "Night lighting", val: active.lighting, color: "bg-[#D97706]" },
              { label: "Transit desks", val: active.transit, color: "bg-[#2B4C8C]" },
            ].map((bar) => (
              <div key={bar.label} className="space-y-1">
                <div className="flex items-center justify-between text-[11.5px] text-[#5E554A]">
                  <span>{bar.label}</span>
                  <span className="font-mono font-semibold text-[#1F1B16] tabular-nums">
                    {(bar.val / 10).toFixed(1)}/10
                  </span>
                </div>
                <div className="h-1.5 rounded-full bg-[rgba(31,27,22,0.08)] overflow-hidden">
                  <div
                    className={`h-full rounded-full ${bar.color} transition-[width] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]`}
                    style={{ width: `${bar.val}%` }}
                  />
                </div>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div className="p-3 rounded-[12px] bg-[#E6F4F4] border border-[#0F6D72]/25">
              <span className="text-[11.5px] font-medium text-[#0E4D52] block">Coverage</span>
              <span className="font-mono text-[20px] font-semibold text-[#0E4D52] tabular-nums mt-0.5 block">
                36
              </span>
            </div>
            <div className="p-3 rounded-[12px] bg-[#FDECEC] border border-[#B8332A]/25">
              <span className="text-[11.5px] font-medium text-[#99261E] block">ERSS SOS</span>
              <span className="font-mono text-[20px] font-semibold text-[#B8332A] tabular-nums mt-0.5 block">
                112
              </span>
            </div>
            <div className="p-3 rounded-[12px] bg-[#EAEFFA] border border-[#2B4C8C]/25">
              <span className="text-[11.5px] font-medium text-[#1E3A6E] block">Local Desk</span>
              <span className="font-mono text-[20px] font-semibold text-[#2B4C8C] tabular-nums mt-0.5 block">
                {active.helpline}
              </span>
            </div>
          </div>
        </div>

        {/* Right: Interactive Corridor Selector Rows */}
        <div className="lg:col-span-7 divide-y divide-[rgba(31,27,22,0.08)] border border-[rgba(14,77,82,0.14)] rounded-[12px] bg-[#FAF7F2]">
          {CORRIDORS.map((row, idx) => {
            const isSelected = idx === activeIndex;
            return (
              <button
                key={row.slug}
                type="button"
                onClick={() => {
                  setPaused(true);
                  setActiveIndex(idx);
                }}
                className={`w-full text-left flex items-center justify-between gap-4 px-4 py-3.5 transition-[background-color] duration-150 cursor-pointer ${
                  isSelected
                    ? "bg-[#FFFFFF] border-l-[3px] border-l-[#0E4D52]"
                    : "hover:bg-[#FFFFFF]/70 border-l-[3px] border-l-transparent"
                }`}
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2.5 flex-wrap">
                    <span className="text-[14.5px] font-semibold text-[#1F1B16]">
                      {row.city}
                    </span>
                    <span className={`text-[11.5px] font-medium px-2 py-0.5 rounded-[5px] border ${row.tagBg}`}>
                      {row.state}
                    </span>
                  </div>
                  <p className="text-[12.5px] text-[#5E554A] truncate mt-1">{row.note}</p>
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  <div className="hidden sm:flex flex-col items-end gap-1">
                    <span className="font-mono text-[11px] text-[#6E655A] tabular-nums">
                      {row.coords}
                    </span>
                    <div className="w-20 h-1.5 rounded-full bg-[rgba(31,27,22,0.1)] overflow-hidden">
                      <div
                        className={`h-full rounded-full ${row.barFill} transition-[width] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]`}
                        style={{ width: `${row.pct}%` }}
                      />
                    </div>
                  </div>
                  <span
                    className={`font-mono text-[13px] font-medium tabular-nums px-2.5 py-1 rounded-[6px] border ${row.badge}`}
                  >
                    {row.score}/10
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
