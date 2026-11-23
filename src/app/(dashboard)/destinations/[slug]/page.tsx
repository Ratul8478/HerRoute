import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getDestinationBySlug } from "@/features/destinations/actions";
import { SafetyScoreGauge } from "@/features/destinations/components/SafetyScoreGauge";
import { ResourceCard } from "@/features/map/components/ResourceCard";

interface DestinationPageProps {
  params: Promise<{ slug: string }>;
}

export default async function DestinationDossierPage({ params }: DestinationPageProps) {
  const { slug } = await params;
  const result = await getDestinationBySlug(slug);

  if (!result.success || !result.data) {
    notFound();
  }

  const destination = result.data;

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      {/* Breadcrumb / Back Link */}
      <div className="mb-6">
        <Link
          href="/destinations"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-800 transition-colors"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
          <span>Back to Destinations</span>
        </Link>
      </div>

      {/* Header Banner */}
      <div className="bg-white rounded-3xl border border-slate-200 p-8 shadow-sm mb-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-6 border-b border-slate-100">
          <div>
            <span className="text-xs font-bold text-terracotta uppercase tracking-wider">
              {destination.state}, {destination.country}
            </span>
            <h1 className="text-3xl md:text-4xl font-extrabold text-slate-900 mt-1">
              {destination.name} Safety Dossier
            </h1>
            <p className="text-xs text-slate-500 mt-1">
              Audited by HerRoute Safety Team • Last verified: {new Date(destination.lastVerifiedAt).toLocaleDateString("en-IN", { month: "short", day: "numeric", year: "numeric" })}
            </p>
          </div>

          <SafetyScoreGauge score={destination.safetyScore} size="lg" />
        </div>

        {/* Core Metrics */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 py-6 border-b border-slate-100 text-center">
          <div className="bg-slate-50 p-4 rounded-2xl">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider block">
              Solo Travel Friendliness
            </span>
            <span className="text-2xl font-black text-slate-900 mt-1 block">
              {destination.soloTravelRating.toFixed(1)}/10
            </span>
          </div>

          <div className="bg-slate-50 p-4 rounded-2xl">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider block">
              Night Street Lighting
            </span>
            <span className="text-2xl font-black text-slate-900 mt-1 block">
              {destination.nightLightingScore.toFixed(1)}/10
            </span>
          </div>

          <div className="bg-slate-50 p-4 rounded-2xl">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider block">
              Transit Reliability
            </span>
            <span className="text-2xl font-black text-slate-900 mt-1 block">
              {destination.transitReliability.toFixed(1)}/10
            </span>
          </div>

          <div className="bg-slate-50 p-4 rounded-2xl">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider block">
              Verified Emergency Hubs
            </span>
            <span className="text-2xl font-black text-slate-900 mt-1 block">
              {destination.verifiedResourcesCount} Active
            </span>
          </div>
        </div>

        {/* Narrative Overview */}
        <div className="pt-6">
          <h2 className="text-sm font-bold uppercase tracking-wider text-slate-500 mb-2">
            Safety Assessment Overview
          </h2>
          <p className="text-slate-700 text-base leading-relaxed">
            {destination.overviewText}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
        {/* Left Column: Curated Safety Tips & Resources */}
        <div className="lg:col-span-2 space-y-8">
          {/* Safety Tips Section */}
          <div className="bg-white rounded-3xl border border-slate-200 p-8 shadow-sm">
            <div className="flex items-center gap-2 mb-6">
              <span className="text-2xl">💡</span>
              <h2 className="text-xl font-bold text-slate-900">
                Curated Safety Advisories for {destination.name}
              </h2>
            </div>

            <div className="space-y-4">
              {destination.curatedTips.map((tip, idx) => (
                <div
                  key={idx}
                  className="bg-sand-light/40 border border-sand p-4 rounded-2xl flex items-start gap-3.5"
                >
                  <span className="text-lg mt-0.5">
                    {tip.category === "transport" ? "🚕" : tip.category === "night_safety" ? "🌙" : "📍"}
                  </span>
                  <div>
                    <h3 className="text-sm font-bold text-slate-900">
                      {tip.title}
                    </h3>
                    <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                      {tip.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Verified Local Resources */}
          <div className="bg-white rounded-3xl border border-slate-200 p-8 shadow-sm">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-2">
                <span className="text-2xl">🛡️</span>
                <h2 className="text-xl font-bold text-slate-900">
                  Verified Local Emergency Infrastructure
                </h2>
              </div>
              <Link
                href="/explore"
                className="text-xs font-bold text-terracotta hover:underline"
              >
                View on Live Map →
              </Link>
            </div>

            <div className="space-y-4">
              {destination.verifiedResources.map((res) => (
                <ResourceCard
                  key={res.id}
                  resource={res}
                />
              ))}
            </div>
          </div>
        </div>

        {/* Right Column: Emergency Speed-Dial & Sources */}
        <div className="space-y-6">
          {/* Emergency Speed-Dial */}
          <div className="bg-gradient-to-br from-rose-50 to-orange-50 border border-rose-200 rounded-3xl p-6 shadow-sm">
            <div className="flex items-center gap-2 mb-4">
              <span className="text-2xl">🚨</span>
              <h3 className="text-lg font-bold text-rose-950">
                Local Emergency Helplines
              </h3>
            </div>

            <p className="text-xs text-rose-800 mb-4 leading-relaxed">
              Toll-free government numbers verified for {destination.name}. Tap to call immediately:
            </p>

            <div className="space-y-2.5">
              {destination.emergencyContacts.map((contact, idx) => (
                <a
                  key={idx}
                  href={`tel:${contact.number}`}
                  className="flex items-center justify-between p-3 rounded-xl bg-white/90 hover:bg-white border border-rose-200 text-slate-900 shadow-sm transition-all group"
                >
                  <div>
                    <span className="text-xs font-bold block">{contact.name}</span>
                    <span className="text-[11px] text-slate-500 block">{contact.description}</span>
                  </div>
                  <span className="text-sm font-black text-rose-600 bg-rose-50 px-2.5 py-1 rounded-lg group-hover:bg-rose-600 group-hover:text-white transition-colors">
                    {contact.number}
                  </span>
                </a>
              ))}
            </div>
          </div>

          {/* Official Sourced Citations */}
          <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">
              Official Data Sources
            </h3>
            <div className="space-y-3">
              {destination.sources.map((src, idx) => (
                <div key={idx} className="text-xs">
                  <a
                    href={src.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-medium text-slate-800 hover:text-terracotta underline block"
                  >
                    {src.name} ↗
                  </a>
                  <span className="text-[11px] text-slate-400">
                    Published: {src.publishedAt}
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
