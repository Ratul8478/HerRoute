import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import {
  Clock,
  MapPin,
  PhoneCall,
  CheckCircle2,
  Navigation,
  HeartPulse,
  Train,
  Building2,
  CloudRain,
  Scale,
  FileText,
  AlertTriangle,
  ArrowRight,
  Shield,
  Compass,
} from "lucide-react";
import { getAuthenticatedUser } from "@/lib/auth/session";
import { OnboardingChecklist } from "@/components/dashboard/OnboardingChecklist";

export const metadata: Metadata = {
  title: "Traveler Overview — HerRoute",
  description: "Monitor scheduled check-ins, active transit guardian, and state safety dossiers.",
};

const FIELD_TOOLS = [
  {
    label: "Live Journey Guardian",
    meta: "Cab & transit GPS",
    href: "/active-journey",
    icon: Navigation,
    iconBg: "bg-[#E6F4F4] text-[#0E4D52] border-[#0F6D72]/25",
  },
  {
    label: "Emergency Medical & Lockscreen QR",
    meta: "Vitals pass",
    href: "/medical-emergency",
    icon: HeartPulse,
    iconBg: "bg-[#FDECEC] text-[#B8332A] border-[#B8332A]/25",
  },
  {
    label: "Offline Dossier & Pocket Card",
    meta: "Printable",
    href: "/trip-dossier",
    icon: FileText,
    iconBg: "bg-[#F8EAF1] text-[#7C2D56] border-[#7C2D56]/25",
  },
  {
    label: "Monsoon & Weather Sentinel",
    meta: "Alerts",
    href: "/weather-safety",
    icon: CloudRain,
    iconBg: "bg-[#FEF3DC] text-[#92400E] border-[#D97706]/30",
  },
  {
    label: "Metro & Night Transit Safety",
    meta: "Coaches & booths",
    href: "/transit-safety",
    icon: Train,
    iconBg: "bg-[#EAEFFA] text-[#2B4C8C] border-[#2B4C8C]/25",
  },
  {
    label: "Room & Stay Security Auditor",
    meta: "Checklist",
    href: "/stay-safety",
    icon: Building2,
    iconBg: "bg-[#E7F7EE] text-[#15803D] border-[#15803D]/25",
  },
  {
    label: "Women's Legal Rights & Zero FIR",
    meta: "Statutory guide",
    href: "/legal-rights",
    icon: Scale,
    iconBg: "bg-[#F8EAF1] text-[#7C2D56] border-[#7C2D56]/25",
  },
  {
    label: "Report Hazard or Safe Haven",
    meta: "Contribute",
    href: "/report-incident",
    icon: AlertTriangle,
    iconBg: "bg-[#FEF3DC] text-[#B45309] border-[#D97706]/30",
  },
];

