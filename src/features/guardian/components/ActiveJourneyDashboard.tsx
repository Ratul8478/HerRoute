"use client";

import React, { useState } from "react";
import { useJourneyGuardian } from "../useJourneyGuardian";
import type { JourneyDestination } from "../types";
import { formatDistance } from "@/lib/geo/haversine";
import {
  Navigation,
  ShieldCheck,
  ShieldAlert,
  AlertTriangle,
  PhoneCall,
  Clock,
  Gauge,
  MapPin,
  Compass,
  Send,
  Volume2,
  CheckCircle2,
  XCircle,
  Sparkles,
} from "lucide-react";

const PRESET_JOURNEYS: JourneyDestination[] = [
  {
    id: "delhi-airport-cp",
    name: "Delhi IGI Airport (T3) ➔ Connaught Place",
    latitude: 28.6315,
    longitude: 77.2167,
  },
  {
    id: "jaipur-station-hotel",
    name: "Jaipur Junction ➔ MI Road / C-Scheme",
    latitude: 26.9124,
    longitude: 75.7873,
  },
  {
    id: "mumbai-csmt-bandra",
    name: "Mumbai CSMT ➔ Bandra West",
    latitude: 19.0596,
    longitude: 72.8295,
  },
  {
    id: "blr-station-indiranagar",
    name: "Bengaluru KSR Majestic ➔ Indiranagar",
    latitude: 12.9784,
    longitude: 77.6408,
  },
];

