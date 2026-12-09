"use client";

import { useState } from "react";
import {
  X,
  AlertTriangle,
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
  const [latitude, setLatitude] = useState<number>(22.5726);
  const [longitude, setLongitude] = useState<number>(88.3639);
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
        setErrorMsg("Unable to retrieve GPS coordinates. Enter coordinates manually.");
      },
      { timeout: 8000 }
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!consentToPublish) {
      setErrorMsg("Confirm that this observation is factual and includes no private data.");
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
      setSuccessMsg("Your observation has been submitted to the community feed.");
      if (onReportCreated) onReportCreated();
      setTimeout(() => {
        setSuccessMsg(null);
        onClose();
      }, 2200);
    } else {
      setErrorMsg(res.error.message);
    }
  };

  const categories = [
    { id: "poor_lighting", label: "Poor lighting", icon: Lightbulb },
    { id: "harassment", label: "Harassment alert", icon: AlertTriangle },
    { id: "safe_haven", label: "Safe haven (24/7)", icon: ShieldCheck },
    { id: "police_assistance", label: "Police assistance", icon: Shield },
    { id: "transport_tip", label: "Transit note", icon: Car },
    { id: "general_hazard", label: "General hazard", icon: AlertCircle },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#1F1B16]/45 backdrop-blur-sm overflow-y-auto">
      <div className="w-full max-w-lg rounded-[16px] border border-[rgba(31,27,22,0.12)] border-t-[3px] border-t-[#D97706] bg-[#FFFFFF] p-6 shadow-[0_12px_32px_rgba(31,27,22,0.14)] relative my-8 text-[#1F1B16]">
        <button
          onClick={onClose}
          type="button"
          aria-label="Close report modal"
          className="absolute top-4 right-4 p-1.5 rounded-[6px] text-[#6E655A] hover:text-[#1F1B16] hover:bg-[#F5EFE6] cursor-pointer"
        >
          <X className="w-4 h-4" strokeWidth={1.5} />
        </button>

        <div className="flex items-center gap-2.5 mb-4">
          <span className="w-9 h-9 rounded-[8px] bg-[#FEF3DC] border border-[#D97706]/25 flex items-center justify-center text-[#B45309]">
            <ShieldCheck className="w-4 h-4" strokeWidth={1.6} />
          </span>
          <div>
            <h3 className="font-semibold text-[#1F1B16] text-[16px]">
              Submit safety observation
            </h3>
            <p className="text-[12.5px] text-[#5E554A]">
              Share verified corridor conditions with other travelers
            </p>
          </div>
        </div>

        {successMsg ? (
          <div className="p-6 rounded-[12px] bg-[#E7F7EE] border border-[#15803D]/25 text-center my-4">
            <CheckCircle className="w-8 h-8 text-[#15803D] mx-auto mb-2" strokeWidth={1.6} />
            <h4 className="font-semibold text-[#1F1B16] text-[14.5px] mb-1">Report published</h4>
            <p className="text-[13px] text-[#115E31]">{successMsg}</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            {errorMsg && (
              <div className="p-3 rounded-[8px] bg-[#FDECEC] border border-[#D9382E]/30 text-[13px] text-[#9B271F]">
                {errorMsg}
              </div>
            )}

            <div>
              <label className="block text-[13px] font-semibold text-[#1F1B16] mb-2">
                Category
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
                      className={`flex items-center gap-1.5 h-9 px-2.5 rounded-[8px] border text-[12.5px] font-medium transition-[background-color,color,border-color] duration-150 cursor-pointer text-left ${
                        isSelected
                          ? "bg-[#0E4D52] border-[#0E4D52] text-[#FFFFFF]"
                          : "bg-[#FAF7F2] border-[rgba(31,27,22,0.1)] text-[#5E554A] hover:text-[#1F1B16] hover:bg-[#E6F4F4]/60"
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5 shrink-0" strokeWidth={1.6} />
                      <span className="truncate">{cat.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label className="block text-[13px] font-semibold text-[#1F1B16] mb-1.5">
                Severity level <span className="font-mono text-[#B8332A] tabular-nums">{severity}/5</span>
              </label>
              <div className="flex items-center gap-2">
                {[1, 2, 3, 4, 5].map((lvl) => (
                  <button
                    key={lvl}
                    type="button"
                    onClick={() => setSeverity(lvl)}
                    className={`flex-1 h-8 rounded-[6px] font-mono text-[12.5px] font-semibold cursor-pointer border ${
                      severity === lvl
                        ? lvl >= 4
                          ? "bg-[#B8332A] border-[#B8332A] text-[#FFFFFF]"
                          : lvl === 3
                          ? "bg-[#D97706] border-[#D97706] text-[#FFFFFF]"
                          : "bg-[#15803D] border-[#15803D] text-[#FFFFFF]"
                        : "bg-[#FAF7F2] border-[rgba(31,27,22,0.1)] text-[#5E554A]"
                    }`}
                  >
                    {lvl}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-[13px] font-semibold text-[#1F1B16] mb-1">
                Observation title
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Well-lit 24/7 pharmacy near metro gate 3"
                maxLength={100}
                required
                className="w-full h-9.5 bg-[#FAF7F2] border border-[rgba(31,27,22,0.14)] rounded-[8px] px-3 text-[13.5px] text-[#1F1B16] placeholder-[#6E655A] focus:outline-none focus:bg-[#FFFFFF] focus:border-[#0E4D52]"
              />
            </div>

            <div>
              <label className="block text-[13px] font-semibold text-[#1F1B16] mb-1">
                Field notes
              </label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe street lighting, footfall, security staff, or transit options"
                rows={3}
                maxLength={1000}
                required
                className="w-full bg-[#FAF7F2] border border-[rgba(31,27,22,0.14)] rounded-[8px] p-3 text-[13.5px] text-[#1F1B16] placeholder-[#6E655A] focus:outline-none focus:bg-[#FFFFFF] focus:border-[#0E4D52] resize-none"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-[13px] font-semibold text-[#1F1B16]">
                  Location coordinates
                </label>
                <button
                  type="button"
                  onClick={handleDetectGps}
                  disabled={detectingGps}
                  className="text-[12px] text-[#0E4D52] hover:text-[#D97706] font-semibold flex items-center gap-1 cursor-pointer"
                >
                  {detectingGps ? (
                    <RefreshCw className="w-3 h-3 animate-spin" strokeWidth={1.5} />
                  ) : (
                    <Navigation className="w-3 h-3" strokeWidth={1.5} />
                  )}
                  <span>{gpsDetected ? "GPS locked" : "Use current GPS"}</span>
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
                  className="h-9 bg-[#FAF7F2] border border-[rgba(31,27,22,0.14)] rounded-[8px] px-3 font-mono text-[12.5px] text-[#1F1B16] focus:outline-none focus:bg-[#FFFFFF] focus:border-[#0E4D52]"
                />
                <input
                  type="number"
                  step="0.0001"
                  value={longitude}
                  onChange={(e) => setLongitude(parseFloat(e.target.value) || 0)}
                  placeholder="Longitude"
                  required
                  className="h-9 bg-[#FAF7F2] border border-[rgba(31,27,22,0.14)] rounded-[8px] px-3 font-mono text-[12.5px] text-[#1F1B16] focus:outline-none focus:bg-[#FFFFFF] focus:border-[#0E4D52]"
                />
              </div>
            </div>

            <div className="p-3 rounded-[8px] bg-[#E7F7EE] border border-[#15803D]/25 flex items-start gap-2.5">
              <input
                type="checkbox"
                id="consentToPublish"
                checked={consentToPublish}
                onChange={(e) => setConsentToPublish(e.target.checked)}
                className="mt-0.5 rounded accent-[#15803D] cursor-pointer"
              />
              <label htmlFor="consentToPublish" className="text-[12px] text-[#14532D] leading-[1.45] cursor-pointer">
                I verify this observation is factual and excludes private names or personal phone numbers.
              </label>
            </div>

            <div className="flex items-center justify-end gap-2 pt-3 border-t border-[rgba(31,27,22,0.08)]">
              <button
                type="button"
                onClick={onClose}
                className="h-9 px-3.5 rounded-[8px] text-[13px] font-medium text-[#5E554A] hover:text-[#1F1B16] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="h-9 px-4 rounded-[8px] bg-[#D97706] hover:bg-[#B45309] text-[#FFFFFF] text-[13px] font-medium flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
              >
                {isSubmitting ? (
                  <>
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" strokeWidth={1.5} />
                    <span>Publishing</span>
                  </>
                ) : (
                  <>
                    <ShieldCheck className="w-3.5 h-3.5" strokeWidth={1.5} />
                    <span>Publish report</span>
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
