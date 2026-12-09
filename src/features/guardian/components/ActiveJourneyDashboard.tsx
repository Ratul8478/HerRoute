"use client";

import React, { useState } from "react";
import { useJourneyGuardian } from "../useJourneyGuardian";
import type { JourneyDestination } from "../types";
import { formatDistance } from "@/lib/geo/haversine";
import {
  Navigation,
  ShieldAlert,
  AlertTriangle,
  PhoneCall,
  Clock,
  Gauge,
  Compass,
  Send,
  ArrowRight,
  Share2,
  Copy,
  Check,
} from "lucide-react";

const PRESET_JOURNEYS: JourneyDestination[] = [
  {
    id: "kolkata-airport-parkstreet",
    name: "Kolkata Netaji Subhas Airport (CCU) to Park Street",
    latitude: 22.5529,
    longitude: 88.3529,
  },
  {
    id: "howrah-station-saltlake",
    name: "Howrah Junction to Salt Lake Sector V",
    latitude: 22.5797,
    longitude: 88.4317,
  },
  {
    id: "sealdah-esplanade",
    name: "Sealdah Station to Esplanade / BBD Bagh",
    latitude: 22.5653,
    longitude: 88.3516,
  },
  {
    id: "delhi-airport-cp",
    name: "Delhi IGI Airport (T3) to Connaught Place",
    latitude: 28.6315,
    longitude: 77.2167,
  },
];

