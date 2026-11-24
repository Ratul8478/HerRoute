"use client";

import React from "react";
import Link from "next/link";
import { notFound, useParams } from "next/navigation";
import { getDestinationBySlug } from "@/features/destinations/actions";
import { SafetyScoreGauge } from "@/features/destinations/components/SafetyScoreGauge";
import { ResourceCard } from "@/features/map/components/ResourceCard";
import { ArrowLeft, PhoneCall, Shield, ShieldAlert, Sparkles, MapPin, ExternalLink } from "lucide-react";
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
      <div className="max-w-5xl mx-auto px-4 py-8 space-y-6">
        <div className="h-6 w-32 bg-gray-800 rounded animate-pulse"></div>
        <div className="h-64 bg-gray-900 rounded-3xl border border-gray-800 animate-pulse"></div>
      </div>
    );
  }

  if (error || !destination) {
    notFound();
  }

  return (
    <div className="max-w-5xl mx-auto px-4 py-6 space-y-8">
      {/* Breadcrumb / Back Link */}
      <div>
        <Link
          href="/destinations"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-gray-400 hover:text-white transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to All 36 Indian Destinations</span>
        </Link>
      </div>

      {/* Header Banner */}
      <div className="bg-gray-900/90 rounded-3xl border border-gray-800 p-6 sm:p-8 shadow-xl">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-6 border-b border-gray-800">
          <div>
            <div className="flex items-center gap-2 flex-wrap mb-1">
              <span className="text-xs font-bold text-rose-400 uppercase tracking-wider">
                {destination.state}, {destination.country}
              </span>
              {destination.region && (
                <span className="text-[10px] px-2.5 py-0.5 rounded-full bg-gray-800 text-gray-300 border border-gray-700 font-semibold">
                  {destination.region} Region
                </span>
              )}
            </div>
            <h1 className="text-3xl md:text-4xl font-black text-white mt-1">
              {destination.name} Safety Dossier
            </h1>
            <p className="text-xs text-gray-400 mt-2 flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
              Audited by HerRoute Safety Intelligence • Last verified:{" "}
              {new Date(destination.lastVerifiedAt).toLocaleDateString("en-IN", {
                month: "short",
                day: "numeric",
                year: "numeric",
              })}
            </p>
          </div>

          <SafetyScoreGauge score={destination.safetyScore} size="lg" />
        </div>

        {/* Core Metrics */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 py-6 border-b border-gray-800 text-center">
          <div className="bg-gray-950/60 border border-gray-800/80 p-4 rounded-2xl">
            <span className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider block">
              Solo Travel Score
            </span>
            <span className="text-2xl font-black text-white mt-1 block">
              {destination.soloTravelRating.toFixed(1)}/10
            </span>
          </div>

          <div className="bg-gray-950/60 border border-gray-800/80 p-4 rounded-2xl">
            <span className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider block">
              Night Street Lighting
            </span>
            <span className="text-2xl font-black text-white mt-1 block">
              {destination.nightLightingScore.toFixed(1)}/10
            </span>
          </div>

          <div className="bg-gray-950/60 border border-gray-800/80 p-4 rounded-2xl">
            <span className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider block">
              Transit Reliability
            </span>
            <span className="text-2xl font-black text-white mt-1 block">
              {destination.transitReliability.toFixed(1)}/10
            </span>
          </div>

          <div className="bg-gray-950/60 border border-gray-800/80 p-4 rounded-2xl">
            <span className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider block">
              Emergency Network
            </span>
            <span className="text-2xl font-black text-white mt-1 block">
              {destination.emergencyContacts.length} Contacts
            </span>
          </div>
        </div>

        {/* Narrative Overview */}
        <div className="pt-6">
          <h2 className="text-xs font-bold uppercase tracking-wider text-rose-400 mb-2">
            Safety Assessment Overview
          </h2>
          <p className="text-gray-300 text-base leading-relaxed">
            {destination.overviewText}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column: Curated Safety Tips & Resources */}
        <div className="lg:col-span-2 space-y-8">
          {/* Safety Tips Section */}
          <div className="bg-gray-900/90 rounded-3xl border border-gray-800 p-6 sm:p-8 shadow-xl">
            <div className="flex items-center gap-2 mb-6">
              <span className="text-2xl">💡</span>
              <h2 className="text-xl font-bold text-white">
                Curated Safety Advisories for {destination.name}
              </h2>
            </div>

            <div className="space-y-4">
              {destination.curatedTips.map((tip, idx) => (
                <div
                  key={idx}
                  className="bg-gray-950/60 border border-gray-800/80 p-4 rounded-2xl flex items-start gap-3.5"
                >
                  <span className="text-lg mt-0.5">
                    {tip.category === "transport"
                      ? "🚕"
                      : tip.category === "night_safety"
                      ? "🌙"
                      : "📍"}
                  </span>
                  <div>
                    <h3 className="text-sm font-bold text-white">{tip.title}</h3>
                    <p className="text-xs text-gray-400 mt-1 leading-relaxed">
                      {tip.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Verified Local Resources */}
          <div className="bg-gray-900/90 rounded-3xl border border-gray-800 p-6 sm:p-8 shadow-xl">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-2">
                <Shield className="w-5 h-5 text-emerald-400" />
                <h2 className="text-xl font-bold text-white">
                  Verified Local Emergency Infrastructure
                </h2>
              </div>
              <Link
                href="/explore"
                className="text-xs font-bold text-rose-400 hover:text-rose-300 transition-colors"
              >
                View on Live Map →
              </Link>
            </div>

            {destination.verifiedResources.length > 0 ? (
              <div className="space-y-4">
                {destination.verifiedResources.map((res) => (
                  <ResourceCard key={res.id} resource={res} />
                ))}
              </div>
            ) : (
              <div className="p-6 rounded-2xl bg-gray-950/40 border border-gray-800/60 text-center text-xs text-gray-400">
                Local GPS points of interest mapped via Pan-India SOS network.
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Emergency Speed-Dial & Sources */}
        <div className="space-y-6">
          {/* Emergency Speed-Dial */}
          <div className="bg-gradient-to-br from-rose-950/60 via-gray-900 to-gray-900 border border-rose-900/50 rounded-3xl p-6 shadow-xl">
            <div className="flex items-center gap-2 mb-3">
              <PhoneCall className="w-5 h-5 text-rose-400" />
              <h3 className="text-lg font-bold text-white">
                Official Emergency Helplines
              </h3>
            </div>

            <p className="text-xs text-gray-300 mb-4 leading-relaxed">
              Toll-free verified government lines for {destination.name}, {destination.state}. Tap to dial immediately:
            </p>

            <div className="space-y-2.5">
              {destination.emergencyContacts.map((contact, idx) => (
                <a
                  key={idx}
                  href={`tel:${contact.number}`}
                  className="flex items-center justify-between p-3.5 rounded-2xl bg-gray-950/80 hover:bg-gray-950 border border-gray-800 hover:border-rose-700/50 text-white shadow-md transition-all group"
                >
                  <div>
                    <span className="text-xs font-bold block">{contact.name}</span>
                    <span className="text-[11px] text-gray-400 block">{contact.description}</span>
                  </div>
                  <span className="text-sm font-black text-rose-400 bg-rose-950/60 px-3 py-1.5 rounded-xl border border-rose-800/60 group-hover:bg-rose-600 group-hover:text-white transition-colors">
                    {contact.number}
                  </span>
                </a>
              ))}
            </div>
          </div>

          {/* Official Sourced Citations */}
          <div className="bg-gray-900/90 rounded-3xl border border-gray-800 p-6 shadow-xl">
            <h3 className="text-xs font-bold uppercase tracking-wider text-gray-400 mb-3 flex items-center gap-1.5">
              <ShieldAlert className="w-3.5 h-3.5 text-rose-400" />
              Official Verification Sources
            </h3>
            <div className="space-y-3">
              {destination.sources.map((src, idx) => (
                <div key={idx} className="text-xs p-3 rounded-xl bg-gray-950/50 border border-gray-800/60">
                  <a
                    href={src.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-semibold text-rose-400 hover:text-rose-300 flex items-center justify-between gap-1 group"
                  >
                    <span>{src.name}</span>
                    <ExternalLink className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
                  </a>
                  <span className="text-[10px] text-gray-500 mt-1 block">
                    Verified: {src.publishedAt}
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
