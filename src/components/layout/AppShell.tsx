"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutGrid,
  Compass,
  MapPin,
  Route,
  Clock,
  Navigation,
  Users,
  HeartPulse,
  Train,
  Building2,
  FileText,
  AlertTriangle,
  Shield,
  PhoneCall,
  User,
  LogOut,
  Menu,
  X,
} from "lucide-react";
import { BrandMark } from "./BrandMark";
import { BottomNav } from "./BottomNav";
import { OfflineStatusBanner } from "@/components/pwa/OfflineStatusBanner";
import { signOutAction } from "@/features/auth/actions";
import { useAppLanguage } from "@/lib/i18n/LanguageContext";

interface NavItem {
  label: string;
  href: string;
  icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
  meta?: string;
  accentDot: string;
  activeIconColor: string;
}

const NAV_SECTIONS: { title: string; items: NavItem[] }[] = [
  {
    title: "Plan & Atlas",
    items: [
      {
        label: "Overview",
        href: "/dashboard",
        icon: LayoutGrid,
        accentDot: "text-[#FCD34D]",
        activeIconColor: "text-[#0F6D72]",
      },
      {
        label: "State Dossiers",
        href: "/destinations",
        icon: Compass,
        meta: "36",
        accentDot: "text-[#5EEAD4]",
        activeIconColor: "text-[#0F6D72]",
      },
      {
        label: "Live Safety Map",
        href: "/explore",
        icon: MapPin,
        accentDot: "text-[#6EE7B7]",
        activeIconColor: "text-[#15803D]",
      },
      {
        label: "My Trips",
        href: "/trips",
        icon: Route,
        accentDot: "text-[#93C5FD]",
        activeIconColor: "text-[#2B4C8C]",
      },
    ],
  },
  {
    title: "Active Protection",
    items: [
      {
        label: "Check-Ins",
        href: "/check-ins",
        icon: Clock,
        accentDot: "text-[#6EE7B7]",
        activeIconColor: "text-[#15803D]",
      },
      {
        label: "Live Guardian",
        href: "/active-journey",
        icon: Navigation,
        accentDot: "text-[#5EEAD4]",
        activeIconColor: "text-[#0F6D72]",
      },
      {
        label: "Trusted Contacts",
        href: "/trusted-contacts",
        icon: Users,
        accentDot: "text-[#FDE68A]",
        activeIconColor: "text-[#D97706]",
      },
      {
        label: "Medical Pass",
        href: "/medical-emergency",
        icon: HeartPulse,
        accentDot: "text-[#FCA5A5]",
        activeIconColor: "text-[#B8332A]",
      },
    ],
  },
  {
    title: "Field Guides",
    items: [
      {
        label: "Transit Safety",
        href: "/transit-safety",
        icon: Train,
        accentDot: "text-[#93C5FD]",
        activeIconColor: "text-[#2B4C8C]",
      },
      {
        label: "Stay Safety",
        href: "/stay-safety",
        icon: Building2,
        accentDot: "text-[#6EE7B7]",
        activeIconColor: "text-[#15803D]",
      },
      {
        label: "Pocket Dossier",
        href: "/trip-dossier",
        icon: FileText,
        accentDot: "text-[#FDE68A]",
        activeIconColor: "text-[#7C2D56]",
      },
    ],
  },
  {
    title: "Community",
    items: [
      {
        label: "Report Hazard",
        href: "/report-incident",
        icon: AlertTriangle,
        accentDot: "text-[#FBBF24]",
        activeIconColor: "text-[#D97706]",
      },
      {
        label: "Moderation",
        href: "/admin",
        icon: Shield,
        accentDot: "text-[#C4B5FD]",
        activeIconColor: "text-[#7C2D56]",
      },
    ],
  },
];

interface AppShellProps {
  children: React.ReactNode;
  userEmail?: string;
  fullBleed?: boolean;
}

