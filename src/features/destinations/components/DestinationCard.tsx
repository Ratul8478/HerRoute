"use client";

import React from "react";
import Link from "next/link";
import type { DestinationSummary } from "../types";
import { SafetyScoreGauge } from "./SafetyScoreGauge";

interface DestinationCardProps {
  destination: DestinationSummary;
}

export function DestinationCard({ destination }: DestinationCardProps) {
  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm hover:shadow-md transition-shadow flex flex-col justify-between">
      <div>
        {/* Header: Destination & State */}
        <div className="flex items-start justify-between gap-3 mb-3">
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-terracotta">
              {destination.state}, India
            </span>
            <h3 className="text-xl font-bold text-slate-900 mt-0.5">
              {destination.name}
            </h3>
          </div>
          <SafetyScoreGauge score={destination.safetyScore} size="sm" />
        </div>

        {/* Overview snippet */}
        <p className="text-sm text-slate-600 line-clamp-3 mb-5 leading-relaxed">
          {destination.overviewText}
        </p>

        {/* Safety Metrics Grid */}
        <div className="grid grid-cols-3 gap-2 py-3 border-y border-slate-100 mb-5 text-center">
          <div>
            <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block">
              Solo Travel
            </span>
            <span className="text-sm font-bold text-slate-900 mt-0.5 block">
              {destination.soloTravelRating.toFixed(1)}/10
            </span>
          </div>

          <div>
            <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block">
              Lighting
            </span>
            <span className="text-sm font-bold text-slate-900 mt-0.5 block">
              {destination.nightLightingScore.toFixed(1)}/10
            </span>
          </div>

          <div>
            <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block">
              Transit
            </span>
            <span className="text-sm font-bold text-slate-900 mt-0.5 block">
              {destination.transitReliability.toFixed(1)}/10
            </span>
          </div>
        </div>
      </div>

      {/* Footer CTA */}
      <div className="flex items-center justify-between pt-1">
        <span className="text-xs font-medium text-slate-500">
          🛡️ {destination.verifiedResourcesCount} verified resources
        </span>

        <Link
          href={`/destinations/${destination.slug}`}
          className="inline-flex items-center gap-1.5 text-xs font-bold text-terracotta hover:text-terracotta-dark group"
        >
          <span>Safety Dossier</span>
          <svg
            className="w-4 h-4 transform group-hover:translate-x-0.5 transition-transform"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
          </svg>
        </Link>
      </div>
    </div>
  );
}
