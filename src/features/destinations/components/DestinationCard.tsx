"use client";

import React from "react";
import Link from "next/link";
import type { DestinationSummary } from "../types";
import { SafetyScoreGauge } from "./SafetyScoreGauge";
import { Shield, ArrowRight } from "lucide-react";

interface DestinationCardProps {
  destination: DestinationSummary;
}

export function DestinationCard({ destination }: DestinationCardProps) {
  return (
    <div className="bg-gray-900/90 hover:bg-gray-900 rounded-3xl border border-gray-800 hover:border-gray-700/80 p-6 shadow-xl transition-all duration-300 flex flex-col justify-between group">
      <div>
        {/* Header: Destination & State */}
        <div className="flex items-start justify-between gap-3 mb-3">
          <div>
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="text-[11px] font-bold uppercase tracking-wider text-rose-400">
                {destination.state}
              </span>
              {destination.region && (
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-gray-800 text-gray-300 border border-gray-700 font-medium">
                  {destination.region}
                </span>
              )}
            </div>
            <h3 className="text-xl font-extrabold text-white mt-1 group-hover:text-rose-200 transition-colors">
              {destination.name}
            </h3>
          </div>
          <SafetyScoreGauge score={destination.safetyScore} size="sm" />
        </div>

        {/* Overview snippet */}
        <p className="text-sm text-gray-400 line-clamp-3 mb-5 leading-relaxed font-normal">
          {destination.overviewText}
        </p>

        {/* Safety Metrics Grid */}
        <div className="grid grid-cols-3 gap-2 py-3 border-y border-gray-800/80 mb-5 text-center bg-gray-950/40 rounded-xl px-2">
          <div>
            <span className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider block">
              Solo Travel
            </span>
            <span className="text-sm font-bold text-gray-100 mt-0.5 block">
              {destination.soloTravelRating.toFixed(1)}/10
            </span>
          </div>

          <div>
            <span className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider block">
              Lighting
            </span>
            <span className="text-sm font-bold text-gray-100 mt-0.5 block">
              {destination.nightLightingScore.toFixed(1)}/10
            </span>
          </div>

          <div>
            <span className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider block">
              Transit
            </span>
            <span className="text-sm font-bold text-gray-100 mt-0.5 block">
              {destination.transitReliability.toFixed(1)}/10
            </span>
          </div>
        </div>
      </div>

      {/* Footer CTA */}
      <div className="flex items-center justify-between pt-2 border-t border-gray-800/50">
        <span className="text-xs font-medium text-gray-400 flex items-center gap-1.5">
          <Shield className="w-3.5 h-3.5 text-emerald-400" />
          {destination.verifiedResourcesCount} verified resources
        </span>

        <Link
          href={`/destinations/${destination.slug}`}
          className="inline-flex items-center gap-1.5 text-xs font-bold text-rose-400 hover:text-rose-300 transition-colors group/link"
        >
          <span>Safety Dossier</span>
          <ArrowRight className="w-3.5 h-3.5 transform group-hover/link:translate-x-1 transition-transform" />
        </Link>
      </div>
    </div>
  );
}
