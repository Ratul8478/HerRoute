"use client";

import React from "react";
import { Navigation, RefreshCw } from "lucide-react";

interface MapControlsProps {
  radiusMeters: number;
  onChangeRadius: (radius: number) => void;
  onLocateUser: () => void;
  isLocating: boolean;
  resourceCount: number;
}

const RADIUS_OPTIONS = [
  { label: "2 km", value: 2000 },
  { label: "5 km", value: 5000 },
  { label: "10 km", value: 10000 },
  { label: "25 km", value: 25000 },
];

export function MapControls({
  radiusMeters,
  onChangeRadius,
  onLocateUser,
  isLocating,
  resourceCount,
}: MapControlsProps) {
  return (
    <div
      role="region"
      aria-label="Nearest safety radius"
      className="inline-flex items-center gap-1.5 sm:gap-2 flex-nowrap max-w-full overflow-x-auto bg-[#FFFFFF]/95 backdrop-blur-sm px-2 sm:px-2.5 py-1.5 rounded-[10px] shadow-[0_6px_18px_rgba(14,77,82,0.14)] border border-[#0E4D52]/25 text-[#1F1B16]"
    >
      <button
        onClick={onLocateUser}
        disabled={isLocating}
        type="button"
        title="Center on my GPS location"
        aria-label="Center on my GPS location"
        className="w-7 h-7 rounded-[6px] bg-[#0E4D52] hover:bg-[#09363A] text-[#FFFFFF] flex items-center justify-center transition-[background-color] duration-150 cursor-pointer disabled:opacity-50 shrink-0"
      >
        {isLocating ? (
          <RefreshCw className="w-3.5 h-3.5 animate-spin" strokeWidth={1.7} />
        ) : (
          <Navigation className="w-3.5 h-3.5 text-[#5EEAD4]" strokeWidth={1.7} />
        )}
      </button>

      <span className="text-[11.5px] font-semibold text-[#0E4D52] whitespace-nowrap">
        Radius
      </span>

      <div className="flex items-center gap-1">
        {RADIUS_OPTIONS.map((opt) => (
          <button
            key={opt.value}
            type="button"
            onClick={() => onChangeRadius(opt.value)}
            className={`h-6.5 px-2 rounded-[5px] font-mono text-[11.5px] font-medium tabular-nums whitespace-nowrap shrink-0 transition-[background-color,color] duration-150 cursor-pointer ${
              radiusMeters === opt.value
                ? "bg-[#0E4D52] text-[#FFFFFF]"
                : "bg-[#F5EFE6] text-[#5E554A] hover:text-[#1F1B16]"
            }`}
          >
            {opt.label}
          </button>
        ))}
      </div>

      <span className="font-mono text-[11px] font-semibold text-[#0E4D52] tabular-nums px-2 py-0.5 rounded-[5px] bg-[#E6F4F4] border border-[#0F6D72]/20 whitespace-nowrap">
        {resourceCount} nearby
      </span>
    </div>
  );
}