const SHELL_I18N = {
  bn: {
    sections: { "Plan & Atlas": "পরিকল্পনা ও ম্যাপ", "Safety & Circle": "সুরক্ষা ও পরিবার", "Field Guides": "সুরক্ষা গাইড", Community: "কমিউনিটি" },
    labels: {
      Overview: "ওভারভিউ",
      "State Dossiers": "রাজ্য গাইড",
      "Live Safety Map": "লাইভ সেফটি ম্যাপ",
      "My Trips": "আমার যাত্রা",
      "Check-Ins": "চেক-ইন",
      "Live Guardian": "লাইভ গার্ডিয়ান",
      "Trusted Contacts": "বিশ্বস্ত পরিচিতি",
      "Medical Pass": "মেডিকেল পাস",
      "Transit Safety": "যানবাহন সুরক্ষা",
      "Stay Safety": "থাকার জায়গা",
      "Pocket Dossier": "পকেট কার্ড",
      "Report Hazard": "বিপদ জানান",
      Moderation: "মডারেশন",
      emergencyHub: "জরুরি সাহায্য হাব",
    },
  },
  hi: {
    sections: { "Plan & Atlas": "योजना व मैप", "Safety & Circle": "सुरक्षा व परिवार", "Field Guides": "सुरक्षा गाइड", Community: "समुदाय" },
    labels: {
      Overview: "ओवरव्यू",
      "State Dossiers": "राज्य गाइड",
      "Live Safety Map": "लाइव सेफ्टी मैप",
      "My Trips": "मेरी यात्रा",
      "Check-Ins": "चेक-इन",
      "Live Guardian": "लाइव गार्जियन",
      "Trusted Contacts": "भरोसेमंद संपर्क",
      "Medical Pass": "मेडिकल पास",
      "Transit Safety": "यात्रा सुरक्षा",
      "Stay Safety": "ठहरने की सुरक्षा",
      "Pocket Dossier": "पॉकेट कार्ड",
      "Report Hazard": "खतरा रिपोर्ट करें",
      Moderation: "मॉडरेशन",
      emergencyHub: "आपातकालीन हब",
    },
  },
  en: null,
} as const;

