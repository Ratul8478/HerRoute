"use client";

import { useState } from "react";
import {
  X,
  AlertTriangle,
  MapPin,
  Navigation,
  ShieldCheck,
  CheckCircle,
  RefreshCw,
  Lightbulb,
  Shield,
  Car,
  AlertCircle,
} from "lucide-react";
import { submitSafetyReportAction } from "../actions";
import type { SafetyCategory } from "@/types/database.types";

interface SubmitReportModalProps {
  isOpen: boolean;
  onClose: () => void;
  onReportCreated?: () => void;
}

export function SubmitReportModal({
  isOpen,
  onClose,
  onReportCreated,
}: SubmitReportModalProps) {
  const [category, setCategory] = useState<SafetyCategory>("poor_lighting");
  const [severity, setSeverity] = useState<number>(3);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [latitude, setLatitude] = useState<number>(26.9124);
  const [longitude, setLongitude] = useState<number>(75.7873);
  const [gpsDetected, setGpsDetected] = useState(false);
  const [detectingGps, setDetectingGps] = useState(false);
  const [consentToPublish, setConsentToPublish] = useState(false);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleDetectGps = () => {
    if (!navigator.geolocation) {
      setErrorMsg("Geolocation not supported by your browser.");
      return;
    }
    setDetectingGps(true);
    setErrorMsg(null);

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLatitude(pos.coords.latitude);
        setLongitude(pos.coords.longitude);
        setGpsDetected(true);
        setDetectingGps(false);
      },
      () => {
        setDetectingGps(false);
        setErrorMsg("Unable to retrieve GPS coordinates. Please enter manually.");
      },
      { timeout: 8000 }
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!consentToPublish) {
      setErrorMsg("You must confirm this report contains factual information and no private personal data.");
      return;
    }

    setIsSubmitting(true);

    const res = await submitSafetyReportAction({
      category,
      severity: severity as 1 | 2 | 3 | 4 | 5,
      title: title.trim(),
      description: description.trim(),
      latitude,
      longitude,
      consentToPublish: true,
    });

    setIsSubmitting(false);

    if (res.success) {
      setSuccessMsg("Your safety report has been submitted to the community feed. Thank you for making travel safer!");
      if (onReportCreated) onReportCreated();
      setTimeout(() => {
        setSuccessMsg(null);
        onClose();
      }, 2500);
    } else {
      setErrorMsg(res.error.message);
    }
  };

  const categories = [
    { id: "poor_lighting", label: "Poor Lighting", icon: Lightbulb },
    { id: "harassment", label: "Harassment Alert", icon: AlertTriangle },
    { id: "safe_haven", label: "Safe Haven (24/7)", icon: ShieldCheck },
    { id: "police_assistance", label: "Police Assistance", icon: Shield },
    { id: "transport_tip", label: "Transit Safety", icon: Car },
    { id: "general_hazard", label: "General Hazard", icon: AlertCircle },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm overflow-y-auto">
      <div className="w-full max-w-lg rounded-2xl border border-gray-800 bg-[#111827] p-6 shadow-2xl relative my-8">
        <button
          onClick={onClose}
          type="button"
          className="absolute top-4 right-4 p-1.5 rounded-lg text-gray-400 hover:text-white hover:bg-gray-800 transition cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="flex items-center gap-2 mb-4">
          <span className="w-9 h-9 rounded-xl bg-rose-950 border border-rose-800/80 flex items-center justify-center text-rose-300">
            <ShieldCheck className="w-5 h-5" />
          </span>
          <div>
            <h3 className="font-bold text-white text-base">Submit Community Safety Report</h3>
            <p className="text-xs text-rose-300/80">
              Share real-world road observations to alert fellow female travelers
            </p>
          </div>
        </div>

        {successMsg ? (
          <div className="p-6 rounded-xl bg-emerald-950/60 border border-emerald-800 text-center my-4">
            <CheckCircle className="w-10 h-10 text-emerald-400 mx-auto mb-2.5" />
            <h4 className="font-bold text-white text-sm mb-1">Report Published!</h4>
            <p className="text-xs text-emerald-200">{successMsg}</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            {errorMsg && (
              <div className="p-3 rounded-xl bg-red-950/60 border border-red-800 text-xs text-red-200">
                {errorMsg}
              </div>
            )}

            {/* Category selection */}
            <div>
              <label className="block text-xs font-semibold text-gray-300 mb-2">
                Report Category
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {categories.map((cat) => {
                  const Icon = cat.icon;
                  const isSelected = category === cat.id;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => setCategory(cat.id as SafetyCategory)}
                      className={`flex items-center gap-1.5 p-2 rounded-xl border text-xs font-medium transition cursor-pointer text-left ${
                        isSelected
                          ? "bg-rose-950/80 border-rose-600 text-white shadow-sm ring-1 ring-rose-500/50"
                          : "bg-gray-950 border-gray-800 text-gray-400 hover:text-gray-200 hover:border-gray-700"
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5 shrink-0" />
                      <span className="truncate">{cat.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Severity slider / pills */}
            <div>
              <label className="block text-xs font-semibold text-gray-300 mb-1.5">
                Severity Level: <span className="text-rose-400 font-bold">{severity} / 5</span>
              </label>
              <div className="flex items-center gap-2">
                {[1, 2, 3, 4, 5].map((lvl) => (
                  <button
                    key={lvl}
                    type="button"
                    onClick={() => setSeverity(lvl)}
                    className={`flex-1 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer border ${
                      severity === lvl
                        ? lvl >= 4
                          ? "bg-red-700 border-red-500 text-white"
                          : lvl === 3
                          ? "bg-amber-600 border-amber-400 text-white"
                          : "bg-emerald-700 border-emerald-500 text-white"
                        : "bg-gray-950 border-gray-800 text-gray-400 hover:text-gray-200"
                    }`}
                  >
                    {lvl}
                  </button>
                ))}
              </div>
              <p className="text-[10px] text-gray-500 mt-1">
                {severity <= 2 && "Low: Minor observation or positive safe-haven spot."}
                {severity === 3 && "Moderate: Exercise caution, especially after dusk."}
                {severity >= 4 && "High: Significant hazard or harassment risk. Caution strongly advised."}
              </p>
            </div>

            {/* Title */}
            <div>
              <label className="block text-xs font-semibold text-gray-300 mb-1">
                Observation Title
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Well-lit 24/7 medical store near metro gate 3"
                maxLength={100}
                required
                className="w-full bg-gray-950 border border-gray-800 rounded-xl px-3 py-2 text-xs text-gray-200 placeholder-gray-500 focus:outline-none focus:border-rose-500"
              />
            </div>

            {/* Description */}
            <div>
              <label className="block text-xs font-semibold text-gray-300 mb-1">
                Detailed Notes & Recommendations
              </label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe specific details (lighting, crowd density, safe pathways, presence of security guards)..."
                rows={3}
                maxLength={1000}
                required
                className="w-full bg-gray-950 border border-gray-800 rounded-xl p-3 text-xs text-gray-200 placeholder-gray-500 focus:outline-none focus:border-rose-500 resize-none"
              />
            </div>

            {/* Location coordinates */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-semibold text-gray-300">
                  Location Coordinates
                </label>
                <button
                  type="button"
                  onClick={handleDetectGps}
                  disabled={detectingGps}
                  className="text-[11px] text-rose-400 hover:text-rose-300 flex items-center gap-1 transition cursor-pointer"
                >
                  {detectingGps ? (
                    <RefreshCw className="w-3 h-3 animate-spin" />
                  ) : (
                    <Navigation className="w-3 h-3" />
                  )}
                  <span>{gpsDetected ? "GPS Detected ✓" : "Use Current GPS"}</span>
                </button>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <input
                  type="number"
                  step="0.0001"
                  value={latitude}
                  onChange={(e) => setLatitude(parseFloat(e.target.value) || 0)}
                  placeholder="Latitude"
                  required
                  className="bg-gray-950 border border-gray-800 rounded-xl px-3 py-1.5 text-xs text-gray-300 focus:outline-none focus:border-rose-500"
                />
                <input
                  type="number"
                  step="0.0001"
                  value={longitude}
                  onChange={(e) => setLongitude(parseFloat(e.target.value) || 0)}
                  placeholder="Longitude"
                  required
                  className="bg-gray-950 border border-gray-800 rounded-xl px-3 py-1.5 text-xs text-gray-300 focus:outline-none focus:border-rose-500"
                />
              </div>
            </div>

            {/* DPDP Consent Confirmation */}
            <div className="p-3 rounded-xl bg-gray-950 border border-gray-800/80 flex items-start gap-2.5">
              <input
                type="checkbox"
                id="consentToPublish"
                checked={consentToPublish}
                onChange={(e) => setConsentToPublish(e.target.checked)}
                className="mt-0.5 rounded border-gray-700 text-rose-600 focus:ring-rose-500 cursor-pointer"
              />
              <label htmlFor="consentToPublish" className="text-[11px] text-gray-400 leading-snug cursor-pointer">
                I verify that this report represents truthful personal observation and does <strong className="text-gray-300">not</strong> name private individuals, share unconsented private phone numbers, or violate privacy.
              </label>
            </div>

            {/* Actions */}
            <div className="flex items-center justify-end gap-2 pt-2 border-t border-gray-800">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-xl text-xs font-medium text-gray-400 hover:text-white transition cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-500 hover:to-rose-500 text-white text-xs font-bold shadow-md shadow-rose-950 transition cursor-pointer disabled:opacity-50"
              >
                {isSubmitting ? (
                  <>
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                    <span>Publishing...</span>
                  </>
                ) : (
                  <>
                    <ShieldCheck className="w-3.5 h-3.5" />
                    <span>Publish Report</span>
                  </>
                )}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
