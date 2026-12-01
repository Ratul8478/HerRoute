"use client";

import React from "react";
import Link from "next/link";
import { notFound, useParams } from "next/navigation";
import { getDestinationBySlug } from "@/features/destinations/actions";
import { SafetyScoreGauge } from "@/features/destinations/components/SafetyScoreGauge";
import { ResourceCard } from "@/features/map/components/ResourceCard";
import {
  ArrowLeft,
  PhoneCall,
  Shield,
  Train,
  Moon,
  MapPin,
  ExternalLink,
  BookOpen,
} from "lucide-react";
import type { DestinationDetail } from "@/features/destinations/types";

export default function DestinationDossierPage() {
  const params = useParams();
  const slug = typeof params?.slug === "string" ? params.slug : "";
  const [destination, setDestination] = React.useState<DestinationDetail | null>(null);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState(false);

  React.useEffect(() => {
    if (!slug) return;
    getDestinationBySlug(slug).then((result) => {
      if (result.success && result.data) {
        setDestination(result.data);
      } else {
        setError(true);
      }
      setLoading(false);
    });
  }, [slug]);

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-5 w-44 bg-[#E6F4F4] rounded-[6px]" />
        <div className="h-60 bg-[#FFFFFF] rounded-[16px] border border-[rgba(31,27,22,0.08)]" />
      </div>
    );
  }

  if (error || !destination) {
    notFound();
  }

  return (
    <div className="space-y-6">
      <div>
        <Link
          href="/destinations"
          className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[#0E4D52] hover:text-[#B8332A] transition-[color] duration-150"
        >
          <ArrowLeft className="w-4 h-4" strokeWidth={1.6} />
          <span>All 36 Indian destinations</span>
        </Link>
      </div>

      {/* Peacock Hero & Color-Coded Metrics Sheet */}
      <div className="bg-[#FFFFFF] rounded-[16px] border border-[rgba(31,27,22,0.1)] shadow-[0_2px_8px_rgba(14,77,82,0.06)] overflow-hidden">
        <div className="bg-[#0E4D52] text-[#FDFBF7] p-6 sm:p-7 flex flex-col md:flex-row md:items-center justify-between gap-5">
          <div>
            <div className="flex items-center gap-2.5 flex-wrap text-[13px]">
              <span className="font-medium text-[#FCD34D]">
                {destination.state}, {destination.country}
              </span>
              {destination.region && (
                <span className="font-mono text-[11.5px] px-2 py-0.5 rounded-[6px] bg-white/15 text-[#FFFFFF]">
                  {destination.region}
                </span>
              )}
            </div>
            <h1 className="font-display text-[32px] sm:text-[40px] font-normal leading-[1.1] tracking-[-0.02em] text-[#FFFFFF] mt-1.5">
              {destination.name} safety dossier
            </h1>
            <p className="text-[12.5px] font-mono text-[#D7F2EE] tabular-nums mt-2 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-[#34D399]" aria-hidden="true" />
              <span>
                Verified{" "}
                {new Date(destination.lastVerifiedAt).toLocaleDateString("en-IN", {
                  month: "short",
                  day: "numeric",
                  year: "numeric",
                })}
              </span>
            </p>
          </div>

          <SafetyScoreGauge score={destination.safetyScore} size="lg" />
        </div>

        {/* 4 Color-Coded Metric Cells */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3.5 p-6 border-b border-[rgba(31,27,22,0.08)]">
          <div className="bg-[#E7F7EE] border border-[#15803D]/25 p-3.5 rounded-[10px]">
            <span className="text-[12px] font-medium text-[#14532D] block">Solo travel</span>
            <span className="font-mono text-[22px] font-semibold text-[#15803D] tabular-nums mt-1 block">
              {destination.soloTravelRating.toFixed(1)}/10
            </span>
            <div className="mt-2 h-1.5 rounded-full bg-white/80 overflow-hidden">
              <div
                className="h-full rounded-full bg-[#15803D]"
                style={{ width: `${Math.min(100, destination.soloTravelRating * 10)}%` }}
              />
            </div>
          </div>
          <div className="bg-[#FEF3DC] border border-[#D97706]/30 p-3.5 rounded-[10px]">
            <span className="text-[12px] font-medium text-[#92400E] block">Night lighting</span>
            <span className="font-mono text-[22px] font-semibold text-[#B45309] tabular-nums mt-1 block">
              {destination.nightLightingScore.toFixed(1)}/10
            </span>
            <div className="mt-2 h-1.5 rounded-full bg-white/80 overflow-hidden">
              <div
                className="h-full rounded-full bg-[#D97706]"
                style={{ width: `${Math.min(100, destination.nightLightingScore * 10)}%` }}
              />
            </div>
          </div>
          <div className="bg-[#EAEFFA] border border-[#2B4C8C]/25 p-3.5 rounded-[10px]">
            <span className="text-[12px] font-medium text-[#1E3A6E] block">Transit reliability</span>
            <span className="font-mono text-[22px] font-semibold text-[#2B4C8C] tabular-nums mt-1 block">
              {destination.transitReliability.toFixed(1)}/10
            </span>
            <div className="mt-2 h-1.5 rounded-full bg-white/80 overflow-hidden">
              <div
                className="h-full rounded-full bg-[#2B4C8C]"
                style={{ width: `${Math.min(100, destination.transitReliability * 10)}%` }}
              />
            </div>
          </div>
          <div className="bg-[#FDECEC] border border-[#B8332A]/25 p-3.5 rounded-[10px]">
            <span className="text-[12px] font-medium text-[#99261E] block">Emergency desk lines</span>
            <span className="font-mono text-[22px] font-semibold text-[#B8332A] tabular-nums mt-1 block">
              {destination.emergencyContacts.length}
            </span>
            <span className="text-[11px] font-medium text-[#99261E] mt-1.5 block">
              Verified active dialers
            </span>
          </div>
        </div>

        {/* Narrative Overview */}
        <div className="p-6">
          <h2 className="text-[13px] font-medium text-[#0E4D52] mb-1.5">
            Field assessment overview
          </h2>
          <p className="text-[#1F1B16] text-[15px] leading-[1.65]">
            {destination.overviewText}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-8 space-y-6">
          <div className="bg-[#FFFFFF] rounded-[16px] border border-[rgba(31,27,22,0.1)] border-t-[3px] border-t-[#2B4C8C] shadow-[0_2px_6px_rgba(14,77,82,0.05)] p-6">
            <h2 className="text-[18px] font-medium text-[#1F1B16] mb-4">
              Safety advisories for {destination.name}
            </h2>

            <div className="divide-y divide-[rgba(31,27,22,0.08)]">
              {destination.curatedTips.map((tip, idx) => {
                const TipIcon =
                  tip.category === "transport"
                    ? Train
                    : tip.category === "night_safety"
                    ? Moon
                    : MapPin;
                const iconStyle =
                  tip.category === "transport"
                    ? "bg-[#EAEFFA] text-[#2B4C8C] border-[#2B4C8C]/25"
                    : tip.category === "night_safety"
                    ? "bg-[#FEF3DC] text-[#92400E] border-[#D97706]/30"
                    : "bg-[#E6F4F4] text-[#0E4D52] border-[#0F6D72]/25";

                return (
                  <div key={idx} className="py-4 first:pt-0 last:pb-0 flex items-start gap-3.5">
                    <span className={`w-9 h-9 rounded-[8px] border flex items-center justify-center shrink-0 mt-0.5 ${iconStyle}`}>
                      <TipIcon className="w-4 h-4" strokeWidth={1.6} />
                    </span>
                    <div>
                      <h3 className="text-[14.5px] font-medium text-[#1F1B16]">{tip.title}</h3>
                      <p className="text-[13.5px] text-[#5E554A] mt-1 leading-[1.55]">
                        {tip.description}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="bg-[#FFFFFF] rounded-[16px] border border-[rgba(31,27,22,0.1)] border-t-[3px] border-t-[#15803D] shadow-[0_2px_6px_rgba(14,77,82,0.05)] p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <span className="w-7 h-7 rounded-[7px] bg-[#E7F7EE] text-[#15803D] flex items-center justify-center">
                  <Shield className="w-4 h-4" strokeWidth={1.6} />
                </span>
                <h2 className="text-[18px] font-medium text-[#1F1B16]">
                  Verified local infrastructure
                </h2>
              </div>
              <Link
                href="/explore"
                className="text-[13px] font-medium text-[#0E4D52] hover:text-[#B8332A] transition-[color] duration-150"
              >
                View on map
              </Link>
            </div>

            {destination.verifiedResources.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                {destination.verifiedResources.map((res) => (
                  <ResourceCard key={res.id} resource={res} />
                ))}
              </div>
            ) : (
              <div className="p-5 rounded-[10px] bg-[#E6F4F4]/60 border border-[#0F6D72]/20 text-center text-[13px] text-[#0E4D52]">
                Local points of interest are indexed via the pan-India emergency network.
              </div>
            )}
          </div>
        </div>

        {/* Right Column */}
        <div className="lg:col-span-4 space-y-6">
          <div className="bg-[#FFFFFF] border border-[#B8332A]/25 border-t-[3px] border-t-[#B8332A] rounded-[14px] p-5 shadow-[0_2px_6px_rgba(184,51,42,0.06)]">
            <div className="flex items-center gap-2 mb-2">
              <span className="w-7 h-7 rounded-[7px] bg-[#FDECEC] text-[#B8332A] flex items-center justify-center">
                <PhoneCall className="w-4 h-4" strokeWidth={1.6} />
              </span>
              <h3 className="text-[16px] font-medium text-[#1F1B16]">
                Official emergency helplines
              </h3>
            </div>
            <p className="text-[13px] text-[#5E554A] mb-4 leading-[1.5]">
              Direct toll-free lines covering {destination.name}, {destination.state}.
            </p>

            <div className="space-y-2.5">
              {destination.emergencyContacts.map((contact, idx) => (
                <a
                  key={idx}
                  href={`tel:${contact.number}`}
                  className="flex items-center justify-between gap-3 p-3 rounded-[10px] bg-[#FDECEC]/60 hover:bg-[#FDECEC] border border-[#B8332A]/20 transition-[background-color] duration-150 group"
                >
                  <div className="min-w-0">
                    <span className="text-[13px] font-medium text-[#1F1B16] block truncate">
                      {contact.name}
                    </span>
                    <span className="text-[12px] text-[#5E554A] block truncate">
                      {contact.description}
                    </span>
                  </div>
                  <span className="font-mono text-[13.5px] font-medium tabular-nums text-[#FFFFFF] bg-[#B8332A] group-hover:bg-[#9B271F] px-2.5 py-1 rounded-[6px] shrink-0 transition-[background-color] duration-150">
                    {contact.number}
                  </span>
                </a>
              ))}
            </div>
          </div>

          <div className="bg-[#FFFFFF] rounded-[14px] border border-[rgba(31,27,22,0.1)] border-t-[3px] border-t-[#7C2D56] p-5">
            <h3 className="text-[13.5px] font-medium text-[#1F1B16] mb-3 flex items-center gap-2">
              <span className="w-7 h-7 rounded-[7px] bg-[#F8EAF1] text-[#7C2D56] flex items-center justify-center">
                <BookOpen className="w-4 h-4" strokeWidth={1.6} />
              </span>
              <span>Primary sources</span>
            </h3>
            <div className="space-y-2.5">
              {destination.sources.map((src, idx) => (
                <div
                  key={idx}
                  className="text-[12.5px] p-3 rounded-[8px] bg-[#FAF7F2] border border-[rgba(31,27,22,0.08)]"
                >
                  <a
                    href={src.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-medium text-[#7C2D56] hover:text-[#B8332A] flex items-center justify-between gap-2 transition-[color] duration-150"
                  >
                    <span>{src.name}</span>
                    <ExternalLink className="w-3.5 h-3.5 shrink-0" strokeWidth={1.5} />
                  </a>
                  <span className="font-mono text-[11px] text-[#6E655A] mt-1 block">
                    Verified {src.publishedAt}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
