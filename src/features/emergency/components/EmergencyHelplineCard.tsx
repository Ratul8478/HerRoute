"use client";

import { useState } from "react";
import { Phone, Check, Copy, Shield, AlertTriangle, LifeBuoy } from "lucide-react";
import type { EmergencyHelpline } from "../types";

interface EmergencyHelplineCardProps {
  helpline: EmergencyHelpline;
}

export function EmergencyHelplineCard({ helpline }: EmergencyHelplineCardProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(helpline.number);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const isNational112 = helpline.code === "112";

  return (
    <div
      className={`rounded-2xl border p-5 transition flex flex-col justify-between ${
        isNational112
          ? "bg-gradient-to-br from-rose-950/80 via-red-950/50 to-gray-900 border-rose-600/60 shadow-xl shadow-rose-950/50 ring-1 ring-rose-500/30"
          : helpline.isPrimary
          ? "bg-gray-900/90 border-rose-900/40 hover:border-rose-800/60 shadow-md"
          : "bg-gray-900/70 border-gray-800 hover:border-gray-700"
      }`}
    >
      <div>
        <div className="flex items-start justify-between gap-3 mb-2">
          <div className="flex items-center gap-2">
            <span
              className={`w-9 h-9 rounded-xl flex items-center justify-center font-bold text-base ${
                isNational112
                  ? "bg-rose-600 text-white shadow-md shadow-rose-900 animate-pulse"
                  : helpline.isPrimary
                  ? "bg-rose-950 text-rose-300 border border-rose-800"
                  : "bg-gray-800 text-gray-300"
              }`}
            >
              {helpline.category === "medical_ambulance" ? (
                <LifeBuoy className="w-5 h-5 text-emerald-400" />
              ) : isNational112 ? (
                <AlertTriangle className="w-5 h-5 text-white" />
              ) : (
                <Shield className="w-5 h-5" />
              )}
            </span>
            <div>
              <h3 className="font-bold text-white text-base leading-tight">
                {helpline.name}
              </h3>
              <p className="text-xs text-rose-300/80 font-medium">
                {helpline.subtitle}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {helpline.tollFree && (
              <span className="text-[10px] font-semibold bg-emerald-950/80 text-emerald-300 border border-emerald-800/60 px-2 py-0.5 rounded-full">
                Toll-Free
              </span>
            )}
            <span className="text-[10px] font-semibold bg-gray-800 text-gray-300 px-2 py-0.5 rounded-full">
              {helpline.availableHours}
            </span>
          </div>
        </div>

        <p className="text-xs text-gray-400 mt-2 mb-3 leading-relaxed">
          {helpline.description}
        </p>

        <p className="text-[11px] text-gray-500 font-medium mb-4">
          Agency: <span className="text-gray-400">{helpline.officialAgency}</span>
        </p>
      </div>

      <div className="flex items-center gap-2 pt-2 border-t border-gray-800/80">
        <a
          href={helpline.telUri}
          className={`flex-1 flex items-center justify-center gap-2 py-3 px-4 rounded-xl font-bold text-sm transition cursor-pointer shadow-md ${
            isNational112
              ? "bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-500 hover:to-rose-500 text-white shadow-rose-900/80 text-base"
              : "bg-rose-700 hover:bg-rose-600 text-white shadow-rose-950"
          }`}
        >
          <Phone className="w-4 h-4 fill-current" />
          <span>Call {helpline.number}</span>
        </a>

        <button
          onClick={handleCopy}
          type="button"
          className="p-3 rounded-xl bg-gray-800 hover:bg-gray-700 text-gray-300 hover:text-white border border-gray-700/60 transition cursor-pointer"
          title={`Copy ${helpline.number}`}
        >
          {copied ? (
            <Check className="w-4 h-4 text-emerald-400" />
          ) : (
            <Copy className="w-4 h-4" />
          )}
        </button>
      </div>
    </div>
  );
}
