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
  { name: "Kolkata (Park Street / Howrah)", lat: 22.5726, lng: 88.3639 },
  { name: "Siliguri / Darjeeling (North Bengal)", lat: 26.7271, lng: 88.3953 },
  { name: "Delhi (Connaught Place / Paharganj)", lat: 28.6315, lng: 77.2167 },
  { name: "Mumbai (CSMT / Colaba)", lat: 18.9401, lng: 72.8347 },
  { name: "Bengaluru (Majestic / Church St)", lat: 12.9716, lng: 77.5946 },
  { name: "Jaipur (MI Road / Walled City)", lat: 26.9124, lng: 75.7873 },
  { name: "Goa (Anjuna / Panaji)", lat: 15.4989, lng: 73.8278 },
  { name: "Varanasi (Dashashwamedh Ghat)", lat: 25.3076, lng: 83.0107 },
];

const CATEGORIES: {
  id: SafetyCategory;
  label: string;
  icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
  desc: string;
}[] = [
  { id: "poor_lighting", label: "Poor street lighting", icon: Lightbulb, desc: "Unlit stretches or dark lanes" },
  { id: "harassment", label: "Harassment alert", icon: AlertTriangle, desc: "Staring, catcalling, or intimidation" },
  { id: "safe_haven", label: "Safe haven verified", icon: ShieldCheck, desc: "24/7 chemist, hotel, or staffed lobby" },
  { id: "police_assistance", label: "Police booth", icon: Shield, desc: "Active PCR van or aid kiosk" },
  { id: "transport_tip", label: "Transit note", icon: Car, desc: "Prepaid booth or metered cab rank" },
  { id: "general_hazard", label: "General hazard", icon: AlertCircle, desc: "Isolated underpass or street warning" },
];

