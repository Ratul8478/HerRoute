"use client";

import React, { useState, useMemo } from "react";
import Link from "next/link";
import {
  CloudRain,
  AlertTriangle,
  Wind,
  Compass,
  Shield,
  PhoneCall,
  CheckCircle2,
  Navigation,
  Car,
  Train,
  Clock,
  Layers,
  Sparkles,
  Info,
  ExternalLink,
} from "lucide-react";
import {
  WEATHER_HOTSPOTS,
  WEATHER_SURVIVAL_RULES,
  DISASTER_HELPLINES,
  calculateWeatherTransitRisk,
} from "../data";
import type {
  IMDAlertLevel,
  WeatherHazardType,
  TransitMode,
  WeatherRiskAssessmentInput,
} from "../types";

export function WeatherSafetyHub() {
  // Hotspot Filters
  const [selectedHazard, setSelectedHazard] = useState<string>("all");
  const [selectedRegion, setSelectedRegion] = useState<string>("all");

  // Risk Calculator State
  const [calcHazard, setCalcHazard] = useState<WeatherHazardType>("monsoon_flood");
  const [calcTransit, setCalcTransit] = useState<TransitMode>("auto_rickshaw");
  const [calcTime, setCalcTime] = useState<"daylight" | "late_night" | "early_morning">("late_night");
  const [calcSolo, setCalcSolo] = useState<boolean>(true);

  // Survival Checklist Interactive State
  const [checkedItems, setCheckedItems] = useState<Record<string, boolean>>({
    item1: true,
    item2: true,
  });

  const toggleCheck = (id: string) => {
    setCheckedItems((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const checklistItems = [
    {
      id: "item1",
      title: "Sealed Waterproof Phone & Power Bank Pouch",
      desc: "Double-bag phone and at least one 10,000+ mAh power bank in zip-lock bags to prevent moisture damage and cold discharge.",
    },
    {
      id: "item2",
      title: "2-Inch Electric Window Lowering in Cabs",
      desc: "Before entering standing water, roll down rear windows 2 inches to ensure mechanical escape if electrical system shorts.",
    },
    {
      id: "item3",
      title: "Subway & Underpass Avoidance Verification",
      desc: "Instruct cab/auto driver to avoid known flood traps (Milan Subway, Minto Bridge, Pul Prahladpur) and use flyovers.",
    },
    {
      id: "item4",
      title: "5:00 PM Mountain Ghat Curfew Enforced",
      desc: "Halt all hillside highway travel before darkness in Himachal, Uttarakhand, and Western Ghats during monsoon.",
    },
    {
      id: "item5",
      title: "Downloaded Offline Emergency Maps",
      desc: "Ensure local city safety havens and emergency routes are cached offline on HerRoute before cellular towers lose power.",
    },
    {
      id: "item6",
      title: "High-Calorie Snacks & Bottled Water Standby",
      desc: "Keep dry nuts and 1L sealed water bottle in daypack in case of multi-hour highway gridlock or landslide stoppages.",
    },
    {
      id: "item7",
      title: "Rail Madad (139) / Train Alternative Identified",
      desc: "Identify whether an elevated or underground railway alternative exists if surface highway is blocked.",
    },
    {
      id: "item8",
      title: "Live Journey Guardian Activated on HerRoute",
      desc: "Start HerRoute GPS deviance sentinel so trusted family members have live track of your position.",
    },
  ];

  const checklistCompleted = Object.values(checkedItems).filter(Boolean).length;
  const checklistPercent = Math.round((checklistCompleted / checklistItems.length) * 100);

  // Dynamic Risk Calculation
  const riskResult = useMemo(() => {
    const input: WeatherRiskAssessmentInput = {
      region: selectedRegion === "all" ? "General India" : selectedRegion,
      hazardType: calcHazard,
      transitMode: calcTransit,
      timeOfDay: calcTime,
      hasCompanion: !calcSolo,
    };
    return calculateWeatherTransitRisk(input);
  }, [selectedRegion, calcHazard, calcTransit, calcTime, calcSolo]);

  // Filtered Hotspots
  const filteredHotspots = useMemo(() => {
    return WEATHER_HOTSPOTS.filter((h) => {
      const matchHazard = selectedHazard === "all" || h.hazardType === selectedHazard;
      const matchRegion = selectedRegion === "all" || h.region === selectedRegion;
      return matchHazard && matchRegion;
    });
  }, [selectedHazard, selectedRegion]);

  const uniqueRegions = useMemo(() => {
    const set = new Set(WEATHER_HOTSPOTS.map((h) => h.region));
    return Array.from(set);
  }, []);

  const getAlertBadge = (level: IMDAlertLevel) => {
    switch (level) {
      case "red":
        return (
          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-red-950 text-red-300 border border-red-700 animate-pulse">
            IMD Red Alert · Take Action
          </span>
        );
      case "orange":
        return (
          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-amber-950 text-amber-300 border border-amber-700">
            IMD Orange Alert · Be Prepared
          </span>
        );
      case "yellow":
        return (
          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-yellow-950 text-yellow-300 border border-yellow-700">
            IMD Yellow Alert · Watch
          </span>
        );
      default:
        return (
          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-emerald-950 text-emerald-300 border border-emerald-700">
            IMD Green · Normal
          </span>
        );
    }
  };

  return (
    <div className="space-y-8">
      {/* 1. Tactical Weather Transit Risk Calculator */}
      <div className="bg-[#111827] border border-cyan-900/50 rounded-2xl p-6 shadow-2xl relative overflow-hidden">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-gray-800">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-cyan-400 bg-cyan-950 px-2.5 py-0.5 rounded-full border border-cyan-800 flex items-center gap-1.5 w-fit">
              <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-ping" />
              Dynamic Situational Engine
            </span>
            <h2 className="text-lg sm:text-xl font-black text-white mt-2 flex items-center gap-2">
              <Compass className="w-5 h-5 text-cyan-400" />
              Monsoon & Extreme Weather Risk Calculator
            </h2>
            <p className="text-xs text-gray-400 mt-0.5">
              Input your trip parameters to assess real-world physical and vulnerability risks across Indian transit corridors.
            </p>
          </div>

          {/* Real-time calculated score display */}
          <div className="flex items-center gap-4 bg-gray-950/80 border border-gray-800 p-3.5 rounded-2xl shrink-0">
            <div className="text-right">
              <div className="text-[10px] uppercase font-bold text-gray-400">Risk Assessment</div>
              <div
                className={`text-sm font-black uppercase tracking-wide ${
                  riskResult.riskTier === "critical"
                    ? "text-red-400"
                    : riskResult.riskTier === "high"
                    ? "text-amber-400"
                    : riskResult.riskTier === "moderate"
                    ? "text-yellow-400"
                    : "text-emerald-400"
                }`}
              >
                {riskResult.riskTier} Threat
              </div>
            </div>
            <div
              className={`w-14 h-14 rounded-xl flex items-center justify-center font-black text-xl border shadow-lg ${
                riskResult.riskTier === "critical"
                  ? "bg-red-950 border-red-700 text-red-200 shadow-red-950"
                  : riskResult.riskTier === "high"
                  ? "bg-amber-950 border-amber-700 text-amber-200 shadow-amber-950"
                  : riskResult.riskTier === "moderate"
                  ? "bg-yellow-950 border-yellow-700 text-yellow-200 shadow-yellow-950"
                  : "bg-emerald-950 border-emerald-700 text-emerald-200 shadow-emerald-950"
              }`}
            >
              {riskResult.score}
            </div>
          </div>
        </div>

        {/* Calculator Interactive Controls */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-5">
          {/* Hazard Selection */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-gray-300">Weather Condition</label>
            <select
              value={calcHazard}
              onChange={(e) => setCalcHazard(e.target.value as WeatherHazardType)}
              className="w-full px-3 py-2 bg-gray-900 border border-gray-800 rounded-xl text-xs text-white focus:outline-none focus:border-cyan-500"
            >
              <option value="monsoon_flood">Heavy Monsoon Flooding</option>
              <option value="landslide_ghat">Mountain Landslide / Ghat Fog</option>
              <option value="dense_fog">Dense Winter Expressway Fog</option>
              <option value="cyclone_coastal">Coastal Cyclone / Surge</option>
            </select>
          </div>

          {/* Transit Mode Selection */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-gray-300">Planned Transit Mode</label>
            <select
              value={calcTransit}
              onChange={(e) => setCalcTransit(e.target.value as TransitMode)}
              className="w-full px-3 py-2 bg-gray-900 border border-gray-800 rounded-xl text-xs text-white focus:outline-none focus:border-cyan-500"
            >
              <option value="auto_rickshaw">Open Auto-Rickshaw (3-Wheeler)</option>
              <option value="cab">App-Based Cab / Taxi</option>
              <option value="night_bus">Intercity Night Bus</option>
              <option value="metro_train">Elevated / Underground Metro</option>
              <option value="walking">Walking / Pedestrian Commute</option>
            </select>
          </div>

          {/* Time of Day */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-gray-300">Time of Transit</label>
            <select
              value={calcTime}
              onChange={(e) => setCalcTime(e.target.value as any)}
              className="w-full px-3 py-2 bg-gray-900 border border-gray-800 rounded-xl text-xs text-white focus:outline-none focus:border-cyan-500"
            >
              <option value="late_night">Late Night (9:00 PM – 5:00 AM)</option>
              <option value="early_morning">Early Morning (5:00 AM – 9:00 AM)</option>
              <option value="daylight">Broad Daylight (9:00 AM – 5:00 PM)</option>
            </select>
          </div>

          {/* Traveling Solo vs Accompanied */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-gray-300">Travel Party</label>
            <button
              type="button"
              onClick={() => setCalcSolo(!calcSolo)}
              className={`w-full px-3 py-2 rounded-xl text-xs font-bold border transition text-left flex items-center justify-between cursor-pointer ${
                calcSolo
                  ? "bg-rose-950/60 border-rose-800 text-rose-200"
                  : "bg-gray-900 border-gray-800 text-gray-300"
              }`}
            >
              <span>{calcSolo ? "Solo Female Traveler" : "Traveling with Companion"}</span>
              <span className="text-[10px] opacity-75">{calcSolo ? "Higher Caution" : "Standard"}</span>
            </button>
          </div>
        </div>

        {/* Calculator Output Insights */}
        <div className="mt-5 p-4 rounded-xl bg-gray-950/90 border border-gray-800 space-y-3">
          <div className="flex items-start gap-2.5">
            <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
            <div className="text-xs text-gray-200 font-semibold leading-relaxed">
              {riskResult.primaryWarning}
            </div>
          </div>

          <div className="pt-2 border-t border-gray-900">
            <div className="text-[11px] font-bold uppercase tracking-wider text-cyan-400 mb-2">
              Mandatory Actionable Mitigations:
            </div>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-gray-300">
              {riskResult.mitigationSteps.map((step, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-cyan-400 shrink-0 mt-0.5" />
                  <span>{step}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      {/* 2. Critical Survival Directives for Solo Travelers */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <Shield className="w-4 h-4 text-emerald-400" />
              Field Survival Rules: Monsoon & Hill-Station Transits
            </h3>
            <p className="text-xs text-gray-400">
              Tested protocols that prevent entrapment in waterlogged vehicles or unlit landslide zones.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {WEATHER_SURVIVAL_RULES.map((rule) => (
            <div
              key={rule.id}
              className={`p-4 rounded-xl border flex flex-col justify-between ${
                rule.urgency === "critical"
                  ? "bg-red-950/20 border-red-900/40"
                  : "bg-gray-900/60 border-gray-800"
              }`}
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-rose-400 bg-rose-950/60 px-2 py-0.5 rounded border border-rose-900/60">
                    {rule.scenario}
                  </span>
                  {rule.urgency === "critical" && (
                    <span className="text-[10px] font-bold text-red-400 animate-pulse">Critical</span>
                  )}
                </div>
                <h4 className="text-sm font-bold text-white leading-snug">{rule.title}</h4>
                <div className="p-2 rounded-lg bg-black/40 border border-gray-800 text-xs text-amber-200 font-medium">
                  {rule.rule}
                </div>
                <p className="text-xs text-gray-400 leading-relaxed">{rule.rationale}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 3. High-Risk Transit Hotspot Directory */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <CloudRain className="w-5 h-5 text-indigo-400" />
              Verified Indian Flood & Landslide Hotspots
            </h3>
            <p className="text-xs text-gray-400">
              Specific urban bottlenecks and highway mountain ghats with documented flood and slide patterns.
            </p>
          </div>

          {/* Filter Chips */}
          <div className="flex flex-wrap items-center gap-2">
            <select
              value={selectedRegion}
              onChange={(e) => setSelectedRegion(e.target.value)}
              className="px-3 py-1.5 bg-gray-900 border border-gray-800 rounded-lg text-xs text-gray-200 focus:outline-none focus:border-indigo-500"
            >
              <option value="all">All Regions</option>
              {uniqueRegions.map((reg) => (
                <option key={reg} value={reg}>
                  {reg}
                </option>
              ))}
            </select>

            <select
              value={selectedHazard}
              onChange={(e) => setSelectedHazard(e.target.value)}
              className="px-3 py-1.5 bg-gray-900 border border-gray-800 rounded-lg text-xs text-gray-200 focus:outline-none focus:border-indigo-500"
            >
              <option value="all">All Hazard Types</option>
              <option value="monsoon_flood">Monsoon Flood</option>
              <option value="landslide_ghat">Landslide / Ghat</option>
              <option value="dense_fog">Dense Fog</option>
              <option value="cyclone_coastal">Cyclone Surge</option>
            </select>
          </div>
        </div>

        {/* Hotspots Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredHotspots.map((hotspot) => (
            <div
              key={hotspot.id}
              className="bg-[#111827] border border-gray-800 rounded-xl p-5 space-y-4 hover:border-gray-700 transition"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="text-[11px] font-semibold text-gray-400">
                    {hotspot.region} · {hotspot.state}
                  </div>
                  <h4 className="text-base font-bold text-white mt-0.5">{hotspot.locationName}</h4>
                </div>
                {getAlertBadge(hotspot.alertLevel)}
              </div>

              <div className="space-y-2 text-xs">
                <div>
                  <span className="font-semibold text-rose-400">Vulnerability: </span>
                  <span className="text-gray-300">{hotspot.criticalVulnerability}</span>
                </div>

                <div className="p-3 rounded-lg bg-gray-950/80 border border-gray-800/80">
                  <span className="font-bold text-emerald-400">Solo Traveler Directive: </span>
                  <span className="text-gray-200">{hotspot.soloFemaleAdvice}</span>
                </div>

                <div>
                  <span className="font-semibold text-cyan-400">Alternative Safe Route: </span>
                  <span className="text-gray-300">{hotspot.alternativeSafeRoute}</span>
                </div>
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-gray-800/80 text-xs text-gray-400">
                <span className="flex items-center gap-1 font-mono text-[11px] text-gray-300">
                  <PhoneCall className="w-3.5 h-3.5 text-rose-400" />
                  {hotspot.emergencyHelpline}
                </span>
                <span className="text-[11px] text-gray-500">{hotspot.typicalSeason}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 4. Interactive Solo Packing & Preparation Checklist */}
      <div className="bg-[#111827] border border-gray-800 rounded-2xl p-6 shadow-xl space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-gray-800">
          <div>
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-emerald-400" />
              Solo Female Traveler Extreme Weather Readiness Checklist
            </h3>
            <p className="text-xs text-gray-400">
              Interactive pre-trip inspection before venturing into flood-prone zones or mountain highway corridors.
            </p>
          </div>

          <div className="flex items-center gap-2 bg-gray-950 px-3.5 py-1.5 rounded-xl border border-gray-800 text-xs font-bold text-emerald-400 shrink-0">
            <span>{checklistPercent}% Prepared</span>
            <span className="text-gray-500">({checklistCompleted}/{checklistItems.length})</span>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {checklistItems.map((item) => {
            const isChecked = !!checkedItems[item.id];
            return (
              <div
                key={item.id}
                onClick={() => toggleCheck(item.id)}
                className={`p-3.5 rounded-xl border text-left transition flex items-start gap-3 cursor-pointer ${
                  isChecked
                    ? "bg-emerald-950/20 border-emerald-800/60 text-gray-200"
                    : "bg-gray-900/50 border-gray-800 text-gray-400 hover:border-gray-700"
                }`}
              >
                <input
                  type="checkbox"
                  checked={isChecked}
                  onChange={() => toggleCheck(item.id)}
                  className="mt-1 rounded border-gray-700 text-emerald-500 focus:ring-emerald-500"
                />
                <div className="space-y-0.5">
                  <div className={`text-xs font-bold ${isChecked ? "text-emerald-300" : "text-gray-300"}`}>
                    {item.title}
                  </div>
                  <div className="text-[11px] text-gray-400 leading-relaxed">{item.desc}</div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 5. Authoritative Disaster Response Directory */}
      <div className="bg-gradient-to-r from-gray-900 via-[#10131d] to-gray-900 border border-gray-800 rounded-2xl p-6 shadow-xl space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-gray-800">
          <div>
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <PhoneCall className="w-5 h-5 text-red-500" />
              National Disaster & Highway Emergency Helplines
            </h3>
            <p className="text-xs text-gray-400">
              Immediate national helplines operating 24/7 across India with priority satellite links.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {DISASTER_HELPLINES.map((h) => (
            <div
              key={h.number}
              className="p-3.5 rounded-xl bg-gray-950/80 border border-gray-800/80 flex items-center justify-between gap-3"
            >
              <div className="min-w-0">
                <div className="text-xs font-bold text-white truncate">{h.name}</div>
                <div className="text-[10px] text-gray-400 truncate">{h.desc}</div>
              </div>
              <a
                href={`tel:${h.number.replace(/[^0-9]/g, "")}`}
                className="px-3 py-1.5 rounded-lg bg-red-700 hover:bg-red-600 text-white font-mono font-bold text-xs shrink-0 shadow-md transition"
              >
                {h.number}
              </a>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
