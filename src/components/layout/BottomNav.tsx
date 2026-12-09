"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, MapPin, PhoneCall, Compass, User } from "lucide-react";
import { useAppLanguage } from "@/lib/i18n/LanguageContext";

const NAV_LABELS = {
  bn: { home: "হোম", map: "ম্যাপ", sos: "SOS", travel: "যাত্রা", account: "অ্যাকাউন্ট" },
  hi: { home: "होम", map: "मैप", sos: "SOS", travel: "सफ़र", account: "अकाउंट" },
  en: { home: "Home", map: "Map", sos: "SOS", travel: "Travel", account: "Account" },
} as const;

export function BottomNav() {
  const pathname = usePathname();
  const { lang } = useAppLanguage();
  const l = NAV_LABELS[lang];

  const tabs = [
    { label: l.home, href: "/dashboard", icon: Home },
    { label: l.map, href: "/explore", icon: MapPin },
    { label: l.sos, href: "/emergency", icon: PhoneCall, urgent: true },
    { label: l.travel, href: "/trips", icon: Compass },
    { label: l.account, href: "/profile", icon: User },
  ];

  return (
    <nav
      aria-label="Mobile quick navigation"
      className="lg:hidden print:hidden fixed bottom-0 left-0 right-0 z-40 px-3 pb-[max(0.6rem,env(safe-area-inset-bottom))] pointer-events-none"
    >
      <div className="pointer-events-auto alpine-glass rounded-[26px] px-2 py-1.5 grid grid-cols-5 items-center gap-1 max-w-lg mx-auto">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = pathname === tab.href || pathname.startsWith(tab.href + "/");

          if (tab.urgent) {
            return (
              <Link
                key={tab.href}
                href={tab.href}
                aria-label="SOS Emergency 112"
                className={`w-16 h-16 -mt-6 mx-auto flex flex-col items-center justify-center rounded-full transition-[background-color,transform,box-shadow] duration-200 active:scale-[0.95] ${
                  isActive
                    ? "bg-gradient-to-b from-[#DC2626] to-[#B91C1C] text-white ring-4 ring-white shadow-[0_10px_28px_rgba(220,38,38,0.5)]"
                    : "bg-gradient-to-b from-[#EF4444] to-[#DC2626] hover:from-[#DC2626] hover:to-[#B91C1C] text-white ring-4 ring-white/95 shadow-[0_8px_24px_rgba(220,38,38,0.42)]"
                }`}
              >
                <Icon className="w-5.5 h-5.5 mb-0.5 text-white" strokeWidth={2.3} />
                <span className="text-[11px] font-extrabold tracking-[0.04em] leading-none">
                  {tab.label}
                </span>
              </Link>
            );
          }

          return (
            <Link
              key={tab.href}
              href={tab.href}
              className={`min-h-[44px] flex flex-col items-center justify-center py-1 px-2 rounded-2xl transition-[color,background-color,box-shadow] duration-150 ${
                isActive
                  ? "bg-white/95 text-[#0284C7] font-semibold shadow-[inset_0_1px_0_#ffffff,0_2px_8px_rgba(14,116,144,0.12)]"
                  : "text-slate-600 hover:text-slate-900 hover:bg-white/50"
              }`}
            >
              <Icon
                className={`w-4 h-4 mb-0.5 ${isActive ? "text-[#0284C7]" : "text-slate-500"}`}
                strokeWidth={1.75}
              />
              <span className="text-[11px] leading-tight">{tab.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