export function IncidentSubmissionForm({ onSubmitted }: { onSubmitted?: () => void }) {
  const [category, setCategory] = useState<SafetyCategory>("poor_lighting");
  const [severity, setSeverity] = useState<number>(3);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [latitude, setLatitude] = useState<number>(22.5726);
  const [longitude, setLongitude] = useState<number>(88.3639);
  const [selectedCity, setSelectedCity] = useState("Kolkata (Park Street / Howrah)");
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
      setErrorMsg("Geolocation is not supported by your browser.");
      return;
    }

    setIsLocating(true);
    setErrorMsg(null);

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLatitude(Number(pos.coords.latitude.toFixed(6)));
        setLongitude(Number(pos.coords.longitude.toFixed(6)));
        setGpsDetected(true);
        setSelectedCity("Current GPS coordinates");
        setIsLocating(false);
      },
      (err) => {
        setIsLocating(false);
        setErrorMsg("Failed to acquire GPS: " + err.message);
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessReport(null);

    if (!consentToPublish) {
      setErrorMsg("Check the DPDP declaration before submitting.");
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
        setErrorMsg(res.error?.message || "Failed to submit report.");
        setIsSubmitting(false);
        return;
      }

      setSuccessReport({ id: res.data.id, title: res.data.title });
      setTitle("");
      setDescription("");
      setConsentToPublish(false);
      setIsSubmitting(false);
      if (onSubmitted) onSubmitted();
    } catch {
      setErrorMsg("Unexpected network error while submitting report.");
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {successReport && (
        <div className="p-4 rounded-[10px] bg-[#E7F7EE] border border-[#15803D]/25 text-[#115E31] text-[13px] space-y-2">
          <div className="flex items-center gap-2 font-semibold text-[14px]">
            <CheckCircle2 className="w-4 h-4 text-[#15803D]" strokeWidth={1.6} />
            <span>Observation published</span>
          </div>
          <p>Added &ldquo;{successReport.title}&rdquo; to the verified community ledger.</p>
          <Link
            href="/explore"
            className="inline-flex items-center gap-1.5 font-semibold text-[#0E4D52] underline"
          >
            <span>View on live map</span>
            <ExternalLink className="w-3.5 h-3.5" strokeWidth={1.5} />
          </Link>
        </div>
      )}

      {errorMsg && (
        <div className="p-3 rounded-[8px] bg-[#FDECEC] border border-[#D9382E]/30 text-[#9B271F] text-[13px] flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" strokeWidth={1.5} />
          <span>{errorMsg}</span>
        </div>
      )}

      <div className="space-y-2">
        <label className="block text-[13px] font-semibold text-[#1F1B16]">
          Category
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
                className={`p-3 rounded-[10px] border text-left transition-[background-color,border-color,color] duration-150 flex items-start gap-3 cursor-pointer ${
                  isSelected
                    ? "bg-[#0E4D52] border-[#0E4D52] text-[#FFFFFF]"
                    : "bg-[#FAF7F2] border-[rgba(31,27,22,0.1)] text-[#1F1B16] hover:bg-[#E6F4F4]/60"
                }`}
              >
                <span
                  className={`w-8 h-8 rounded-[8px] flex items-center justify-center shrink-0 ${
                    isSelected ? "bg-[#FFFFFF]/15 text-[#FCD34D]" : "bg-[#E6F4F4] text-[#0E4D52]"
                  }`}
                >
                  <Icon className="w-4 h-4" strokeWidth={1.6} />
                </span>
                <div className="min-w-0">
                  <div className="text-[13px] font-semibold leading-tight">{cat.label}</div>
                  <div className={`text-[12px] leading-snug mt-0.5 truncate ${isSelected ? "text-[#FFFFFF]/80" : "text-[#5E554A]"}`}>
                    {cat.desc}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      <div className="space-y-2">
        <div className="flex items-center justify-between text-[13px]">
          <label className="font-semibold text-[#1F1B16]">Severity level</label>
          <span className="font-mono text-[12px] font-semibold text-[#B8332A] bg-[#FDECEC] px-2 py-0.5 rounded-full tabular-nums">
            Level {severity} of 5
          </span>
        </div>
        <div className="grid grid-cols-5 gap-2">
          {[1, 2, 3, 4, 5].map((lvl) => (
            <button
              type="button"
              key={lvl}
              onClick={() => setSeverity(lvl)}
              className={`h-9 rounded-[8px] font-mono text-[12.5px] font-semibold cursor-pointer border tabular-nums ${
                severity === lvl
                  ? lvl >= 4
                    ? "bg-[#B8332A] border-[#B8332A] text-[#FFFFFF]"
                    : lvl === 3
                    ? "bg-[#D97706] border-[#D97706] text-[#FFFFFF]"
                    : "bg-[#15803D] border-[#15803D] text-[#FFFFFF]"
                  : "bg-[#FAF7F2] border-[rgba(31,27,22,0.1)] text-[#5E554A] hover:bg-[#F5EFE6]"
              }`}
            >
              {lvl}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-2.5">
        <label className="block text-[13px] font-semibold text-[#1F1B16]">Location</label>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <select
            value={selectedCity}
            onChange={(e) => handleCityChange(e.target.value)}
            aria-label="Preset city hub"
            className="w-full h-10 px-3 bg-[#FAF7F2] border border-[rgba(31,27,22,0.14)] rounded-[8px] text-[13px] text-[#1F1B16] focus:outline-none focus:bg-[#FFFFFF] focus:border-[#0E4D52]"
          >
            {INDIAN_CITIES.map((c) => (
              <option key={c.name} value={c.name}>
                {c.name}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={handleDetectGps}
            disabled={isLocating}
            className="w-full h-10 flex items-center justify-center gap-2 px-3 bg-[#E6F4F4] hover:bg-[#D5ECEC] text-[#0E4D52] border border-[#0F6D72]/25 rounded-[8px] text-[13px] font-medium cursor-pointer disabled:opacity-50"
          >
            {isLocating ? (
              <RefreshCw className="w-4 h-4 animate-spin" strokeWidth={1.5} />
            ) : (
              <Navigation className="w-4 h-4 text-[#0E4D52]" strokeWidth={1.6} />
            )}
            <span>{isLocating ? "Acquiring GPS" : gpsDetected ? "GPS locked" : "Use live GPS"}</span>
          </button>
        </div>

        <div className="p-2.5 rounded-[8px] bg-[#E6F4F4]/60 border border-[#0F6D72]/20 flex items-center justify-between font-mono text-[12px] text-[#0E4D52] tabular-nums">
          <span className="flex items-center gap-1.5">
            <MapPin className="w-3.5 h-3.5 text-[#0E4D52]" strokeWidth={1.6} />
            <span>
              {latitude}, {longitude}
            </span>
          </span>
          <span className="px-2 py-0.5 rounded-full bg-[#FFFFFF] text-[11px] font-medium">
            {gpsDetected ? "Device GPS" : "City preset"}
          </span>
        </div>
      </div>

      <div>
        <label className="block text-[13px] font-semibold text-[#1F1B16] mb-1.5">
          Headline (5–100 chars)
        </label>
        <input
          type="text"
          required
          minLength={5}
          maxLength={100}
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Unlit stretch between Metro Gate 2 and bus stand"
          className="w-full h-10 px-3.5 bg-[#FAF7F2] border border-[rgba(31,27,22,0.14)] rounded-[8px] text-[13.5px] text-[#1F1B16] placeholder-[#6E655A] focus:outline-none focus:bg-[#FFFFFF] focus:border-[#0E4D52]"
        />
      </div>

      <div>
        <label className="block text-[13px] font-semibold text-[#1F1B16] mb-1.5">
          Detailed guidance (minimum 15 chars)
        </label>
        <textarea
          required
          minLength={15}
          maxLength={1000}
          rows={4}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Note lighting hours, crowd footfall, safe parallel streets, or nearby 24/7 establishments"
          className="w-full p-3.5 bg-[#FAF7F2] border border-[rgba(31,27,22,0.14)] rounded-[8px] text-[13.5px] text-[#1F1B16] placeholder-[#6E655A] focus:outline-none focus:bg-[#FFFFFF] focus:border-[#0E4D52] resize-none"
        />
      </div>

      <div className="p-3.5 rounded-[10px] bg-[#E7F7EE] border border-[#15803D]/25">
        <label className="flex items-start gap-2.5 cursor-pointer text-[12.5px] text-[#14532D]">
          <input
            type="checkbox"
            required
            checked={consentToPublish}
            onChange={(e) => setConsentToPublish(e.target.checked)}
            className="mt-0.5 rounded accent-[#15803D] cursor-pointer"
          />
          <span className="leading-[1.5]">
            I confirm this report is factual and omits personal names, phone numbers, and private personal identifiers under India&apos;s DPDP Act, 2023.
          </span>
        </label>
      </div>

      <button
        type="submit"
        disabled={isSubmitting || !title || !description || !consentToPublish}
        className="w-full h-10 px-4 bg-[#D97706] hover:bg-[#B45309] disabled:opacity-50 text-[#FFFFFF] font-medium text-[13.5px] rounded-[8px] transition-[background-color] duration-150 flex items-center justify-center gap-2 cursor-pointer"
      >
        {isSubmitting ? (
          <>
            <RefreshCw className="w-4 h-4 animate-spin" strokeWidth={1.5} />
            <span>Publishing report</span>
          </>
        ) : (
          <>
            <AlertTriangle className="w-4 h-4" strokeWidth={1.5} />
            <span>Publish observation</span>
          </>
        )}
      </button>
    </form>
  );
}