export function ActiveJourneyDashboard() {
  const { state, startJourney, confirmSafe, endJourney, triggerDevianceAlert } = useJourneyGuardian();

  const [customName, setCustomName] = useState("");
  const [customLat, setCustomLat] = useState("26.9124");
  const [customLng, setCustomLng] = useState("75.7873");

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

  const getSmsEmergencyLink = () => {
    if (!state.currentCoords) return "sms:?body=EMERGENCY! I need immediate help.";
    const lat = state.currentCoords.latitude.toFixed(5);
    const lng = state.currentCoords.longitude.toFixed(5);
    const mapUrl = `https://maps.google.com/?q=${lat},${lng}`;
    return `sms:?body=${encodeURIComponent(
      `EMERGENCY ALERT: Route deviance detected during my solo transit. My current live GPS: ${lat}, ${lng} (${mapUrl}). Please call me or alert police 112 immediately!`
    )}`;
  };

  return (
    <div className="space-y-6">
      {/* State 1: Setup / Idle */}
      {state.status === "idle" && (
        <div className="bg-[#111827] border border-gray-800 rounded-2xl p-6 shadow-xl space-y-6">
          <div className="flex items-center gap-3 pb-4 border-b border-gray-800">
            <span className="p-2.5 rounded-xl bg-rose-950 text-rose-400 border border-rose-800 shadow-md">
              <Navigation className="w-5 h-5 animate-pulse" />
            </span>
            <div>
              <h2 className="text-base font-bold text-white uppercase tracking-wider">
                Solo Journey Guardian & Deviance Sentinel
              </h2>
              <p className="text-xs text-gray-400 mt-0.5">
                Real-time transit movement tracking: monitors GPS route consistency and triggers automated welfare checks if driver deviates or makes prolonged stops
              </p>
            </div>
          </div>

          {/* Quick Route Presets */}
          <div className="space-y-3">
            <label className="text-xs font-bold text-gray-300 uppercase tracking-wider block">
              Quick Transit Hub Route Presets:
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {PRESET_JOURNEYS.map((preset) => (
                <button
                  key={preset.id}
                  onClick={() => startJourney(preset)}
                  className="p-3.5 bg-[#0a0e17] hover:bg-rose-950/20 border border-gray-800 hover:border-rose-700/60 rounded-xl text-left transition cursor-pointer flex items-center justify-between group"
                >
                  <div className="space-y-0.5">
                    <span className="text-xs font-bold text-white group-hover:text-rose-300 transition">
                      {preset.name}
                    </span>
                    <span className="text-[10px] text-gray-500 block">
                      Target: {preset.latitude.toFixed(4)}, {preset.longitude.toFixed(4)}
                    </span>
                  </div>
                  <span className="text-xs font-bold text-rose-400 bg-rose-950/80 px-2.5 py-1 rounded-lg border border-rose-900 shrink-0">
                    Track ➔
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Custom Destination Setup */}
          <div className="bg-[#0a0e17] border border-gray-800/80 rounded-xl p-4 space-y-3">
            <label className="text-xs font-bold text-gray-300 uppercase tracking-wider block">
              Or Enter Custom Hotel / Destination Coordinates:
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <input
                type="text"
                placeholder="Destination Name (e.g. Radisson Blu)"
                value={customName}
                onChange={(e) => setCustomName(e.target.value)}
                className="bg-gray-900 border border-gray-800 rounded-xl px-3 py-2 text-xs text-white placeholder-gray-600 focus:outline-none focus:border-rose-500"
              />
              <input
                type="text"
                placeholder="Target Latitude (e.g. 26.9124)"
                value={customLat}
                onChange={(e) => setCustomLat(e.target.value)}
                className="bg-gray-900 border border-gray-800 rounded-xl px-3 py-2 text-xs text-white placeholder-gray-600 focus:outline-none focus:border-rose-500"
              />
              <input
                type="text"
                placeholder="Target Longitude (e.g. 75.7873)"
                value={customLng}
                onChange={(e) => setCustomLng(e.target.value)}
                className="bg-gray-900 border border-gray-800 rounded-xl px-3 py-2 text-xs text-white placeholder-gray-600 focus:outline-none focus:border-rose-500"
              />
            </div>
            <button
              onClick={handleStartCustom}
              className="w-full py-3 bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs rounded-xl shadow-lg shadow-rose-950 transition cursor-pointer flex items-center justify-center gap-2"
            >
              <Navigation className="w-4 h-4" />
              <span>Activate Live Journey Guardian</span>
            </button>
          </div>
        </div>
      )}

      {/* State 2: Monitoring HUD */}
      {state.status === "monitoring" && (
        <div className="space-y-4">
          <div className="bg-[#111827] border-2 border-emerald-600/70 rounded-2xl p-6 shadow-2xl space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-gray-800">
              <div className="flex items-center gap-2.5">
                <span className="w-3 h-3 rounded-full bg-emerald-500 animate-ping shrink-0" />
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-black uppercase text-emerald-300 bg-emerald-950 px-2 py-0.5 rounded border border-emerald-800">
                      GUARDIAN SHIELD ACTIVE
                    </span>
                    <span className="text-xs text-gray-400">Continuous Satellite GPS Tracking</span>
                  </div>
                  <h3 className="text-base font-bold text-white mt-1">
                    En Route to: {state.destination?.name}
                  </h3>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => triggerDevianceAlert("Manual test: Off-route deviation alert triggered.")}
                  className="text-xs text-amber-400 hover:text-amber-300 bg-amber-950/60 border border-amber-900 px-3 py-1.5 rounded-lg transition cursor-pointer"
                >
                  Test Deviance Warning
                </button>
                <button
                  onClick={endJourney}
                  className="text-xs text-emerald-300 font-bold bg-emerald-950/80 border border-emerald-800 px-3.5 py-1.5 rounded-lg hover:bg-emerald-900 transition cursor-pointer"
                >
                  Arrived Safely ✓
                </button>
              </div>
            </div>

            {/* Live Metrics HUD Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="bg-[#0a0e17] border border-gray-800 p-3.5 rounded-xl text-center">
                <div className="flex items-center justify-center gap-1 text-[11px] font-bold text-gray-400 mb-1">
                  <Gauge className="w-3.5 h-3.5 text-rose-400" />
                  <span>SPEED</span>
                </div>
                <div className="text-2xl font-black text-white">
                  {state.speedKmh ?? 0}
                  <span className="text-xs text-gray-500 font-normal ml-1">km/h</span>
                </div>
              </div>

              <div className="bg-[#0a0e17] border border-gray-800 p-3.5 rounded-xl text-center">
                <div className="flex items-center justify-center gap-1 text-[11px] font-bold text-gray-400 mb-1">
                  <Compass className="w-3.5 h-3.5 text-blue-400" />
                  <span>REMAINING</span>
                </div>
                <div className="text-2xl font-black text-white">
                  {state.distanceRemainingMeters != null
                    ? formatDistance(state.distanceRemainingMeters)
                    : "Calculating..."}
                </div>
              </div>

              <div className="bg-[#0a0e17] border border-gray-800 p-3.5 rounded-xl text-center">
                <div className="flex items-center justify-center gap-1 text-[11px] font-bold text-gray-400 mb-1">
                  <Clock className="w-3.5 h-3.5 text-amber-400" />
                  <span>EST. TIME</span>
                </div>
                <div className="text-2xl font-black text-white">
                  ~{state.etaMinutes ?? "--"}
                  <span className="text-xs text-gray-500 font-normal ml-1">mins</span>
                </div>
              </div>

              <div className="bg-[#0a0e17] border border-gray-800 p-3.5 rounded-xl text-center">
                <div className="flex items-center justify-center gap-1 text-[11px] font-bold text-gray-400 mb-1">
                  <Clock className="w-3.5 h-3.5 text-emerald-400" />
                  <span>ELAPSED</span>
                </div>
                <div className="text-2xl font-black text-white font-mono">
                  {formatTimer(state.elapsedSeconds)}
                </div>
              </div>
            </div>

            {/* Tactical 1-Tap Action Bar */}
            <div className="pt-2 flex flex-wrap items-center justify-between gap-3 border-t border-gray-800/80">
              <a
                href="tel:112"
                className="flex items-center gap-2 px-4 py-2 bg-red-600 hover:bg-red-500 text-white font-bold text-xs rounded-xl shadow-md transition cursor-pointer"
              >
                <PhoneCall className="w-3.5 h-3.5" />
                <span>Call 112</span>
              </a>

              <a
                href={getSmsEmergencyLink()}
                className="flex items-center gap-2 px-4 py-2 bg-rose-700 hover:bg-rose-600 text-white font-bold text-xs rounded-xl shadow-md transition cursor-pointer"
              >
                <Send className="w-3.5 h-3.5" />
                <span>Send GPS SOS</span>
              </a>
            </div>
          </div>
        </div>
      )}

      {/* State 3: Route Deviance Caution Warning */}
      {state.status === "caution_warning" && (
        <div className="fixed inset-0 z-50 bg-[#0a0e17]/95 backdrop-blur-md flex items-center justify-center p-4">
          <div className="max-w-md w-full bg-[#111827] border-2 border-amber-600 rounded-3xl p-6 shadow-2xl text-center space-y-5 animate-pulse">
            <div className="w-16 h-16 mx-auto rounded-full bg-amber-600/20 border-2 border-amber-500 flex items-center justify-center text-amber-400">
              <AlertTriangle className="w-8 h-8" />
            </div>

            <div>
              <span className="text-xs font-black uppercase tracking-wider text-amber-400 bg-amber-950 px-2.5 py-1 rounded-full border border-amber-800">
                Route Deviance Warning
              </span>
              <h2 className="text-xl font-black text-white mt-2">Are You Safe?</h2>
              <p className="text-xs text-amber-200/90 mt-1 max-w-sm mx-auto">
                {state.alertReason || "We detected an unexpected route deviation or prolonged stationary stop."}
              </p>
            </div>

            <div className="bg-black/50 p-4 rounded-2xl border border-gray-800 space-y-1">
              <span className="text-[11px] text-gray-400 uppercase font-semibold">Automatic Emergency Escalation In:</span>
              <div className="text-3xl font-black text-amber-400 font-mono">
                {formatTimer(state.countdownSeconds)}
              </div>
            </div>

            <div className="space-y-2.5 pt-2">
              <button
                onClick={confirmSafe}
                className="w-full py-3.5 bg-emerald-600 hover:bg-emerald-500 text-white font-black text-sm rounded-xl shadow-lg shadow-emerald-950 transition cursor-pointer"
              >
                ✓ I Am Safe (Dismiss Alert)
              </button>

              <div className="flex gap-2">
                <a
                  href="tel:112"
                  className="flex-1 py-2.5 bg-red-600 hover:bg-red-500 text-white font-bold text-xs rounded-xl shadow-md transition cursor-pointer flex items-center justify-center gap-1.5"
                >
                  <PhoneCall className="w-4 h-4" />
                  <span>Call 112</span>
                </a>
                <a
                  href={getSmsEmergencyLink()}
                  className="flex-1 py-2.5 bg-rose-700 hover:bg-rose-600 text-white font-bold text-xs rounded-xl shadow-md transition cursor-pointer flex items-center justify-center gap-1.5"
                >
                  <Send className="w-4 h-4" />
                  <span>Dispatch SOS</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* State 4: Escalated Distress Mode */}
      {state.status === "escalated" && (
        <div className="fixed inset-0 z-50 bg-red-950 flex flex-col justify-between p-6 text-white text-center">
          <div className="pt-8 space-y-3">
            <div className="w-20 h-20 mx-auto rounded-full bg-red-600 flex items-center justify-center animate-bounce shadow-2xl">
              <ShieldAlert className="w-10 h-10" />
            </div>
            <h1 className="text-3xl font-black tracking-tight">EMERGENCY ESCALATION ACTIVE</h1>
            <p className="text-sm text-red-200 max-w-sm mx-auto">
              You did not confirm safety after the route deviance alert. Take immediate action below.
            </p>
          </div>

          <div className="max-w-sm mx-auto w-full space-y-3">
            <a
              href="tel:112"
              className="w-full py-4 bg-white text-red-700 hover:bg-red-100 font-black text-lg rounded-2xl shadow-2xl transition cursor-pointer flex items-center justify-center gap-2"
            >
              <PhoneCall className="w-6 h-6 fill-current" />
              <span>DIAL 112 NOW</span>
            </a>

            <a
              href={getSmsEmergencyLink()}
              className="w-full py-3.5 bg-red-800 hover:bg-red-700 text-white font-bold text-sm rounded-xl transition cursor-pointer flex items-center justify-center gap-2 border border-red-600"
            >
              <Send className="w-5 h-5" />
              <span>Launch Distress SMS to Contacts</span>
            </a>

            <button
              onClick={confirmSafe}
              className="w-full py-2.5 text-xs text-red-300 hover:text-white transition cursor-pointer"
            >
              I Am Safe Now (Cancel Escalation)
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
