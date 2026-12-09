import Link from "next/link";
import Image from "next/image";
import { ArrowRight, MapPin, Clock, PhoneCall, ShieldCheck, Compass } from "lucide-react";
import { BrandMark } from "@/components/layout/BrandMark";
import { LandingAtlasPreview } from "@/components/landing/LandingAtlasPreview";
import { LandingScenariosSection } from "@/components/landing/LandingScenariosSection";
import { SafetyGraphPanel } from "@/components/landing/SafetyGraphPanel";
import { EasySafetyPanel } from "@/components/dashboard/EasySafetyPanel";
import { LandingTrustAndInstall } from "@/components/landing/LandingTrustAndInstall";

const CAPABILITIES = [
  {
    icon: Compass,
    iconBox: "bg-[#E6F4F4] border-[#0F6D72]/25 text-[#0E4D52]",
    accentRule: "text-[#0F6D72]",
    title: "36-state safety dossiers",
    description:
      "Every Indian state and union territory documented with street-lighting assessments, public transit reliability, and named local help desks.",
  },
  {
    icon: Clock,
    iconBox: "bg-[#E7F7EE] border-[#15803D]/25 text-[#15803D]",
    accentRule: "text-[#15803D]",
    title: "Scheduled check-ins with grace escalation",
    description:
      "Confirm arrival in one tap. If a scheduled window plus its 30-minute grace period passes unconfirmed, trusted contacts receive your itinerary note.",
  },
  {
    icon: PhoneCall,
    iconBox: "bg-[#FDECEC] border-[#B8332A]/25 text-[#B8332A]",
    accentRule: "text-[#B8332A]",
    title: "Direct 112, 1090, and 181 dispatch tools",
    description:
      "One-tap telecom dialers, offline SMS coordinate links that work without mobile data, plus a printable pocket card and medical lockscreen QR.",
  },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen flex flex-col text-[#0F172A]">
      {/* Alpine Mist Liquid Glass Floating Pill Header */}
      <header className="sticky top-3 z-50 px-3 sm:px-6 text-slate-900">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 h-14 rounded-full alpine-glass flex items-center justify-between gap-4">
          <BrandMark href="/" variant="light" />

          <nav aria-label="Public navigation" className="hidden md:flex items-center gap-7 text-[14px] text-slate-700 font-medium">
            <Link href="/destinations" className="hover:text-[#0284C7] transition-[color] duration-150">
              State dossiers
            </Link>
            <Link href="/explore" className="hover:text-[#0284C7] transition-[color] duration-150">
              Live safety map
            </Link>
            <Link
              href="/emergency"
              className="px-3.5 py-1.5 rounded-full bg-gradient-to-b from-[#EF4444] to-[#DC2626] hover:from-[#DC2626] hover:to-[#B91C1C] text-white font-semibold text-[13px] font-mono tabular-nums shadow-[0_6px_16px_rgba(220,38,38,0.28)] transition-all duration-150"
            >
              Emergency 112
            </Link>
          </nav>

          <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
            <Link
              href="/login"
              className="text-[13px] sm:text-[13.5px] font-medium text-slate-700 hover:text-slate-900 px-2.5 sm:px-3 py-1.5 rounded-full hover:bg-white/60 whitespace-nowrap shrink-0 transition-[color,background-color] duration-150"
            >
              Sign in
            </Link>
            <Link
              href="/register"
              className="h-8.5 sm:h-9 px-3 sm:px-4 rounded-full bg-[#0284C7] hover:bg-[#0369A1] text-white text-[12.5px] sm:text-[13.5px] font-medium inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 shadow-[0_6px_16px_rgba(2,132,199,0.24)] transition-all duration-150"
            >
              <span>Get started</span>
              <ArrowRight className="w-3.5 h-3.5 shrink-0" strokeWidth={1.7} />
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* Alpine Mist Liquid Glass Hero */}
        <section className="border-b border-white/60">
          <div className="max-w-[1200px] mx-auto px-4 sm:px-8 pt-12 sm:pt-16 lg:pt-20 pb-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
              <div className="lg:col-span-6 animate-hero-enter">
                <p className="inline-flex items-center gap-2 font-mono text-[12px] text-[#0F766E] bg-teal-50 border border-teal-200 px-3 py-1 rounded-full tabular-nums mb-5">
                  <span className="w-2 h-2 rounded-full bg-[#0F766E]" aria-hidden="true" />
                  28 states · 8 union territories · 112 / 1090 integrated
                </p>

                <h1 className="font-display text-[40px] sm:text-[50px] lg:text-[56px] font-normal leading-[1.04] tracking-[-0.025em] text-slate-900 mb-5">
                  Travel India on your own terms, with clear ground intel
                </h1>

                <p className="text-[17px] leading-[1.6] text-slate-600 max-w-[34rem] mb-8">
                  Verified neighborhood lighting, transit corridor notes, scheduled check-ins, and national 112 emergency directories built for solo women travelers.
                </p>

                <div className="flex flex-wrap items-center gap-3">
                  <Link
                    href="/destinations"
                    className="h-11 px-5 rounded-xl bg-[#DC2626] hover:bg-[#B91C1C] text-white text-[14.5px] font-medium inline-flex items-center gap-2 shadow-[0_2px_8px_rgba(220,38,38,0.2)] transition-[background-color] duration-150"
                  >
                    <span>Explore state dossiers</span>
                    <ArrowRight className="w-4 h-4" strokeWidth={1.7} />
                  </Link>
                  <Link
                    href="/explore"
                    className="h-11 px-5 rounded-xl bg-white hover:bg-slate-50 border border-slate-200 text-slate-900 text-[14.5px] font-medium inline-flex items-center gap-2 transition-[background-color,border-color] duration-150"
                  >
                    <MapPin className="w-4 h-4 text-[#0F766E]" strokeWidth={1.7} />
                    <span>Open live safety map</span>
                  </Link>
                </div>
              </div>

              <div className="lg:col-span-6">
                <div className="rounded-2xl overflow-hidden border border-slate-200 bg-white shadow-[0_12px_32px_rgba(15,23,42,0.08)]">
                  <Image
                    src="/images/hero-twilight-india.webp"
                    alt="Illustration of a solo woman traveler walking along a quiet sunlit sandstone station veranda in India"
                    width={1200}
                    height={800}
                    priority
                    className="w-full h-64 sm:h-80 lg:h-[340px] object-cover object-right"
                  />
                </div>
              </div>
            </div>

            {/* Interactive Atlas Showcase Window */}
            <LandingAtlasPreview />
          </div>
        </section>

        {/* Interactive Scenario Themes & 7-Region Coverage */}
        <LandingScenariosSection />

        {/* Graphical Regional Safety Index & Workflow Knowledge Graph */}
        <SafetyGraphPanel />

        {/* Easy Visual & Voice Safety Mode (বাংলা / EN) for Everyone */}
        <section className="max-w-[1200px] mx-auto px-4 sm:px-8 pt-10">
          <EasySafetyPanel />
        </section>

        {/* Solo Traveler Field Notes & PWA Install CTA */}
        <LandingTrustAndInstall />

        {/* Capabilities Section with Rich Domain Color Identity */}
        <section className="py-16 sm:py-20 max-w-[1200px] mx-auto px-4 sm:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
            <div className="lg:col-span-5">
              <span className="inline-block font-mono text-[12px] font-medium text-[#92400E] bg-[#FEF3DC] border border-[#D97706]/30 px-2.5 py-1 rounded-[6px] mb-3">
                Built for real transit
              </span>
              <h2 className="font-display text-[32px] sm:text-[38px] font-normal leading-[1.12] tracking-[-0.02em] text-[#09363A] mb-4">
                Practical safety workflows, never vague promises
              </h2>
              <p className="text-[15px] leading-[1.6] text-[#5E554A] mb-6">
                Every score breaks down into verifiable components: street lighting, transit reliability, and named local stations. No black-box safety claims.
              </p>
              <Link
                href="/register"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-[8px] bg-[#0E4D52] hover:bg-[#09363A] text-[#FFFFFF] text-[13.5px] font-medium transition-[background-color] duration-150"
              >
                <span>Create a free traveler account</span>
                <ArrowRight className="w-4 h-4" strokeWidth={1.6} />
              </Link>
            </div>

            <div className="lg:col-span-7 space-y-3.5">
              {CAPABILITIES.map((cap) => {
                const Icon = cap.icon;
                return (
                  <div
                    key={cap.title}
                    className="p-5 sm:p-6 rounded-[22px] alpine-glass-card flex items-start gap-4"
                  >
                    <span
                      className={`w-10 h-10 rounded-[10px] border flex items-center justify-center shrink-0 mt-0.5 ${cap.iconBox}`}
                    >
                      <Icon className="w-5 h-5" strokeWidth={1.6} />
                    </span>
                    <div>
                      <h3 className={`text-[16px] font-medium mb-1 ${cap.accentRule}`}>{cap.title}</h3>
                      <p className="text-[14px] leading-[1.6] text-[#5E554A]">{cap.description}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Alpine Mist Scope Banner */}
          <div className="mt-16 p-6 rounded-[22px] alpine-glass flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <span className="w-8 h-8 rounded-lg bg-teal-50 border border-teal-200 flex items-center justify-center shrink-0 mt-0.5">
                <ShieldCheck className="w-4 h-4 text-[#0F766E]" strokeWidth={1.7} />
              </span>
              <p className="text-[13.5px] leading-[1.55] text-slate-600 max-w-3xl">
                <strong className="font-semibold text-slate-900">Scope notice:</strong> HerRoute is an independent travel safety intelligence and personal check-in tool, not a police or government dispatch service. In immediate danger, always dial{" "}
                <span className="font-mono font-semibold text-[#DC2626]">112</span> or{" "}
                <span className="font-mono font-semibold text-[#DC2626]">1090</span> directly.
              </p>
            </div>
            <Link
              href="/emergency"
              className="shrink-0 h-9.5 px-4 rounded-xl bg-[#DC2626] hover:bg-[#B91C1C] text-[13px] font-medium text-white inline-flex items-center justify-center transition-[background-color] duration-150"
            >
              Open emergency directory
            </Link>
          </div>
        </section>
      </main>

      {/* Alpine Mist Footer */}
      <footer className="border-t border-white/70 alpine-glass py-8 px-4 sm:px-8 text-[13px] text-slate-600">
        <div className="max-w-[1200px] mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <BrandMark href="/" size="sm" variant="light" />
            <span className="text-slate-500">
              India travel safety atlas · {new Date().getFullYear()}
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-6">
            <Link href="/privacy" className="hover:text-slate-900 transition-[color] duration-150">
              DPDP privacy notice
            </Link>
            <Link href="/safety" className="hover:text-slate-900 transition-[color] duration-150">
              Methodology &amp; disclaimers
            </Link>
            <Link
              href="/emergency"
              className="text-[#DC2626] hover:text-[#B91C1C] font-semibold font-mono tabular-nums transition-[color] duration-150"
            >
              National Emergency: 112
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
