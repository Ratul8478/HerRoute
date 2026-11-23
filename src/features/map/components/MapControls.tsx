"use client";

import React from "react";
import { Navigation, Shield, HeartPulse, Building2, AlertTriangle, RefreshCw, PlusCircle } from "lucide-react";
import type { MapLayerState } from "../types";

interface MapControlsProps {
  layers: MapLayerState;
  onToggleLayer: (layer: keyof MapLayerState) => void;
  radiusMeters: number;
  onChangeRadius: (radius: number) => void;
  onLocateUser: () => void;
  isLocating: boolean;
  resourceCount: number;
  onOpenReportModal?: () => void;
}

export function MapControls({
  layers,
  onToggleLayer,
  radiusMeters,
  onChangeRadius,
  onLocateUser,
  isLocating,
  resourceCount,
  onOpenReportModal,
}: MapControlsProps) {
  const radiusOptions = [
    { label: "2 km", value: 2000 },
    { label: "5 km", value: 5000 },
    { label: "10 km", value: 10000 },
    { label: "25 km", value: 25000 },
  ];

  return (
    <div className="flex flex-col gap-3 bg-[#111827]/95 backdrop-blur-md p-3.5 rounded-2xl shadow-2xl border border-gray-800 text-gray-200">
      {/* Top Bar: Locate Me + Results Count */}
      <div className="flex items-center justify-between gap-3">
        <button
          onClick={onLocateUser}
          disabled={isLocating}
          type="button"
          className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-rose-700 hover:bg-rose-600 text-white shadow-md shadow-rose-950 transition cursor-pointer disabled:opacity-50"
        >
          {isLocating ? (
            <RefreshCw className="w-3.5 h-3.5 animate-spin" />
          ) : (
            <Navigation className="w-3.5 h-3.5 fill-current" />
          )}
          <span>{isLocating ? "Locating..." : "Locate Me"}</span>
        </button>

        <div className="flex items-center gap-2">
          {onOpenReportModal && (
            <button
              onClick={onOpenReportModal}
              type="button"
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold bg-amber-600 hover:bg-amber-500 text-white shadow-md shadow-amber-950 transition cursor-pointer"
              title="Report safety hazard or safe haven"
            >
              <PlusCircle className="w-3.5 h-3.5" />
              <span>Report</span>
            </button>
          )}

          <span className="text-xs font-semibold text-rose-300 bg-rose-950/60 border border-rose-900/60 px-2.5 py-1 rounded-lg">
            {resourceCount} verified nearby
          </span>
        </div>
      </div>

      {/* Layer Filters */}
      <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-gray-800/80">
        <button
          type="button"
          onClick={() => onToggleLayer("police")}
          className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
            layers.police
              ? "bg-blue-950 text-blue-200 border border-blue-700 shadow-sm"
              : "bg-gray-800/80 text-gray-400 hover:text-gray-200 border border-transparent"
          }`}
        >
          <Shield className="w-3.5 h-3.5 text-blue-400" />
          <span>Police & Desks</span>
        </button>

        <button
          type="button"
          onClick={() => onToggleLayer("hospitals")}
          className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
            layers.hospitals
              ? "bg-emerald-950 text-emerald-200 border border-emerald-700 shadow-sm"
              : "bg-gray-800/80 text-gray-400 hover:text-gray-200 border border-transparent"
          }`}
        >
          <HeartPulse className="w-3.5 h-3.5 text-emerald-400" />
          <span>24/7 Medical</span>
        </button>

        <button
          type="button"
          onClick={() => onToggleLayer("safeHavens")}
          className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
            layers.safeHavens
              ? "bg-purple-950 text-purple-200 border border-purple-700 shadow-sm"
              : "bg-gray-800/80 text-gray-400 hover:text-gray-200 border border-transparent"
          }`}
        >
          <Building2 className="w-3.5 h-3.5 text-purple-400" />
          <span>Transit Hubs</span>
        </button>

        <button
          type="button"
          onClick={() => onToggleLayer("hazards")}
          className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
            layers.hazards
              ? "bg-amber-950 text-amber-200 border border-amber-700 shadow-sm"
              : "bg-gray-800/80 text-gray-400 hover:text-gray-200 border border-transparent"
          }`}
        >
          <AlertTriangle className="w-3.5 h-3.5 text-amber-400" />
          <span>Hazards</span>
        </button>
      </div>

      {/* Radius Selector */}
      <div className="flex items-center justify-between gap-1 pt-2 border-t border-gray-800/80">
        <span className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider">
          Radius:
        </span>
        <div className="flex items-center gap-1">
          {radiusOptions.map((opt) => (
            <button
              key={opt.value}
              type="button"
              onClick={() => onChangeRadius(opt.value)}
              className={`px-2.5 py-1 rounded-md text-xs font-semibold transition cursor-pointer ${
                radiusMeters === opt.value
                  ? "bg-rose-700 text-white shadow-sm"
                  : "bg-gray-800 text-gray-400 hover:text-gray-200"
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
