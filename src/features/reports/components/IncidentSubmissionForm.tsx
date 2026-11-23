"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  Lightbulb,
  ShieldCheck,
  Shield,
  Car,
  AlertCircle,
  Navigation,
  RefreshCw,
  CheckCircle2,
  MapPin,
  ExternalLink,
} from "lucide-react";
import { submitSafetyReportAction } from "../actions";
import type { SafetyCategory } from "@/types/database.types";

const INDIAN_CITIES = [
  { name: "Jaipur (MI Road / Walled City)", lat: 26.9124, lng: 75.7873 },
  { name: "Delhi (Connaught Place / Paharganj)", lat: 28.6315, lng: 77.2167 },
  { name: "Mumbai (CSMT / Colaba)", lat: 18.9401, lng: 72.8347 },
  { name: "Bengaluru (Majestic / Church St)", lat: 12.9716, lng: 77.5946 },
  { name: "Goa (Anjuna / Panaji)", lat: 15.4989, lng: 73.8278 },
  { name: "Agra (Tajganj / Cantt)", lat: 27.1767, lng: 78.0081 },
  { name: "Kolkata (Park Street / Howrah)", lat: 22.5535, lng: 88.3512 },
  { name: "Varanasi (Dashashwamedh Ghat)", lat: 25.3076, lng: 83.0107 },
];

const CATEGORIES: { id: SafetyCategory; label: string; icon: React.ComponentType<{ className?: string }>; desc: string }[] = [
  {
    id: "poor_lighting",
    label: "Poor Street Lighting",
    icon: Lightbulb,
    desc: "Unlit stretches, non-functioning street lamps, dark corners",
  },
  {
    id: "harassment",
    label: "Harassment Alert",
    icon: AlertTriangle,
    desc: "Catcalling, aggressive staring, intimidating groups, eve-teasing",
  },
  {
    id: "safe_haven",
    label: "Safe Haven Verified",
    icon: ShieldCheck,
    desc: "24/7 chemist, all-night diner, staffed reception, women-run shop",
  },
  {
    id: "police_assistance",
    label: "Police Presence / Booth",
    icon: Shield,
    desc: "Active PCR van, police assistance kiosk, traffic police booth",
  },
  {
    id: "transport_tip",
    label: "Transit Safety Caution",
    icon: Car,
    desc: "Unmetered auto coercion, unsafe bus stop, tout cluster",
  },
  {
    id: "general_hazard",
    label: "General Safety Hazard",
    icon: AlertCircle,
    desc: "Isolated underpass, deserted alley, aggressive stray animals",
  },
];