export default async function DashboardPage() {
  const user = await getAuthenticatedUser();
  if (!user) {
    redirect("/login?next=/dashboard");
  }
  const displayName = user.displayName || "Traveler";

  return (
    <div className="space-y-6">
      {/* Liquid Glass Command Hero */}
      <header className="liquid-glass-dark rounded-[28px] text-[#FDFBF7] p-6 sm:p-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <p className="inline-flex items-center gap-2 font-mono text-[12px] text-[#A7F3D0] bg-white/10 border border-white/15 px-3 py-1 rounded-full mb-2.5">
              <span className="w-2 h-2 rounded-full bg-[#34D399]" aria-hidden="true" />
              <span>Signed in as {displayName}</span>
            </p>
            <h1 className="font-display text-[32px] sm:text-[42px] font-normal leading-[1.06] tracking-[-0.025em] text-[#FFFFFF]">
              Travel safety overview
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <Link
              href="/active-journey"
              className="h-10 px-4.5 rounded-full bg-white/15 hover:bg-white/24 border border-white/25 text-[#FFFFFF] text-[13px] font-medium inline-flex items-center gap-2 backdrop-blur-md transition-[background-color,transform] duration-200 active:scale-[0.98]"
            >
              <Navigation className="w-3.5 h-3.5 text-[#5EEAD4]" strokeWidth={1.6} />
              <span>Live guardian</span>
            </Link>
            <Link
              href="/explore"
              className="h-10 px-4.5 rounded-full bg-[#D97706] hover:bg-[#B45309] text-[#FFFFFF] text-[13px] font-medium inline-flex items-center gap-2 shadow-[inset_0_1px_0_rgba(255,255,255,0.35),0_6px_18px_rgba(217,119,6,0.3)] transition-[background-color,transform] duration-200 active:scale-[0.98]"
            >
              <MapPin className="w-3.5 h-3.5" strokeWidth={1.6} />
              <span>Open safety map</span>
            </Link>
          </div>
        </div>

        {/* Integrated Telemetry Strip inside Hero */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
          <Link
            href="/check-ins"
            className="rounded-[20px] bg-white/10 hover:bg-white/16 border border-white/18 p-4 transition-[background-color] duration-200"
          >
            <div className="flex items-center justify-between gap-2 text-[12px] text-[#D7F2EE]">
              <span>Next scheduled check-in</span>
              <Clock className="w-4 h-4 text-[#6EE7B7]" strokeWidth={1.6} />
            </div>
            <div className="font-mono text-[24px] font-semibold text-[#FFFFFF] tabular-nums mt-1.5 leading-none">
              21:30 IST
            </div>
            <p className="text-[12px] text-[#A7F3D0] mt-2">
              On schedule · 30 min grace window
            </p>
          </Link>

          <Link
            href="/destinations"
            className="rounded-[20px] bg-white/10 hover:bg-white/16 border border-white/18 p-4 transition-[background-color] duration-200"
          >
            <div className="flex items-center justify-between gap-2 text-[12px] text-[#D7F2EE]">
              <span>Covered state dossiers</span>
              <Compass className="w-4 h-4 text-[#FCD34D]" strokeWidth={1.6} />
            </div>
            <div className="font-mono text-[24px] font-semibold text-[#FFFFFF] tabular-nums mt-1.5 leading-none">
              36
            </div>
            <p className="text-[12px] text-[#D7F2EE] mt-2">
              28 states and 8 union territories
            </p>
          </Link>

          <Link
            href="/emergency"
            className="rounded-[20px] bg-[#B8332A]/75 hover:bg-[#B8332A]/90 border border-[#FCA5A5]/35 p-4 transition-[background-color] duration-200"
          >
            <div className="flex items-center justify-between gap-2 text-[12px] text-[#FEE2E2]">
              <span>National emergency lines</span>
              <PhoneCall className="w-4 h-4 text-[#FFFFFF]" strokeWidth={1.7} />
            </div>
            <div className="font-mono text-[24px] font-semibold text-[#FFFFFF] tabular-nums mt-1.5 leading-none">
              112 · 1090
            </div>
            <p className="text-[12px] text-[#FECACA] mt-2">
              24/7 police, women desk, and GPS SOS
            </p>
          </Link>
        </div>
      </header>

      {/* First-Time Onboarding Walkthrough */}
      <OnboardingChecklist />

      {/* Spatial Liquid Glass Bento Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Primary Check-In & Immediate Dialing */}
        <div className="lg:col-span-7 space-y-5">
          <div className="liquid-glass rounded-[26px] p-6 sm:p-7">
            <div className="flex items-start justify-between gap-4 mb-4">
              <div>
                <div className="flex items-center gap-2 text-[12.5px] font-medium text-[#0E4D52]">
                  <Clock className="w-3.5 h-3.5 text-[#0F6D72]" strokeWidth={1.6} />
                  <span>Scheduled safety check-in</span>
                </div>
                <h2 className="text-[22px] font-medium text-[#1F1B16] mt-1 tracking-[-0.015em]">
                  Arrival confirmation: Jaipur corridor
                </h2>
              </div>
              <span className="inline-flex items-center gap-1.5 text-[12px] font-medium text-[#14532D] bg-[#E7F7EE]/90 border border-[#15803D]/25 px-3 py-1 rounded-full shrink-0">
                <span className="w-1.5 h-1.5 rounded-full bg-[#15803D]" aria-hidden="true" />
                Active
              </span>
            </div>

            <p className="text-[14px] text-[#4C443B] leading-[1.6] mb-6">
              Trusted emergency contacts receive a confirmation note when you tap below. If a scheduled window plus its 30-minute grace period passes unconfirmed, an escalation notice is prepared.
            </p>

            <div className="flex flex-wrap items-center gap-3">
              <Link
                href="/check-ins"
                className="h-10.5 px-5 rounded-full bg-[#15803D] hover:bg-[#116932] text-[#FFFFFF] font-medium text-[13.5px] inline-flex items-center gap-2 shadow-[inset_0_1px_0_rgba(255,255,255,0.28),0_6px_16px_rgba(21,128,61,0.22)] transition-[background-color,transform] duration-200 active:scale-[0.98]"
              >
                <CheckCircle2 className="w-4 h-4" strokeWidth={1.6} />
                <span>Confirm I&apos;m safe</span>
              </Link>
              <Link
                href="/trips"
                className="h-10.5 px-5 rounded-full liquid-pill text-[#0E4D52] font-medium text-[13.5px] inline-flex items-center gap-2"
              >
                <span>Manage trips &amp; stops</span>
              </Link>
            </div>
          </div>

          {/* Tinted Liquid Glass Emergency Strip */}
          <div className="rounded-[24px] bg-gradient-to-r from-[#FDECEC]/90 to-[#FDF4F4]/80 backdrop-blur-xl border border-[#B8332A]/25 p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.8),0_10px_28px_rgba(184,51,42,0.07)]">
            <div>
              <h3 className="text-[16px] font-medium text-[#7F1D1D]">
                Immediate telecom dialing
              </h3>
              <p className="text-[13px] text-[#99261E] mt-0.5">
                Direct 112 ERSS Police, 1090 Women Power Line &amp; offline survival hub
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <a
                href="tel:112"
                className="h-9.5 px-4 rounded-full bg-[#B8332A] hover:bg-[#9B271F] text-[#FFFFFF] font-mono text-[13px] font-semibold inline-flex items-center gap-1.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.3),0_4px_12px_rgba(184,51,42,0.25)] transition-[background-color] duration-150"
              >
                <PhoneCall className="w-3.5 h-3.5" strokeWidth={1.7} />
                <span>112</span>
              </a>
              <a
                href="tel:1090"
                className="h-9.5 px-4 rounded-full bg-[#2B4C8C] hover:bg-[#1E3A6E] text-[#FFFFFF] font-mono text-[13px] font-semibold inline-flex items-center gap-1.5 transition-[background-color] duration-150"
              >
                <span>1090</span>
              </a>
              <Link
                href="/offline"
                className="h-9.5 px-4 rounded-full liquid-pill text-[#1F1B16] text-[12.5px] font-medium inline-flex items-center gap-1.5"
              >
                <span>Offline hub</span>
              </Link>
            </div>
          </div>
        </div>

        {/* Right: 2-Column Spatial Bento Field Toolkit */}
        <div className="lg:col-span-5 liquid-glass rounded-[26px] p-5 sm:p-6">
          <div className="flex items-center justify-between pb-3.5 mb-4 border-b border-[rgba(31,27,22,0.08)]">
            <div className="flex items-center gap-2.5">
              <span className="w-8 h-8 rounded-[10px] bg-[#FEF3DC] text-[#92400E] flex items-center justify-center shadow-[inset_0_1px_0_rgba(255,255,255,0.75)]">
                <Shield className="w-4 h-4" strokeWidth={1.6} />
              </span>
              <h2 className="text-[15.5px] font-medium text-[#1F1B16]">
                Field safety utilities
              </h2>
            </div>
            <Link
              href="/destinations"
              className="text-[12.5px] text-[#0E4D52] hover:text-[#B8332A] font-medium"
            >
              Atlas &rarr;
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {FIELD_TOOLS.map((tool) => {
              const Icon = tool.icon;
              return (
                <Link
                  key={tool.href}
                  href={tool.href}
                  className="liquid-glass-interactive rounded-[18px] p-3.5 flex flex-col justify-between gap-3 group"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`w-8 h-8 rounded-[10px] border flex items-center justify-center shrink-0 shadow-[inset_0_1px_0_rgba(255,255,255,0.75)] ${tool.iconBg}`}
                    >
                      <Icon className="w-4 h-4" strokeWidth={1.6} />
                    </span>
                    <ArrowRight
                      className="w-3.5 h-3.5 text-[#6E655A] group-hover:text-[#0E4D52] transition-[color,transform] duration-200 group-hover:translate-x-0.5"
                      strokeWidth={1.6}
                    />
                  </div>
                  <div>
                    <div className="text-[13px] font-medium text-[#1F1B16] leading-snug group-hover:text-[#0E4D52]">
                      {tool.label}
                    </div>
                    <div className="font-mono text-[10.5px] text-[#6E655A] mt-1">
                      {tool.meta}
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
