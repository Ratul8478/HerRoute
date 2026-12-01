"use client";

import React, { useState, useMemo } from "react";
import {
  CloudRain,
  AlertTriangle,
  Compass,
  Shield,
  PhoneCall,
  CheckCircle2,
  Check,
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
  const [selectedHazard, setSelectedHazard] = useState<string>("all");
  const [selectedRegion, setSelectedRegion] = useState<string>("all");

  const [calcHazard, setCalcHazard] = useState<WeatherHazardType>("monsoon_flood");
  const [calcTransit, setCalcTransit] = useState<TransitMode>("auto_rickshaw");
  const [calcTime, setCalcTime] = useState<"daylight" | "late_night" | "early_morning">("late_night");
  const [calcSolo, setCalcSolo] = useState<boolean>(true);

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
      title: "Waterproof phone & power-bank pouch",
      desc: "Double-seal your handset and a 10,000+ mAh battery pack in zip pouches against rain and cold drain.",
    },
    {
      id: "item2",
      title: "Lower cab windows slightly before standing water",
      desc: "Roll rear windows down two inches prior to flooded stretches so doors can be exited if electronics short.",
    },
    {
      id: "item3",
      title: "Avoid flood-prone underpasses & subways",
      desc: "Ask drivers to take elevated flyovers rather than low dips like Milan Subway or Minto Bridge.",
    },
    {
      id: "item4",
      title: "Enforce 17:00 mountain ghat halt",
      desc: "Avoid hill highways in Himachal, Uttarakhand, and the Western Ghats after dusk during heavy rain.",
    },
    {
      id: "item5",
      title: "Download offline area map caches",
      desc: "Cache city safety points before hill or coastal tower outages cut mobile data.",
    },
    {
      id: "item6",
      title: "Pack dry rations & 1L sealed water",
      desc: "Keep dry snacks and drinking water on hand for multi-hour highway slide or flood delays.",
    },
    {
      id: "item7",
      title: "Identify Rail Madad (139) / rail fallback",
      desc: "Check whether elevated or underground metro corridors bypass blocked arterial roads.",
    },
    {
      id: "item8",
      title: "Enable Live Journey Guardian tracking",
      desc: "Keep route deviation monitoring active so trusted contacts retain your last verified coordinates.",
    },
  ];

  const checklistCompleted = Object.values(checkedItems).filter(Boolean).length;
  const checklistPercent = Math.round((checklistCompleted / checklistItems.length) * 100);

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

  const filteredHotspots = useMemo(() => {
    return WEATHER_HOTSPOTS.filter((h) => {
      const matchHazard = selectedHazard === "all" || h.hazardType === selectedHazard;
      const matchRegion = selectedRegion === "all" || h.region === selectedRegion;
      return matchHazard && matchRegion;
    });
  }, [selectedHazard, selectedRegion]);

  const uniqueRegions = useMemo(() => {
    return Array.from(new Set(WEATHER_HOTSPOTS.map((h) => h.region)));
  }, []);

  const getAlertBadge = (level: IMDAlertLevel) => {
    switch (level) {
      case "red":
        return (
          <span className="px-2.5 py-0.5 rounded-[5px] text-[11px] font-medium bg-[#DC2626]/[0.09] text-[#991B1B] border border-[#DC2626]/25 shrink-0">
            IMD Red &middot; Action
          </span>
        );
      case "orange":
        return (
          <span className="px-2.5 py-0.5 rounded-[5px] text-[11px] font-medium bg-[#B45309]/[0.09] text-[#92400E] border border-[#B45309]/25 shrink-0">
            IMD Orange &middot; Caution
          </span>
        );
      case "yellow":
        return (
          <span className="px-2.5 py-0.5 rounded-[5px] text-[11px] font-medium bg-[#B45309]/[0.06] text-[#854D0E] border border-[#B45309]/20 shrink-0">
            IMD Yellow &middot; Watch
          </span>
        );
      default:
        return (
          <span className="px-2.5 py-0.5 rounded-[5px] text-[11px] font-medium bg-[#15803D]/[0.08] text-[#15803D] border border-[#15803D]/25 shrink-0">
            IMD Green &middot; Normal
          </span>
        );
    }
  };

  const tierTone =
    riskResult.riskTier === "critical"
      ? {
          text: "text-[#991B1B]",
          box: "bg-[#DC2626]/[0.09] border-[#DC2626]/25 text-[#991B1B]",
        }
      : riskResult.riskTier === "high"
      ? {
          text: "text-[#92400E]",
          box: "bg-[#B45309]/[0.09] border-[#B45309]/25 text-[#92400E]",
        }
      : riskResult.riskTier === "moderate"
      ? {
          text: "text-[#854D0E]",
          box: "bg-[#B45309]/[0.06] border-[#B45309]/20 text-[#854D0E]",
        }
      : {
          text: "text-[#15803D]",
          box: "bg-[#15803D]/[0.08] border-[#15803D]/25 text-[#15803D]",
        };

  return (
    <div className="space-y-6">
      {/* Risk Calculator */}
      <div className="bg-[#FFFFFF] border border-[rgba(31,27,22,0.1)] border-t-[3px] border-t-[#D97706] rounded-[14px] p-6 space-y-5 shadow-[0_2px_6px_rgba(14,77,82,0.05)]">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-[rgba(31,27,22,0.08)]">
          <div className="flex items-start gap-2.5">
            <span className="w-8 h-8 rounded-[8px] bg-[#FEF3DC] border border-[#D97706]/30 text-[#92400E] flex items-center justify-center shrink-0 mt-0.5">
              <Compass className="w-4 h-4" strokeWidth={1.6} />
            </span>
            <div>
              <h2 className="text-base font-medium text-[#1F1B16]">
                Weather &amp; transit exposure calculator
              </h2>
              <p className="text-xs text-[#6E655A] mt-0.5">
                Estimate route vulnerability across Indian weather conditions, transport choices, and departure windows.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3.5 bg-[#FAF7F2] border border-[rgba(31,27,22,0.1)] px-4 py-3 rounded-[12px] shrink-0">
            <div className="text-right">
              <div className="text-[11px] text-[#6E655A]">Risk index</div>
              <div className={`text-sm font-semibold capitalize ${tierTone.text}`}>
                {riskResult.riskTier} exposure
              </div>
            </div>
            <div
              className={`w-12 h-12 rounded-[10px] border flex items-center justify-center font-mono tabular-nums text-lg font-semibold ${tierTone.box}`}
            >
              {riskResult.score}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
          <div className="space-y-1.5">
            <label className="block font-medium text-[#1F1B16]">Weather condition</label>
            <select
              value={calcHazard}
              onChange={(e) => setCalcHazard(e.target.value as WeatherHazardType)}
              className="w-full px-3 py-2.5 bg-[#EFE9DF]/70 border border-[rgba(31,27,22,0.14)] rounded-[8px] text-[#1F1B16] focus:outline-none focus:border-[#B8332A] focus:bg-[#FDFBF7] transition-colors"
            >
              <option value="monsoon_flood">Heavy monsoon flooding</option>
              <option value="landslide_ghat">Mountain landslide / ghat fog</option>
              <option value="dense_fog">Dense winter expressway fog</option>
              <option value="cyclone_coastal">Coastal cyclone / surge</option>
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="block font-medium text-[#1F1B16]">Transit mode</label>
            <select
              value={calcTransit}
              onChange={(e) => setCalcTransit(e.target.value as TransitMode)}
              className="w-full px-3 py-2.5 bg-[#EFE9DF]/70 border border-[rgba(31,27,22,0.14)] rounded-[8px] text-[#1F1B16] focus:outline-none focus:border-[#B8332A] focus:bg-[#FDFBF7] transition-colors"
            >
              <option value="auto_rickshaw">Open auto-rickshaw</option>
              <option value="cab">App-based cab / taxi</option>
              <option value="night_bus">Intercity night bus</option>
              <option value="metro_train">Elevated / underground metro</option>
              <option value="walking">Walking commute</option>
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="block font-medium text-[#1F1B16]">Time window</label>
            <select
              value={calcTime}
              onChange={(e) =>
                setCalcTime(e.target.value as "daylight" | "late_night" | "early_morning")
              }
              className="w-full px-3 py-2.5 bg-[#EFE9DF]/70 border border-[rgba(31,27,22,0.14)] rounded-[8px] text-[#1F1B16] focus:outline-none focus:border-[#B8332A] focus:bg-[#FDFBF7] transition-colors"
            >
              <option value="late_night">Late night (21:00 – 05:00)</option>
              <option value="early_morning">Early morning (05:00 – 09:00)</option>
              <option value="daylight">Daylight (09:00 – 17:00)</option>
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="block font-medium text-[#1F1B16]">Travel party</label>
            <button
              type="button"
              onClick={() => setCalcSolo(!calcSolo)}
              className={`w-full px-3 py-2.5 rounded-[8px] border text-left flex items-center justify-between transition-colors cursor-pointer ${
                calcSolo
                  ? "bg-[#B8332A]/[0.08] border-[#B8332A]/30 text-[#99261E] font-medium"
                  : "bg-[#EFE9DF]/70 border-[rgba(31,27,22,0.14)] text-[#1F1B16]"
              }`}
            >
              <span>{calcSolo ? "Traveling solo" : "With companion"}</span>
              <span className="text-[11px] text-[#6E655A]">
                {calcSolo ? "Higher caution" : "Standard"}
              </span>
            </button>
          </div>
        </div>

        <div className="p-4 rounded-[12px] bg-[#EFE9DF]/65 border border-[rgba(31,27,22,0.08)] space-y-3">
          <div className="flex items-start gap-2.5">
            <AlertTriangle className="w-4 h-4 text-[#B45309] shrink-0 mt-0.5" strokeWidth={1.5} />
            <div className="text-xs text-[#1F1B16] font-medium leading-relaxed">
              {riskResult.primaryWarning}
            </div>
          </div>

          <div className="pt-2.5 border-t border-[rgba(31,27,22,0.08)]">
            <div className="text-[11px] font-medium text-[#5E554A] mb-2">
              Recommended mitigations
            </div>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-[#5E554A]">
              {riskResult.mitigationSteps.map((step, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#15803D] shrink-0 mt-0.5" strokeWidth={1.5} />
                  <span>{step}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      {/* Survival Rules */}
      <div className="space-y-3.5">
        <div>
          <h3 className="text-base font-medium text-[#1F1B16] flex items-center gap-2">
            <Shield className="w-4 h-4 text-[#15803D]" strokeWidth={1.5} />
            <span>Field protocols: monsoon &amp; ghat corridors</span>
          </h3>
          <p className="text-xs text-[#6E655A] mt-0.5">
            Practical procedures for avoiding trapped vehicles and unlit mountain bottlenecks.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {WEATHER_SURVIVAL_RULES.map((rule) => (
            <div
              key={rule.id}
              className={`p-4 rounded-[12px] border border-t-[3px] flex flex-col justify-between bg-[#FFFFFF] shadow-[0_2px_6px_rgba(14,77,82,0.04)] ${
                rule.urgency === "critical"
                  ? "border-[rgba(31,27,22,0.1)] border-t-[#B8332A]"
                  : "border-[rgba(31,27,22,0.1)] border-t-[#D97706]"
              }`}
            >
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-medium text-[#1E3A6E] bg-[#EAEFFA] border border-[#2B4C8C]/20 px-2 py-0.5 rounded-[5px]">
                    {rule.scenario}
                  </span>
                  {rule.urgency === "critical" && (
                    <span className="text-[11px] font-medium text-[#99261E] bg-[#FDECEC] px-2 py-0.5 rounded-[5px]">
                      Critical
                    </span>
                  )}
                </div>
                <h4 className="text-sm font-medium text-[#1F1B16] leading-snug">{rule.title}</h4>
                <div className="p-2.5 rounded-[8px] bg-[#FEF3DC]/80 border border-[#D97706]/25 text-xs text-[#92400E] font-medium">
                  {rule.rule}
                </div>
                <p className="text-xs text-[#5E554A] leading-relaxed">{rule.rationale}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Verified Hotspots */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-medium text-[#1F1B16] flex items-center gap-2">
              <CloudRain className="w-4 h-4 text-[#99261E]" strokeWidth={1.5} />
              <span>Flood &amp; landslide bottleneck directory</span>
            </h3>
            <p className="text-xs text-[#6E655A] mt-0.5">
              Known urban waterlogging traps and highway landslide passes across India.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              value={selectedRegion}
              onChange={(e) => setSelectedRegion(e.target.value)}
              className="px-3 py-2 bg-[#FFFFFF] border border-[rgba(31,27,22,0.14)] rounded-[8px] text-xs font-medium text-[#1F1B16] focus:outline-none focus:border-[#D97706]"
            >
              <option value="all">All regions</option>
              {uniqueRegions.map((reg) => (
                <option key={reg} value={reg}>
                  {reg}
                </option>
              ))}
            </select>

            <select
              value={selectedHazard}
              onChange={(e) => setSelectedHazard(e.target.value)}
              className="px-3 py-2 bg-[#FFFFFF] border border-[rgba(31,27,22,0.14)] rounded-[8px] text-xs font-medium text-[#1F1B16] focus:outline-none focus:border-[#D97706]"
            >
              <option value="all">All hazard types</option>
              <option value="monsoon_flood">Monsoon flood</option>
              <option value="landslide_ghat">Landslide / ghat</option>
              <option value="dense_fog">Dense fog</option>
              <option value="cyclone_coastal">Cyclone surge</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredHotspots.map((hotspot) => (
            <div
              key={hotspot.id}
              className="bg-[#FFFFFF] border border-[rgba(31,27,22,0.09)] border-t-[3px] border-t-[#D97706] rounded-[14px] p-5 space-y-3.5 shadow-[0_2px_6px_rgba(31,27,22,0.04)]"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="text-xs font-medium text-[#0E4D52]">
                    {hotspot.region} &middot; {hotspot.state}
                  </div>
                  <h4 className="text-sm font-semibold text-[#1F1B16] mt-0.5">
                    {hotspot.locationName}
                  </h4>
                </div>
                {getAlertBadge(hotspot.alertLevel)}
              </div>

              <div className="space-y-2 text-xs">
                <div>
                  <span className="font-semibold text-[#B8332A]">Vulnerability: </span>
                  <span className="text-[#5E554A]">{hotspot.criticalVulnerability}</span>
                </div>

                <div className="p-3 rounded-[8px] bg-[#E7F7EE] border border-[#15803D]/25">
                  <span className="font-semibold text-[#115E31]">Solo directive: </span>
                  <span className="text-[#14532D]">{hotspot.soloFemaleAdvice}</span>
                </div>

                <div>
                  <span className="font-semibold text-[#1F1B16]">Safer alternate route: </span>
                  <span className="text-[#5E554A]">{hotspot.alternativeSafeRoute}</span>
                </div>
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-[rgba(31,27,22,0.08)] text-xs text-[#6E655A]">
                <span className="inline-flex items-center gap-1.5 font-mono tabular-nums text-[11px] font-semibold text-[#B8332A]">
                  <PhoneCall className="w-3.5 h-3.5" strokeWidth={1.6} />
                  {hotspot.emergencyHelpline}
                </span>
                <span className="text-[11px] font-medium text-[#92400E] bg-[#FEF3DC] px-2 py-0.5 rounded-full">
                  {hotspot.typicalSeason}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Interactive Packing & Preparation Checklist */}
      <div className="bg-[#FFFFFF] border border-[rgba(31,27,22,0.09)] border-t-[3px] border-t-[#15803D] rounded-[16px] p-6 space-y-4 shadow-[0_2px_6px_rgba(31,27,22,0.04)]">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3.5 border-b border-[rgba(31,27,22,0.08)]">
          <div>
            <h3 className="text-base font-semibold text-[#1F1B16] flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-[#15803D]" strokeWidth={1.6} />
              <span>Extreme weather readiness checklist</span>
            </h3>
            <p className="text-xs text-[#6E655A] mt-0.5">
              Verify pre-departure gear before heading into wet-season urban arteries or mountain corridors.
            </p>
          </div>

          <div className="inline-flex items-center gap-2 bg-[#E7F7EE] border border-[#15803D]/25 px-3 py-1.5 rounded-full text-xs font-mono tabular-nums text-[#115E31] font-semibold shrink-0">
            <span>{checklistPercent}% ready</span>
            <span className="text-[#15803D]/80">
              ({checklistCompleted}/{checklistItems.length})
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {checklistItems.map((item) => {
            const isChecked = !!checkedItems[item.id];
            return (
              <button
                key={item.id}
                type="button"
                aria-pressed={isChecked}
                onClick={() => toggleCheck(item.id)}
                className={`p-3.5 rounded-[10px] border text-left transition-colors flex items-start gap-3 cursor-pointer ${
                  isChecked
                    ? "bg-[#15803D]/[0.06] border-[#15803D]/25"
                    : "bg-[#EFE9DF]/45 border-[rgba(31,27,22,0.08)] hover:border-[rgba(31,27,22,0.16)]"
                }`}
              >
                <span
                  className={`mt-0.5 w-4 h-4 rounded-[4px] border flex items-center justify-center shrink-0 transition-colors ${
                    isChecked
                      ? "bg-[#15803D] border-[#15803D] text-[#FDFBF7]"
                      : "bg-[#FDFBF7] border-[rgba(31,27,22,0.22)]"
                  }`}
                >
                  {isChecked && <Check className="w-3 h-3" strokeWidth={2} />}
                </span>
                <div className="space-y-0.5">
                  <div className="text-xs font-medium text-[#1F1B16]">{item.title}</div>
                  <div className="text-[11px] text-[#5E554A] leading-relaxed">{item.desc}</div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* National Disaster Helplines */}
      <div className="bg-[#FFFFFF] border border-[rgba(31,27,22,0.1)] border-t-[3px] border-t-[#0E4D52] rounded-[14px] p-6 space-y-4 shadow-[0_2px_6px_rgba(14,77,82,0.05)]">
        <div className="pb-3.5 border-b border-[rgba(31,27,22,0.08)] flex items-start gap-2.5">
          <span className="w-8 h-8 rounded-[8px] bg-[#E6F4F4] border border-[#0F6D72]/25 text-[#0E4D52] flex items-center justify-center shrink-0 mt-0.5">
            <PhoneCall className="w-4 h-4" strokeWidth={1.6} />
          </span>
          <div>
            <h3 className="text-base font-medium text-[#1F1B16]">
              National disaster &amp; highway helplines
            </h3>
            <p className="text-xs text-[#6E655A] mt-0.5">
              24/7 dispatch lines across Indian coastal belts, mountain highways, and rail corridors.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {DISASTER_HELPLINES.map((h) => (
            <div
              key={h.number}
              className="p-3.5 rounded-[10px] bg-[#FAF7F2] border border-[rgba(31,27,22,0.1)] flex items-center justify-between gap-3"
            >
              <div className="min-w-0">
                <div className="text-xs font-medium text-[#1F1B16] truncate">{h.name}</div>
                <div className="text-[11px] text-[#6E655A] truncate">{h.desc}</div>
              </div>
              <a
                href={`tel:${h.number.replace(/[^0-9]/g, "")}`}
                className="px-3 py-1.5 rounded-[7px] bg-[#B8332A] hover:bg-[#9B271F] text-[#FFFFFF] font-mono tabular-nums font-medium text-xs shrink-0 transition-colors"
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
