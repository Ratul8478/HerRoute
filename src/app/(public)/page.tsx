import Link from "next/link";
import { ArrowRight, MapPin, Clock, PhoneCall, ShieldCheck, Compass } from "lucide-react";
import { BrandMark } from "@/components/layout/BrandMark";
import { LandingAtlasPreview } from "@/components/landing/LandingAtlasPreview";
import { LandingScenariosSection } from "@/components/landing/LandingScenariosSection";
import { SafetyGraphPanel } from "@/components/landing/SafetyGraphPanel";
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
    <div className="min-h-screen flex flex-col text-[#1F1B16]">
      {/* Floating Apple Liquid Glass Pill Header */}
      <div className="sticky top-3 z-50 px-3 sm:px-6 pointer-events-none">
        <header className="pointer-events-auto max-w-[1200px] mx-auto px-4 sm:px-6 h-15 rounded-full liquid-glass-dark text-[#FDFBF7] flex items-center justify-between gap-4">
          <BrandMark href="/" variant="onDark" />

          <nav aria-label="Public navigation" className="hidden md:flex items-center gap-6 text-[13.5px] text-[#D7F2EE]">
            <Link href="/destinations" className="hover:text-[#FFFFFF] transition-[color] duration-150">
              State dossiers
            </Link>
            <Link href="/explore" className="hover:text-[#FFFFFF] transition-[color] duration-150">
              Live safety map
            </Link>
            <Link
              href="/emergency"
              className="px-3.5 py-1.5 rounded-full bg-[#D9382E] hover:bg-[#B8332A] text-[#FFFFFF] font-medium text-[12.5px] font-mono tabular-nums shadow-[inset_0_1px_0_rgba(255,255,255,0.3)] transition-[background-color] duration-150"
            >
              Emergency 112
            </Link>
          </nav>

          <div className="flex items-center gap-2">
            <Link
              href="/login"
              className="text-[13.5px] font-medium text-[#D7F2EE] hover:text-[#FFFFFF] px-3 py-1.5 rounded-full hover:bg-white/12 transition-[color,background-color] duration-150"
            >
              Sign in
            </Link>
            <Link
              href="/register"
              className="h-9 px-4 rounded-full bg-[#D97706] hover:bg-[#B45309] text-[#FFFFFF] text-[13.5px] font-medium inline-flex items-center gap-1.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.3)] transition-[background-color,transform] duration-150 active:scale-[0.98]"
            >
              <span>Get started</span>
              <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.6} />
            </Link>
          </div>
        </header>
      </div>

      <main className="flex-1">
        {/* Hero with Saturated Veranda Artwork & Jewel Preview Window */}
        <section className="relative overflow-hidden border-b border-[rgba(14,77,82,0.12)] bg-[#FAF5EC]">
          <div
            className="hidden lg:block absolute inset-y-0 right-0 w-[68%] pointer-events-none select-none"
            aria-hidden="true"
          >
            <img
              src="/images/hero-twilight-india.webp"
              alt=""
              className="w-full h-full object-cover object-right saturate-[1.15]"
              style={{
                maskImage:
                  "linear-gradient(to right, transparent 0%, black 26%, black 100%), linear-gradient(to bottom, black 75%, transparent 100%)",
                WebkitMaskComposite: "source-in",
                maskComposite: "intersect",
              }}
            />
          </div>

          <div className="relative max-w-[1200px] mx-auto px-4 sm:px-8 pt-12 sm:pt-18 lg:pt-20">
            <div className="max-w-[550px] animate-hero-enter">
              <p className="inline-flex items-center gap-2 font-mono text-[12px] text-[#0E4D52] bg-[#E6F4F4] border border-[#0F6D72]/25 px-3 py-1 rounded-[7px] tabular-nums mb-5">
                <span className="w-2 h-2 rounded-full bg-[#0F6D72]" aria-hidden="true" />
                28 states · 8 union territories · 112 / 1090 integrated
              </p>

              <h1 className="font-display text-[40px] sm:text-[52px] lg:text-[62px] font-normal leading-[1.03] tracking-[-0.025em] text-[#09363A] mb-5">
                Travel India on your own terms, with clear ground intel
              </h1>

              <p className="text-[17px] sm:text-[18px] leading-[1.58] text-[#4C443B] max-w-[34rem] mb-8">
                Verified neighborhood lighting, transit corridor notes, scheduled check-ins, and national 112 emergency directories built for solo women travelers.
              </p>

              <div className="flex flex-wrap items-center gap-3">
                <Link
                  href="/destinations"
                  className="h-11 px-5.5 rounded-full bg-[#B8332A] hover:bg-[#9B271F] text-[#FFFFFF] text-[14.5px] font-medium inline-flex items-center gap-2 shadow-[inset_0_1px_0_rgba(255,255,255,0.3),0_8px_22px_rgba(184,51,42,0.28)] transition-[background-color,transform] duration-200 active:scale-[0.98]"
                >
                  <span>Explore state dossiers</span>
                  <ArrowRight className="w-4 h-4" strokeWidth={1.6} />
                </Link>
                <Link
                  href="/explore"
                  className="h-11 px-5.5 rounded-full liquid-pill text-[#0E4D52] text-[14.5px] font-medium inline-flex items-center gap-2"
                >
                  <MapPin className="w-4 h-4 text-[#0F6D72]" strokeWidth={1.6} />
                  <span>Open live safety map</span>
                </Link>
              </div>
            </div>

            {/* Mobile/Tablet Artwork Card */}
            <div className="lg:hidden mt-8 rounded-[14px] overflow-hidden border border-[#0F6D72]/20 bg-[#FFFFFF]">
              <img
                src="/images/hero-twilight-india.webp"
                alt="Illustration of a solo woman traveler walking along a quiet sunlit sandstone station veranda in India"
                className="w-full h-56 sm:h-72 object-cover object-right saturate-[1.15]"
              />
            </div>

            {/* Interactive Atlas Showcase Window */}
            <LandingAtlasPreview />
          </div>
        </section>

        {/* Interactive Scenario Themes & 7-Region Coverage */}
        <LandingScenariosSection />

        {/* Graphical Regional Safety Index & Workflow Knowledge Graph */}
        <SafetyGraphPanel />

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
                    className="p-5 sm:p-6 rounded-[22px] liquid-glass-interactive flex items-start gap-4"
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

          {/* Deep Peacock Heritage Scope Banner */}
          <div className="mt-16 p-6 rounded-[14px] bg-[#0E4D52] text-[#FDFBF7] flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-[0_6px_18px_rgba(14,77,82,0.16)]">
            <div className="flex items-start gap-3">
              <span className="w-8 h-8 rounded-[8px] bg-white/12 flex items-center justify-center shrink-0 mt-0.5">
                <ShieldCheck className="w-4 h-4 text-[#FCD34D]" strokeWidth={1.6} />
              </span>
              <p className="text-[13.5px] leading-[1.55] text-[#E2F3F2] max-w-3xl">
                <strong className="font-medium text-[#FFFFFF]">Scope notice:</strong> HerRoute is an independent travel safety intelligence and personal check-in tool, not a police or government dispatch service. In immediate danger, always dial{" "}
                <span className="font-mono font-medium text-[#FCD34D]">112</span> or{" "}
                <span className="font-mono font-medium text-[#FCD34D]">1090</span> directly.
              </p>
            </div>
            <Link
              href="/emergency"
              className="shrink-0 h-9 px-4 rounded-[8px] bg-[#D97706] hover:bg-[#B45309] text-[13px] font-medium text-[#FFFFFF] inline-flex items-center justify-center transition-[background-color] duration-150"
            >
              Open emergency directory
            </Link>
          </div>
        </section>
      </main>

      {/* Deepest Peacock Footer */}
      <footer className="border-t border-[#0E4D52] bg-[#09363A] py-8 px-4 sm:px-8 text-[13px] text-[#C5E4E3]">
        <div className="max-w-[1200px] mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <BrandMark href="/" size="sm" variant="onDark" />
            <span className="text-[#8ECACA]">
              India travel safety atlas · {new Date().getFullYear()}
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-6">
            <Link href="/privacy" className="hover:text-[#FFFFFF] transition-[color] duration-150">
              DPDP privacy notice
            </Link>
            <Link href="/safety" className="hover:text-[#FFFFFF] transition-[color] duration-150">
              Methodology &amp; disclaimers
            </Link>
            <Link
              href="/emergency"
              className="text-[#FCA5A5] hover:text-[#FFFFFF] font-medium font-mono tabular-nums transition-[color] duration-150"
            >
              National Emergency: 112
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
