"use client";

import React from "react";
import Link from "next/link";
import type { DestinationSummary } from "../types";
import { SafetyScoreGauge } from "./SafetyScoreGauge";
import { Shield, ArrowRight } from "lucide-react";

interface DestinationCardProps {
  destination: DestinationSummary;
}

function getRegionAccent(region?: string) {
  switch (region) {
    case "North":
      return {
        topBar: "border-t-[#2B4C8C]",
        stateText: "text-[#1E3A6E]",
        badge: "bg-[#EAEFFA] text-[#1E3A6E] border-[#2B4C8C]/25",
      };
    case "South":
      return {
        topBar: "border-t-[#15803D]",
        stateText: "text-[#14532D]",
        badge: "bg-[#E7F7EE] text-[#14532D] border-[#15803D]/25",
      };
    case "West":
      return {
        topBar: "border-t-[#D97706]",
        stateText: "text-[#92400E]",
        badge: "bg-[#FEF3DC] text-[#92400E] border-[#D97706]/30",
      };
    case "East":
      return {
        topBar: "border-t-[#0F6D72]",
        stateText: "text-[#0E4D52]",
        badge: "bg-[#E6F4F4] text-[#0E4D52] border-[#0F6D72]/25",
      };
    case "Central":
      return {
        topBar: "border-t-[#B8332A]",
        stateText: "text-[#99261E]",
        badge: "bg-[#FDECEC] text-[#99261E] border-[#B8332A]/25",
      };
    case "North-East":
      return {
        topBar: "border-t-[#7C2D56]",
        stateText: "text-[#5E1D3F]",
        badge: "bg-[#F8EAF1] text-[#5E1D3F] border-[#7C2D56]/25",
      };
    default:
      return {
        topBar: "border-t-[#0E4D52]",
        stateText: "text-[#0E4D52]",
        badge: "bg-[#E6F4F4] text-[#0E4D52] border-[#0F6D72]/25",
      };
  }
}

export function DestinationCard({ destination }: DestinationCardProps) {
  const accent = getRegionAccent(destination.region);

  return (
    <div
      className={`bg-[#FFFFFF] hover:border-[rgba(14,77,82,0.3)] rounded-[14px] border border-[rgba(31,27,22,0.1)] border-t-[3px] ${accent.topBar} shadow-[0_2px_8px_rgba(14,77,82,0.05)] p-5 transition-[border-color] duration-150 flex flex-col justify-between group`}
    >
      <div>
        {/* Header: State & Score */}
        <div className="flex items-start justify-between gap-3 mb-3">
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap text-[12px]">
              <span className={`font-medium ${accent.stateText}`}>{destination.state}</span>
              {destination.region && (
                <span className={`font-mono text-[11px] px-1.5 py-0.5 rounded-[5px] border ${accent.badge}`}>
                  {destination.region}
                </span>
              )}
            </div>
            <h3 className="text-[19px] font-medium text-[#1F1B16] tracking-[-0.015em] mt-1.5 group-hover:text-[#0E4D52] transition-[color] duration-150">
              {destination.name}
            </h3>
          </div>
          <div className="shrink-0">
            <SafetyScoreGauge score={destination.safetyScore} size="sm" />
          </div>
        </div>

        {/* Overview */}
        <p className="text-[13.5px] text-[#5E554A] line-clamp-3 mb-4 leading-[1.55]">
          {destination.overviewText}
        </p>

        {/* Sub-metrics Row with Color Fill Bars */}
        <div className="grid grid-cols-3 gap-2.5 py-3 px-3 mb-4 rounded-[10px] bg-[#FAF7F2] border border-[rgba(31,27,22,0.08)]">
          <div>
            <span className="text-[11px] font-medium text-[#14532D] block">Solo travel</span>
            <span className="font-mono text-[13.5px] font-semibold text-[#1F1B16] tabular-nums mt-0.5 block">
              {destination.soloTravelRating.toFixed(1)}
            </span>
            <div className="mt-1 h-1.5 w-full rounded-full bg-[#E7F7EE] overflow-hidden">
              <div
                className="h-full rounded-full bg-[#15803D]"
                style={{ width: `${Math.min(100, destination.soloTravelRating * 10)}%` }}
              />
            </div>
          </div>
          <div>
            <span className="text-[11px] font-medium text-[#92400E] block">Lighting</span>
            <span className="font-mono text-[13.5px] font-semibold text-[#1F1B16] tabular-nums mt-0.5 block">
              {destination.nightLightingScore.toFixed(1)}
            </span>
            <div className="mt-1 h-1.5 w-full rounded-full bg-[#FEF3DC] overflow-hidden">
              <div
                className="h-full rounded-full bg-[#D97706]"
                style={{ width: `${Math.min(100, destination.nightLightingScore * 10)}%` }}
              />
            </div>
          </div>
          <div>
            <span className="text-[11px] font-medium text-[#1E3A6E] block">Transit</span>
            <span className="font-mono text-[13.5px] font-semibold text-[#1F1B16] tabular-nums mt-0.5 block">
              {destination.transitReliability.toFixed(1)}
            </span>
            <div className="mt-1 h-1.5 w-full rounded-full bg-[#EAEFFA] overflow-hidden">
              <div
                className="h-full rounded-full bg-[#2B4C8C]"
                style={{ width: `${Math.min(100, destination.transitReliability * 10)}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="flex items-center justify-between pt-3 border-t border-[rgba(31,27,22,0.08)]">
        <span className="text-[12px] text-[#14532D] bg-[#E7F7EE] px-2 py-0.5 rounded-[5px] inline-flex items-center gap-1.5 tabular-nums font-medium">
          <Shield className="w-3.5 h-3.5 text-[#15803D]" strokeWidth={1.6} />
          <span>{destination.verifiedResourcesCount} verified spots</span>
        </span>

        <Link
          href={`/destinations/${destination.slug}`}
          className="inline-flex items-center gap-1 text-[13px] font-medium text-[#B8332A] hover:text-[#0E4D52] transition-[color] duration-150 group/link"
        >
          <span>Open dossier</span>
          <ArrowRight
            className="w-3.5 h-3.5 transition-transform duration-150 group-hover/link:translate-x-0.5"
            strokeWidth={1.6}
          />
        </Link>
      </div>
    </div>
  );
}