export function AppShell({ children, userEmail, fullBleed = false }: AppShellProps) {
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { lang } = useAppLanguage();
  const i18n = SHELL_I18N[lang];

  const handleSignOut = async () => {
    await signOutAction();
    window.location.href = "/";
  };

  const renderNavContent = (onNavigate?: () => void) => (
    <div className="flex flex-col h-full text-slate-900">
      {/* Brand header */}
      <div className="px-4 h-15 flex items-center justify-between border-b border-white/60 shrink-0">
        <BrandMark href={userEmail ? "/dashboard" : "/"} size="sm" variant="light" />
        <Link
          href="/emergency"
          onClick={onNavigate}
          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-gradient-to-b from-[#EF4444] to-[#DC2626] hover:from-[#DC2626] hover:to-[#B91C1C] text-white text-[12px] font-semibold font-mono tabular-nums shadow-[inset_0_1px_0_rgba(255,255,255,0.4)] transition-[background-color] duration-150"
          title="Emergency Hub 112"
        >
          112
        </Link>
      </div>

      {/* Grouped Navigation */}
      <nav aria-label="Primary navigation" className="flex-1 overflow-y-auto px-3 py-4 space-y-5">
        {NAV_SECTIONS.map((section) => (
          <div key={section.title}>
            <div className="px-2.5 pb-1.5 text-[11.5px] font-semibold text-slate-500">
              {i18n ? (i18n.sections[section.title as keyof typeof i18n.sections] ?? section.title) : section.title}
            </div>
            <ul className="space-y-0.5">
              {section.items.map((item) => {
                const Icon = item.icon;
                const isActive =
                  pathname === item.href ||
                  (item.href !== "/dashboard" && pathname.startsWith(item.href + "/"));
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      onClick={onNavigate}
                      className={`h-10 px-2.5 rounded-xl flex items-center justify-between text-[13.5px] transition-[background-color,color,box-shadow] duration-150 ${
                        isActive
                          ? "bg-white/95 text-[#0284C7] font-semibold shadow-[inset_0_1px_0_#ffffff,0_3px_10px_rgba(14,116,144,0.1)]"
                          : "text-slate-700 hover:text-slate-900 hover:bg-white/55"
                      }`}
                    >
                      <span className="flex items-center gap-2.5 min-w-0">
                        <span className="w-4 flex items-center justify-center shrink-0">
                          <Icon
                            className={`w-4 h-4 ${isActive ? "text-[#0284C7]" : "text-slate-500"}`}
                            strokeWidth={1.7}
                          />
                        </span>
                        <span className="truncate">{item.label}</span>
                      </span>
                      {item.meta && (
                        <span
                          className={`font-mono text-[11px] tabular-nums px-1.5 py-0.5 rounded-full ${
                            isActive
                              ? "bg-sky-50 text-[#0284C7] border border-sky-200/70"
                              : "bg-white/70 text-slate-600"
                          }`}
                        >
                          {item.meta}
                        </span>
                      )}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      {/* Bottom Emergency & Account Footer */}
      <div className="p-3 border-t border-white/60 space-y-2 shrink-0 bg-white/30">
        <Link
          href="/emergency"
          onClick={onNavigate}
          className={`w-full h-11 px-3 rounded-xl flex items-center justify-between text-[13px] font-semibold shadow-[inset_0_1px_0_rgba(255,255,255,0.4),0_4px_12px_rgba(220,38,38,0.22)] transition-[background-color,color] duration-150 ${
            pathname === "/emergency"
              ? "bg-[#B91C1C] text-white"
              : "bg-gradient-to-b from-[#EF4444] to-[#DC2626] hover:from-[#DC2626] hover:to-[#B91C1C] text-white"
          }`}
        >
          <span className="flex items-center gap-2">
            <PhoneCall className="w-4 h-4" strokeWidth={1.7} />
            <span>Emergency Hub</span>
          </span>
          <span className="font-mono text-[12px] tabular-nums">112</span>
        </Link>

        {userEmail ? (
          <div className="flex items-center gap-1.5">
            <Link
              href="/profile"
              onClick={onNavigate}
              className={`flex-1 min-w-0 h-10 px-2.5 rounded-xl border flex items-center gap-2 text-[12.5px] transition-[background-color,color] duration-150 ${
                pathname === "/profile"
                  ? "bg-white border-white text-[#0284C7] font-semibold shadow-sm"
                  : "bg-white/60 border-white/80 text-slate-700 hover:text-slate-900 hover:bg-white/90"
              }`}
              title={userEmail}
            >
              <User className="w-3.5 h-3.5 shrink-0" strokeWidth={1.6} />
              <span className="truncate">{userEmail}</span>
            </Link>
            <button
              type="button"
              onClick={handleSignOut}
              className="h-10 w-10 rounded-xl border border-white/80 bg-white/60 hover:bg-red-50 hover:border-red-200 text-slate-600 hover:text-[#DC2626] flex items-center justify-center transition-[background-color,color,border-color] duration-150 cursor-pointer shrink-0"
              title="Sign Out"
              aria-label="Sign Out"
            >
              <LogOut className="w-3.5 h-3.5" strokeWidth={1.6} />
            </button>
          </div>
        ) : (
          <div className="flex items-center gap-1.5">
            <Link
              href="/login"
              onClick={onNavigate}
              className="flex-1 h-10 rounded-xl border border-white/80 bg-white/65 hover:bg-white text-slate-800 text-[12.5px] font-medium flex items-center justify-center transition-[background-color] duration-150"
            >
              Sign in
            </Link>
            <Link
              href="/register"
              onClick={onNavigate}
              className="flex-1 h-10 rounded-xl bg-[#0284C7] hover:bg-[#0369A1] text-white text-[12.5px] font-medium flex items-center justify-center transition-[background-color] duration-150"
            >
              Register
            </Link>
          </div>
        )}
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex text-[#0F172A] print:block print:min-h-0">
      {/* Desktop Floating Alpine Mist Glass Sidebar */}
      <aside className="hidden lg:block print:hidden w-[256px] shrink-0 p-3 sticky top-0 h-screen">
        <div className="h-full rounded-[26px] alpine-glass overflow-hidden">
          {renderNavContent()}
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Mobile/Tablet Floating Alpine Mist Top Bar */}
        <header className="lg:hidden print:hidden sticky top-2 z-40 mx-3 mt-[max(0.5rem,env(safe-area-inset-top))] h-14 px-4 rounded-[20px] alpine-glass flex items-center justify-between text-slate-900">
          <BrandMark href={userEmail ? "/dashboard" : "/"} size="sm" variant="light" />
          <div className="flex items-center gap-2">
            <Link
              href="/emergency"
              className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-full bg-gradient-to-b from-[#EF4444] to-[#DC2626] hover:from-[#DC2626] hover:to-[#B91C1C] text-white text-[12.5px] font-semibold font-mono tabular-nums shadow-[inset_0_1px_0_rgba(255,255,255,0.4)]"
            >
              <PhoneCall className="w-3.5 h-3.5" strokeWidth={1.6} />
              <span>112</span>
            </Link>
            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              className="h-10 w-10 rounded-full border border-white/80 bg-white/65 text-slate-700 flex items-center justify-center cursor-pointer"
              aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
            >
              {mobileMenuOpen ? (
                <X className="w-4 h-4" strokeWidth={1.6} />
              ) : (
                <Menu className="w-4 h-4" strokeWidth={1.6} />
              )}
            </button>
          </div>
        </header>

        {/* Mobile Slide-Down Drawer */}
        {mobileMenuOpen && (
          <div className="lg:hidden print:hidden fixed inset-0 top-[calc(env(safe-area-inset-top,0rem)+4.25rem)] z-50 mx-3 mb-24 rounded-[24px] alpine-glass overflow-y-auto">
            {renderNavContent(() => setMobileMenuOpen(false))}
          </div>
        )}

        <main
          className={
            fullBleed
              ? "flex-1 pb-20 lg:pb-6 px-4 sm:px-6 pt-4 print:p-0 print:max-w-none"
              : "flex-1 pb-24 lg:pb-12 max-w-[1200px] w-full mx-auto px-4 sm:px-8 pt-6 sm:pt-8 print:p-0 print:max-w-none"
          }
        >
          <div className="print:hidden">
            <OfflineStatusBanner userEmail={userEmail} />
          </div>
          {children}
        </main>
      </div>

      <BottomNav />
    </div>
  );
}
