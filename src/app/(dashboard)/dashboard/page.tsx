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
      {/* Peacock Teal Header Card */}
      <header className="rounded-[16px] bg-[#0E4D52] text-[#FDFBF7] p-6 sm:p-7 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-[0_6px_18px_rgba(14,77,82,0.16)]">
        <div>
          <p className="inline-flex items-center gap-2 font-mono text-[12px] text-[#8ECACA] mb-1.5">
            <span className="w-2 h-2 rounded-full bg-[#34D399]" aria-hidden="true" />
            <span>Signed in as {displayName}</span>
          </p>
          <h1 className="font-display text-[30px] sm:text-[36px] font-normal leading-[1.1] tracking-[-0.02em] text-[#FFFFFF]">
            Travel safety overview
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            href="/active-journey"
            className="h-9.5 px-4 rounded-[8px] bg-white/12 hover:bg-white/20 border border-white/20 text-[#FFFFFF] text-[13px] font-medium inline-flex items-center gap-1.5 transition-[background-color] duration-150"
          >
            <Navigation className="w-3.5 h-3.5 text-[#5EEAD4]" strokeWidth={1.6} />
            <span>Live guardian</span>
          </Link>
          <Link
            href="/explore"
            className="h-9.5 px-4 rounded-[8px] bg-[#D97706] hover:bg-[#B45309] text-[#FFFFFF] text-[13px] font-medium inline-flex items-center gap-1.5 transition-[background-color] duration-150"
          >
            <MapPin className="w-3.5 h-3.5" strokeWidth={1.6} />
            <span>Open safety map</span>
          </Link>
        </div>
      </header>

      {/* First-Time Onboarding Walkthrough */}
      <OnboardingChecklist />

      {/* 3 Vivid Jewel Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Link
          href="/check-ins"
          className="bg-[#FFFFFF] hover:border-[#15803D]/45 border border-[rgba(31,27,22,0.1)] border-t-[3px] border-t-[#15803D] rounded-[14px] p-5 shadow-[0_2px_6px_rgba(14,77,82,0.05)] transition-[border-color] duration-150"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-[12.5px] font-medium text-[#5E554A]">Next scheduled check-in</span>
            <span className="w-7 h-7 rounded-[7px] bg-[#E7F7EE] text-[#15803D] flex items-center justify-center">
              <Clock className="w-4 h-4" strokeWidth={1.6} />
            </span>
          </div>
          <div className="font-mono text-[26px] font-semibold text-[#14532D] tabular-nums mt-2 leading-none">
            21:30 IST
          </div>
          <p className="text-[12.5px] text-[#15803D] font-medium mt-2.5">
            On schedule · 30 min grace window
          </p>
        </Link>

        <Link
          href="/destinations"
          className="bg-[#FFFFFF] hover:border-[#0F6D72]/45 border border-[rgba(31,27,22,0.1)] border-t-[3px] border-t-[#0F6D72] rounded-[14px] p-5 shadow-[0_2px_6px_rgba(14,77,82,0.05)] transition-[border-color] duration-150"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-[12.5px] font-medium text-[#5E554A]">Covered state dossiers</span>
            <span className="w-7 h-7 rounded-[7px] bg-[#E6F4F4] text-[#0E4D52] flex items-center justify-center">
              <Compass className="w-4 h-4" strokeWidth={1.6} />
            </span>
          </div>
          <div className="font-mono text-[26px] font-semibold text-[#0E4D52] tabular-nums mt-2 leading-none">
            36
          </div>
          <p className="text-[12.5px] text-[#0F6D72] font-medium mt-2.5">
            28 states and 8 union territories
          </p>
        </Link>

        <Link
          href="/emergency"
          className="bg-[#FFFFFF] hover:border-[#B8332A]/45 border border-[rgba(31,27,22,0.1)] border-t-[3px] border-t-[#B8332A] rounded-[14px] p-5 shadow-[0_2px_6px_rgba(14,77,82,0.05)] transition-[border-color] duration-150"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-[12.5px] font-medium text-[#5E554A]">National emergency lines</span>
            <span className="w-7 h-7 rounded-[7px] bg-[#FDECEC] text-[#B8332A] flex items-center justify-center">
              <PhoneCall className="w-4 h-4" strokeWidth={1.6} />
            </span>
          </div>
          <div className="font-mono text-[26px] font-semibold text-[#B8332A] tabular-nums mt-2 leading-none">
            112 · 1090
          </div>
          <p className="text-[12.5px] text-[#99261E] font-medium mt-2.5">
            24/7 police, women desk, and GPS SOS
          </p>
        </Link>
      </div>

      {/* Main Workspace Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Primary Check-In & Dialing */}
        <div className="lg:col-span-7 space-y-5">
          <div className="bg-[#FFFFFF] border border-[rgba(31,27,22,0.1)] border-t-[3px] border-t-[#0E4D52] rounded-[16px] p-6 shadow-[0_2px_6px_rgba(14,77,82,0.05)]">
            <div className="flex items-start justify-between gap-4 mb-4">
              <div>
                <div className="flex items-center gap-2 text-[12.5px] font-medium text-[#0E4D52]">
                  <Clock className="w-3.5 h-3.5 text-[#0F6D72]" strokeWidth={1.6} />
                  <span>Scheduled safety check-in</span>
                </div>
                <h2 className="text-[20px] font-medium text-[#1F1B16] mt-1">
                  Arrival confirmation: Jaipur corridor
                </h2>
              </div>
              <span className="inline-flex items-center gap-1.5 text-[12px] font-medium text-[#14532D] bg-[#E7F7EE] border border-[#15803D]/25 px-2.5 py-1 rounded-[6px] shrink-0">
                <span className="w-1.5 h-1.5 rounded-full bg-[#15803D]" aria-hidden="true" />
                Active
              </span>
            </div>

            <p className="text-[14px] text-[#5E554A] leading-[1.6] mb-6">
              Trusted emergency contacts receive a confirmation note when you tap below. If a scheduled window plus its 30-minute grace period passes unconfirmed, an escalation notice is prepared.
            </p>

            <div className="flex flex-wrap items-center gap-3">
              <Link
                href="/check-ins"
                className="h-10 px-4 rounded-[8px] bg-[#15803D] hover:bg-[#116932] text-[#FFFFFF] font-medium text-[13.5px] inline-flex items-center gap-2 transition-[background-color] duration-150"
              >
                <CheckCircle2 className="w-4 h-4" strokeWidth={1.6} />
                <span>Confirm I&apos;m safe</span>
              </Link>
              <Link
                href="/trips"
                className="h-10 px-4 rounded-[8px] bg-[#E6F4F4] hover:bg-[#D5ECEC] border border-[#0F6D72]/25 text-[#0E4D52] font-medium text-[13.5px] inline-flex items-center gap-2 transition-[background-color] duration-150"
              >
                <span>Manage trips &amp; stops</span>
              </Link>
            </div>
          </div>

          {/* Tinted Direct Emergency Dial Strip */}
          <div className="bg-[#FDECEC] border border-[#B8332A]/25 border-l-4 border-l-[#B8332A] rounded-[14px] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h3 className="text-[15.5px] font-medium text-[#7F1D1D]">
                Immediate telecom dialing
              </h3>
              <p className="text-[13px] text-[#99261E] mt-0.5">
                Direct 112 ERSS Police and 1090 Women Power Line shortcuts
              </p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <a
                href="tel:112"
                className="h-9 px-4 rounded-[8px] bg-[#B8332A] hover:bg-[#9B271F] text-[#FFFFFF] font-mono text-[13px] font-medium inline-flex items-center gap-1.5 transition-[background-color] duration-150"
              >
                <PhoneCall className="w-3.5 h-3.5" strokeWidth={1.6} />
                <span>112</span>
              </a>
              <a
                href="tel:1090"
                className="h-9 px-4 rounded-[8px] bg-[#2B4C8C] hover:bg-[#1E3A6E] text-[#FFFFFF] font-mono text-[13px] font-medium inline-flex items-center gap-1.5 transition-[background-color] duration-150"
              >
                <span>1090</span>
              </a>
            </div>
          </div>
        </div>

        {/* Right: Color-Keyed Field Safety Utilities */}
        <div className="lg:col-span-5 bg-[#FFFFFF] border border-[rgba(31,27,22,0.1)] border-t-[3px] border-t-[#D97706] rounded-[16px] p-5 shadow-[0_2px_6px_rgba(14,77,82,0.05)]">
          <div className="flex items-center justify-between pb-3 border-b border-[rgba(31,27,22,0.08)]">
            <div className="flex items-center gap-2">
              <span className="w-7 h-7 rounded-[7px] bg-[#FEF3DC] text-[#92400E] flex items-center justify-center">
                <Shield className="w-4 h-4" strokeWidth={1.6} />
              </span>
              <h2 className="text-[15px] font-medium text-[#1F1B16]">
                Field safety utilities
              </h2>
            </div>
            <Link
              href="/destinations"
              className="text-[12.5px] text-[#0E4D52] hover:text-[#B8332A] font-medium"
            >
              Atlas
            </Link>
          </div>

          <div className="divide-y divide-[rgba(31,27,22,0.08)] mt-1">
            {FIELD_TOOLS.map((tool) => {
              const Icon = tool.icon;
              return (
                <Link
                  key={tool.href}
                  href={tool.href}
                  className="py-2.5 flex items-center justify-between gap-3 hover:bg-[#F5EFE6]/70 -mx-2 px-2 rounded-[8px] transition-[background-color] duration-150 group"
                >
                  <span className="flex items-center gap-3 min-w-0">
                    <span
                      className={`w-7 h-7 rounded-[7px] border flex items-center justify-center shrink-0 ${tool.iconBg}`}
                    >
                      <Icon className="w-3.5 h-3.5" strokeWidth={1.6} />
                    </span>
                    <span className="text-[13.5px] font-medium text-[#1F1B16] truncate group-hover:text-[#0E4D52]">
                      {tool.label}
                    </span>
                  </span>
                  <span className="flex items-center gap-2 shrink-0">
                    <span className="font-mono text-[11px] text-[#6E655A] hidden sm:inline">
                      {tool.meta}
                    </span>
                    <ArrowRight
                      className="w-3.5 h-3.5 text-[#6E655A] group-hover:text-[#0E4D52]"
                      strokeWidth={1.5}
                    />
                  </span>
                </Link>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