export function ActiveJourneyDashboard() {
  const { state, startJourney, confirmSafe, endJourney, triggerDevianceAlert } = useJourneyGuardian();
  const [customName, setCustomName] = useState("");
  const [customLat, setCustomLat] = useState("22.5726");
  const [customLng, setCustomLng] = useState("88.3639");
  const [copiedLiveLink, setCopiedLiveLink] = useState(false);

  const handleStartCustom = () => {
    const lat = parseFloat(customLat);
    const lng = parseFloat(customLng);
    if (isNaN(lat) || isNaN(lng)) return;

    startJourney({
      id: "custom-journey",
      name: customName.trim() || `Destination (${lat.toFixed(3)}, ${lng.toFixed(3)})`,
      latitude: lat,
      longitude: lng,
    });
  };

  const formatTimer = (secs: number) => {
    const mins = Math.floor(secs / 60);
    const s = secs % 60;
    return `${mins.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`;
  };

  const getLiveShareUrl = () => {
    const origin = typeof window !== "undefined" ? window.location.origin : "https://herroute.in";
    const lat = state.currentCoords?.latitude ?? state.destination?.latitude ?? 22.5726;
    const lng = state.currentCoords?.longitude ?? state.destination?.longitude ?? 88.3639;
    const params = new URLSearchParams({
      lat: lat.toFixed(5),
      lng: lng.toFixed(5),
      dest: state.destination?.name || "Active transit route",
      speed: String(state.speedKmh ?? 0),
      ts: String(Date.now()),
    });
    return `${origin}/share/live?${params.toString()}`;
  };

  const handleCopyLiveLink = () => {
    const url = getLiveShareUrl();
    navigator.clipboard.writeText(url);
    setCopiedLiveLink(true);
    setTimeout(() => setCopiedLiveLink(false), 2000);
  };

  const getSmsEmergencyLink = () => {
    if (!state.currentCoords) return "sms:?body=EMERGENCY! I need immediate assistance.";
    const lat = state.currentCoords.latitude.toFixed(5);
    const lng = state.currentCoords.longitude.toFixed(5);
    const mapUrl = `https://maps.google.com/?q=${lat},${lng}`;
    return `sms:?body=${encodeURIComponent(
      `EMERGENCY ALERT: Route deviance detected during my transit. Live GPS: ${lat}, ${lng} (${mapUrl}). Call me or alert police 112 immediately.`
    )}`;
  };

  return (
    <div className="space-y-6">
      {state.status === "idle" && (
        <div className="bg-[#FFFFFF] border border-[rgba(31,27,22,0.09)] border-t-[3px] border-t-[#0E4D52] rounded-[16px] p-6 shadow-[0_2px_8px_rgba(31,27,22,0.04)] space-y-6">
          <div className="flex items-start gap-3 pb-4 border-b border-[rgba(31,27,22,0.08)]">
            <span className="w-9 h-9 rounded-[8px] bg-[#E7F7EE] border border-[#15803D]/20 flex items-center justify-center text-[#15803D] shrink-0">
              <Navigation className="w-4 h-4" strokeWidth={1.6} />
            </span>
            <div>
              <h2 className="text-[16px] font-semibold text-[#1F1B16]">
                Select route or destination coordinates
              </h2>
              <p className="text-[13px] text-[#5E554A] mt-0.5">
                Start continuous ground-speed monitoring before stepping into a cab, auto, or night coach
              </p>
            </div>
          </div>

          <div className="space-y-2.5">
            <label className="text-[13px] font-semibold text-[#1F1B16] block">
              Major Indian hub presets
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {PRESET_JOURNEYS.map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => startJourney(preset)}
                  className="p-3.5 bg-[#FAF7F2] hover:bg-[#E6F4F4] border border-[rgba(31,27,22,0.1)] hover:border-[#0F6D72]/35 rounded-[10px] text-left transition-[background-color,border-color] duration-150 cursor-pointer flex items-center justify-between gap-3 group"
                >
                  <div className="min-w-0">
                    <span className="text-[13.5px] font-semibold text-[#1F1B16] block truncate">
                      {preset.name}
                    </span>
                    <span className="font-mono text-[11.5px] text-[#0E4D52] tabular-nums block mt-0.5">
                      {preset.latitude.toFixed(4)}° N, {preset.longitude.toFixed(4)}° E
                    </span>
                  </div>
                  <ArrowRight
                    className="w-4 h-4 text-[#0E4D52] shrink-0 transition-transform duration-150 group-hover:translate-x-0.5"
                    strokeWidth={1.6}
                  />
                </button>
              ))}
            </div>
          </div>

          <div className="bg-[#EAEFFA]/60 border border-[#2B4C8C]/20 rounded-[12px] p-4 space-y-3">
            <label className="text-[13px] font-semibold text-[#1E3A6E] block">
              Custom hotel or station coordinates
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <input
                type="text"
                placeholder="Destination label"
                value={customName}
                onChange={(e) => setCustomName(e.target.value)}
                className="h-9.5 bg-[#FFFFFF] border border-[rgba(31,27,22,0.14)] rounded-[8px] px-3 text-[13px] text-[#1F1B16] placeholder-[#6E655A] focus:outline-none focus:border-[#0E4D52]"
              />
              <input
                type="text"
                placeholder="Latitude (e.g. 22.5726)"
                value={customLat}
                onChange={(e) => setCustomLat(e.target.value)}
                className="h-9.5 bg-[#FFFFFF] border border-[rgba(31,27,22,0.14)] rounded-[8px] px-3 font-mono text-[13px] text-[#1F1B16] placeholder-[#6E655A] focus:outline-none focus:border-[#0E4D52]"
              />
              <input
                type="text"
                placeholder="Longitude (e.g. 88.3639)"
                value={customLng}
                onChange={(e) => setCustomLng(e.target.value)}
                className="h-9.5 bg-[#FFFFFF] border border-[rgba(31,27,22,0.14)] rounded-[8px] px-3 font-mono text-[13px] text-[#1F1B16] placeholder-[#6E655A] focus:outline-none focus:border-[#0E4D52]"
              />
            </div>
            <button
              type="button"
              onClick={handleStartCustom}
              className="w-full h-10 bg-[#0E4D52] hover:bg-[#09363A] text-[#FFFFFF] font-medium text-[13.5px] rounded-[8px] transition-[background-color] duration-150 cursor-pointer flex items-center justify-center gap-2"
            >
              <Navigation className="w-4 h-4" strokeWidth={1.6} />
              <span>Start guardian tracking</span>
            </button>
          </div>
        </div>
      )}

      {state.status === "monitoring" && (
        <div className="bg-[#FFFFFF] border-2 border-[#15803D] rounded-[16px] p-6 shadow-[0_4px_14px_rgba(21,128,61,0.08)] space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[rgba(31,27,22,0.08)]">
            <div className="flex items-start gap-2.5">
              <span className="w-2.5 h-2.5 rounded-full bg-[#15803D] mt-1.5 shrink-0" />
              <div>
                <div className="flex items-center gap-2 text-[12px] font-mono">
                  <span className="text-[#115E31] bg-[#E7F7EE] px-2 py-0.5 rounded-full font-semibold">
                    Guardian active
                  </span>
                  <span className="text-[#6E655A]">Satellite telemetry</span>
                </div>
                <h3 className="text-[17px] font-semibold text-[#1F1B16] mt-1">
                  En route to {state.destination?.name}
                </h3>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => triggerDevianceAlert("Manual verification test: off-route deviance warning.")}
                className="h-8.5 px-3 text-[12.5px] font-semibold text-[#92400E] bg-[#FEF3DC] border border-[#D97706]/30 rounded-[8px] cursor-pointer"
              >
                Test alert
              </button>
              <button
                type="button"
                onClick={endJourney}
                className="h-8.5 px-3.5 text-[12.5px] font-semibold text-[#FFFFFF] bg-[#15803D] hover:bg-[#115E31] rounded-[8px] cursor-pointer"
              >
                Mark arrived safely
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="bg-[#EAEFFA]/70 border border-[#2B4C8C]/20 p-3.5 rounded-[10px]">
              <div className="flex items-center gap-1.5 text-[12px] font-medium text-[#1E3A6E] mb-1">
                <Gauge className="w-3.5 h-3.5" strokeWidth={1.6} />
                <span>Speed</span>
              </div>
              <div className="font-mono text-[22px] font-semibold text-[#1F1B16] tabular-nums">
                {state.speedKmh ?? 0}
                <span className="text-[12px] text-[#5E554A] ml-1">km/h</span>
              </div>
            </div>

            <div className="bg-[#E6F4F4] border border-[#0F6D72]/20 p-3.5 rounded-[10px]">
              <div className="flex items-center gap-1.5 text-[12px] font-medium text-[#0E4D52] mb-1">
                <Compass className="w-3.5 h-3.5" strokeWidth={1.6} />
                <span>Remaining</span>
              </div>
              <div className="font-mono text-[22px] font-semibold text-[#1F1B16] tabular-nums">
                {state.distanceRemainingMeters != null
                  ? formatDistance(state.distanceRemainingMeters)
                  : "--"}
              </div>
            </div>

            <div className="bg-[#FEF3DC] border border-[#D97706]/20 p-3.5 rounded-[10px]">
              <div className="flex items-center gap-1.5 text-[12px] font-medium text-[#92400E] mb-1">
                <Clock className="w-3.5 h-3.5" strokeWidth={1.6} />
                <span>Est. ETA</span>
              </div>
              <div className="font-mono text-[22px] font-semibold text-[#1F1B16] tabular-nums">
                ~{state.etaMinutes ?? "--"}
                <span className="text-[12px] text-[#5E554A] ml-1">min</span>
              </div>
            </div>

            <div className="bg-[#E7F7EE] border border-[#15803D]/20 p-3.5 rounded-[10px]">
              <div className="flex items-center gap-1.5 text-[12px] font-medium text-[#115E31] mb-1">
                <Clock className="w-3.5 h-3.5 text-[#15803D]" strokeWidth={1.6} />
                <span>Elapsed</span>
              </div>
              <div className="font-mono text-[22px] font-semibold text-[#1F1B16] tabular-nums">
                {formatTimer(state.elapsedSeconds)}
              </div>
            </div>
          </div>

          <div className="pt-3 flex flex-wrap items-center justify-between gap-2.5 border-t border-[rgba(31,27,22,0.08)]">
            <div className="flex flex-wrap items-center gap-2">
              <a
                href="tel:112"
                className="h-9 px-4 bg-[#B8332A] hover:bg-[#9B271F] text-[#FFFFFF] font-medium text-[13px] font-mono rounded-[8px] inline-flex items-center gap-1.5"
              >
                <PhoneCall className="w-3.5 h-3.5" strokeWidth={1.5} />
                <span>Call 112</span>
              </a>

              <a
                href={getSmsEmergencyLink()}
                className="h-9 px-4 bg-[#0E4D52] hover:bg-[#09363A] text-[#FFFFFF] font-medium text-[13px] rounded-[8px] inline-flex items-center gap-1.5"
              >
                <Send className="w-3.5 h-3.5" strokeWidth={1.5} />
                <span>Send GPS SMS</span>
              </a>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleCopyLiveLink}
                className="h-9 px-3.5 bg-[#E6F4F4] hover:bg-[#D5ECEC] border border-[#0F6D72]/25 text-[#0E4D52] font-medium text-[13px] rounded-[8px] inline-flex items-center gap-1.5 cursor-pointer"
              >
                {copiedLiveLink ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-[#15803D]" strokeWidth={1.6} />
                    <span className="text-[#15803D]">Live link copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" strokeWidth={1.6} />
                    <span>Copy Follow-Me link</span>
                  </>
                )}
              </button>

              <a
                href={`https://wa.me/?text=${encodeURIComponent(
                  `Follow my live HerRoute journey to ${state.destination?.name || "destination"}: ${getLiveShareUrl()}`
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="h-9 px-3.5 bg-[#15803D] hover:bg-[#115E31] text-[#FFFFFF] font-medium text-[13px] rounded-[8px] inline-flex items-center gap-1.5"
              >
                <Share2 className="w-3.5 h-3.5" strokeWidth={1.6} />
                <span>Share via WhatsApp</span>
              </a>
            </div>
          </div>
        </div>
      )}

      {state.status === "caution_warning" && (
        <div className="fixed inset-0 z-50 bg-[#1F1B16]/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="max-w-md w-full bg-[#FFFFFF] border-2 border-[#D97706] rounded-[16px] p-6 text-center space-y-5 text-[#1F1B16] shadow-[0_16px_40px_rgba(31,27,22,0.22)]">
            <div className="w-14 h-14 mx-auto rounded-full bg-[#FEF3DC] border border-[#D97706]/30 flex items-center justify-center text-[#D97706]">
              <AlertTriangle className="w-7 h-7" strokeWidth={1.6} />
            </div>

            <div>
              <span className="font-mono text-[12px] font-semibold text-[#92400E] bg-[#FEF3DC] px-2.5 py-0.5 rounded-full">
                Route deviance warning
              </span>
              <h2 className="text-[22px] font-semibold text-[#1F1B16] mt-2">Are you safe?</h2>
              <p className="text-[13px] text-[#5E554A] mt-1">
                {state.alertReason || "Unexpected route detour or prolonged stationary stop detected."}
              </p>
            </div>

            <div className="bg-[#FDECEC] border border-[#D9382E]/25 p-4 rounded-[10px]">
              <span className="text-[12px] font-medium text-[#9B271F] block mb-1">Escalating in</span>
              <div className="font-mono text-[32px] font-semibold text-[#B8332A] tabular-nums">
                {formatTimer(state.countdownSeconds)}
              </div>
            </div>

            <div className="space-y-2.5">
              <button
                type="button"
                onClick={confirmSafe}
                className="w-full h-11 bg-[#15803D] hover:bg-[#115E31] text-[#FFFFFF] font-semibold text-[14px] rounded-[8px] cursor-pointer"
              >
                I am safe — dismiss alert
              </button>

              <div className="flex gap-2">
                <a
                  href="tel:112"
                  className="flex-1 h-10 bg-[#B8332A] hover:bg-[#9B271F] text-[#FFFFFF] font-medium text-[13px] rounded-[8px] flex items-center justify-center gap-1.5"
                >
                  <PhoneCall className="w-4 h-4" strokeWidth={1.5} />
                  <span>Call 112</span>
                </a>
                <a
                  href={getSmsEmergencyLink()}
                  className="flex-1 h-10 bg-[#0E4D52] hover:bg-[#09363A] text-[#FFFFFF] font-medium text-[13px] rounded-[8px] flex items-center justify-center gap-1.5"
                >
                  <Send className="w-4 h-4" strokeWidth={1.5} />
                  <span>Send SOS</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      )}

      {state.status === "escalated" && (
        <div className="fixed inset-0 z-50 bg-[#9B271F] flex flex-col justify-between p-6 text-[#FDFBF7] text-center">
          <div className="pt-10 space-y-3">
            <div className="w-16 h-16 mx-auto rounded-full bg-[#FDFBF7]/15 flex items-center justify-center">
              <ShieldAlert className="w-8 h-8" strokeWidth={1.5} />
            </div>
            <h1 className="text-[28px] font-medium tracking-[-0.02em]">
              Emergency escalation active
            </h1>
            <p className="text-[14px] text-[#FDFBF7]/85 max-w-sm mx-auto">
              Route alert went unconfirmed. Dial national emergency or dispatch your GPS SMS below.
            </p>
          </div>

          <div className="max-w-sm mx-auto w-full space-y-3 pb-8">
            <a
              href="tel:112"
              className="w-full h-12 bg-[#FDFBF7] text-[#99261E] hover:bg-[#EFE9DF] font-medium text-[16px] rounded-[10px] flex items-center justify-center gap-2 font-mono"
            >
              <PhoneCall className="w-5 h-5" strokeWidth={1.5} />
              <span>Call 112 now</span>
            </a>

            <a
              href={getSmsEmergencyLink()}
              className="w-full h-11 bg-[#1F1B16] hover:bg-[#332D25] text-[#FDFBF7] font-medium text-[14px] rounded-[10px] flex items-center justify-center gap-2"
            >
              <Send className="w-4 h-4" strokeWidth={1.5} />
              <span>Launch distress SMS</span>
            </a>

            <button
              type="button"
              onClick={confirmSafe}
              className="w-full py-2 text-[13px] text-[#FDFBF7]/80 hover:text-[#FDFBF7] cursor-pointer"
            >
              I am safe now (cancel escalation)
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