export function IncidentSubmissionForm({ onSubmitted }: { onSubmitted?: () => void }) {
  const [category, setCategory] = useState<SafetyCategory>("poor_lighting");
  const [severity, setSeverity] = useState<number>(3);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [latitude, setLatitude] = useState<number>(26.9124);
  const [longitude, setLongitude] = useState<number>(75.7873);
  const [selectedCity, setSelectedCity] = useState("Jaipur (MI Road / Walled City)");
  const [gpsDetected, setGpsDetected] = useState(false);
  const [isLocating, setIsLocating] = useState(false);
  const [consentToPublish, setConsentToPublish] = useState(false);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successReport, setSuccessReport] = useState<{ id: string; title: string } | null>(null);

  const handleCityChange = (cityName: string) => {
    setSelectedCity(cityName);
    const city = INDIAN_CITIES.find((c) => c.name === cityName);
    if (city) {
      setLatitude(city.lat);
      setLongitude(city.lng);
      setGpsDetected(false);
    }
  };

  const handleDetectGps = () => {
    if (!navigator.geolocation) {
      setErrorMsg("Geolocation is not supported by your device browser.");
      return;
    }

    setIsLocating(true);
    setErrorMsg(null);

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLatitude(Number(pos.coords.latitude.toFixed(6)));
        setLongitude(Number(pos.coords.longitude.toFixed(6)));
        setGpsDetected(true);
        setSelectedCity("Current GPS Coordinates");
        setIsLocating(false);
      },
      (err) => {
        setIsLocating(false);
        setErrorMsg("Failed to acquire GPS position: " + err.message);
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessReport(null);

    if (!consentToPublish) {
      setErrorMsg("You must check the DPDP Act declaration before submitting.");
      return;
    }

    setIsSubmitting(true);

    try {
      const res = await submitSafetyReportAction({
        category,
        severity,
        title,
        description,
        latitude,
        longitude,
        consentToPublish: true,
      });

      if (!res.success) {
        setErrorMsg(res.error?.message || "Failed to submit report. Please review fields.");
        setIsSubmitting(false);
        return;
      }

      setSuccessReport({ id: res.data.id, title: res.data.title });
      setTitle("");
      setDescription("");
      setConsentToPublish(false);
      setIsSubmitting(false);

      if (onSubmitted) {
        onSubmitted();
      }
    } catch {
      setErrorMsg("An unexpected network error occurred while submitting your report.");
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Success Notification */}
      {successReport && (
        <div className="p-4 rounded-xl bg-emerald-950/60 border border-emerald-800 text-emerald-200 text-xs space-y-2">
          <div className="flex items-center gap-2 font-bold text-sm text-emerald-400">
            <CheckCircle2 className="w-4 h-4" />
            Report Published Successfully
          </div>
          <p>
            Your safety report &ldquo;{successReport.title}&rdquo; has been added to HerRoute&apos;s verified community ledger.
          </p>
          <div className="pt-1">
            <Link
              href="/explore"
              className="inline-flex items-center gap-1.5 text-emerald-300 font-semibold underline hover:text-white"
            >
              <span>View Pin on Live Google Map</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      )}

      {/* Error Notification */}
      {errorMsg && (
        <div className="p-3.5 rounded-xl bg-red-950/60 border border-red-800 text-red-200 text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* 1. Category Selection */}
      <div className="space-y-2.5">
        <label className="block text-xs font-bold uppercase tracking-wider text-gray-300">
          1. Select Safety Category
        </label>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {CATEGORIES.map((cat) => {
            const Icon = cat.icon;
            const isSelected = category === cat.id;
            return (
              <button
                type="button"
                key={cat.id}
                onClick={() => setCategory(cat.id)}
                className={`p-3 rounded-xl border text-left transition flex items-start gap-3 cursor-pointer ${
                  isSelected
                    ? "bg-amber-950/40 border-amber-500 text-amber-200 ring-1 ring-amber-500"
                    : "bg-gray-900/60 border-gray-800 text-gray-300 hover:border-gray-700"
                }`}
              >
                <div
                  className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                    isSelected ? "bg-amber-600 text-white" : "bg-gray-800 text-gray-400"
                  }`}
                >
                  <Icon className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <div className="text-xs font-bold leading-tight">{cat.label}</div>
                  <div className="text-[11px] text-gray-400 leading-snug mt-0.5 truncate">{cat.desc}</div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* 2. Severity Level Rating */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <label className="block text-xs font-bold uppercase tracking-wider text-gray-300">
            2. Hazard / Urgency Severity Level: Level {severity}
          </label>
          <span className="text-[11px] font-bold text-amber-400">
            {severity === 1 && "Level 1 (Low / Advisory)"}
            {severity === 2 && "Level 2 (Minor Caution)"}
            {severity === 3 && "Level 3 (Moderate Hazard)"}
            {severity === 4 && "Level 4 (High Threat / Caution)"}
            {severity === 5 && "Level 5 (Critical Danger / Urgent Avoidance)"}
          </span>
        </div>
        <div className="grid grid-cols-5 gap-2">
          {[1, 2, 3, 4, 5].map((lvl) => (
            <button
              type="button"
              key={lvl}
              onClick={() => setSeverity(lvl)}
              className={`py-2 rounded-xl text-xs font-bold transition cursor-pointer border ${
                severity === lvl
                  ? lvl >= 4
                    ? "bg-red-600 border-red-500 text-white"
                    : lvl === 3
                    ? "bg-amber-600 border-amber-500 text-white"
                    : "bg-emerald-600 border-emerald-500 text-white"
                  : "bg-gray-900 border-gray-800 text-gray-400 hover:text-white"
              }`}
            >
              Lvl {lvl}
            </button>
          ))}
        </div>
      </div>

      {/* 3. Location & GPS Coordinates */}
      <div className="space-y-2.5">
        <label className="block text-xs font-bold uppercase tracking-wider text-gray-300">
          3. Incident Location & Geotag
        </label>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-[11px] text-gray-400 mb-1">Preset Major Transit Hub / City</label>
            <select
              value={selectedCity}
              onChange={(e) => handleCityChange(e.target.value)}
              className="w-full px-3 py-2.5 bg-gray-900 border border-gray-800 rounded-xl text-xs text-white focus:outline-none focus:border-amber-500"
            >
              {INDIAN_CITIES.map((c) => (
                <option key={c.name} value={c.name}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[11px] text-gray-400 mb-1">Auto-Detect Live GPS Coordinates</label>
            <button
              type="button"
              onClick={handleDetectGps}
              disabled={isLocating}
              className="w-full flex items-center justify-center gap-2 px-3 py-2.5 bg-gray-800 hover:bg-gray-700 text-amber-300 border border-gray-700 rounded-xl text-xs font-bold transition cursor-pointer disabled:opacity-50"
            >
              {isLocating ? (
                <RefreshCw className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Navigation className="w-3.5 h-3.5 fill-current" />
              )}
              <span>{isLocating ? "Acquiring GPS..." : gpsDetected ? "✓ GPS Locked" : "Use My Live GPS"}</span>
            </button>
          </div>
        </div>

        <div className="p-2.5 rounded-xl bg-gray-900/80 border border-gray-800/80 flex items-center justify-between text-xs text-gray-400">
          <span className="flex items-center gap-1.5 font-mono text-[11px]">
            <MapPin className="w-3.5 h-3.5 text-rose-500" />
            Lat: <strong className="text-gray-200">{latitude}</strong>, Lng: <strong className="text-gray-200">{longitude}</strong>
          </span>
          <span className="text-[10px] text-gray-500">
            {gpsDetected ? "High-Accuracy GPS" : "City Center Fallback"}
          </span>
        </div>
      </div>

      {/* 4. Report Title & Detailed Observation */}
      <div className="space-y-3">
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-gray-300 mb-1">
            4. Short Headline (5–100 chars)
          </label>
          <input
            type="text"
            required
            minLength={5}
            maxLength={100}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Unlit road between Metro Gate 2 and Bus Stand"
            className="w-full px-3.5 py-2.5 bg-gray-900 border border-gray-800 rounded-xl text-xs text-white placeholder-gray-500 focus:outline-none focus:border-amber-500"
          />
        </div>

        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-gray-300 mb-1">
            5. Detailed Description & Travel Advice (min 15 chars)
          </label>
          <textarea
            required
            minLength={15}
            maxLength={1000}
            rows={4}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Describe the physical hazard, safe alternative route, or specific timing (e.g. Street lights turned off after 10 PM. Walking alone is unsafe; take the main commercial avenue instead or visit the 24/7 chemist on the left)."
            className="w-full px-3.5 py-2.5 bg-gray-900 border border-gray-800 rounded-xl text-xs text-white placeholder-gray-500 focus:outline-none focus:border-amber-500"
          />
        </div>
      </div>

      {/* 6. DPDP Act Declaration Checkbox */}
      <div className="p-3.5 rounded-xl bg-gray-900/60 border border-gray-800">
        <label className="flex items-start gap-2.5 cursor-pointer text-xs text-gray-300">
          <input
            type="checkbox"
            required
            checked={consentToPublish}
            onChange={(e) => setConsentToPublish(e.target.checked)}
            className="mt-0.5 rounded border-gray-700 text-amber-500 focus:ring-amber-500"
          />
          <span className="leading-relaxed">
            I confirm that this report is factual, non-abusive, and complies with India&apos;s DPDP Act 2023 by omitting personal names, phone numbers, and identifying personal information.
          </span>
        </label>
      </div>

      {/* Submit Button */}
      <button
        type="submit"
        disabled={isSubmitting || !title || !description || !consentToPublish}
        className="w-full py-3 px-4 bg-amber-600 hover:bg-amber-500 disabled:opacity-50 text-white font-bold text-xs uppercase tracking-wider rounded-xl shadow-lg shadow-amber-950 transition flex items-center justify-center gap-2 cursor-pointer"
      >
        {isSubmitting ? (
          <>
            <RefreshCw className="w-4 h-4 animate-spin" />
            <span>Publishing Report...</span>
          </>
        ) : (
          <>
            <AlertTriangle className="w-4 h-4" />
            <span>Publish Safety Report to Community</span>
          </>
        )}
      </button>
    </form>
  );
}
