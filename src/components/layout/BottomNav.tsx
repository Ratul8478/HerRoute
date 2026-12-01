"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, MapPin, PhoneCall, Compass, User } from "lucide-react";

export function BottomNav() {
  const pathname = usePathname();

  const tabs = [
    { label: "Home", href: "/dashboard", icon: Home, dot: "text-[#E2F3F2]" },
    { label: "Map", href: "/explore", icon: MapPin, dot: "text-[#5EEAD4]" },
    { label: "SOS", href: "/emergency", icon: PhoneCall, urgent: true, dot: "text-[#FFFFFF]" },
    { label: "Travel", href: "/trips", icon: Compass, dot: "text-[#FCD34D]" },
    { label: "Account", href: "/profile", icon: User, dot: "text-[#E2F3F2]" },
  ];

  return (
    <nav
      aria-label="Mobile quick navigation"
      className="lg:hidden fixed bottom-0 left-0 right-0 z-40 px-3 pb-[max(0.5rem,env(safe-area-inset-bottom))] pointer-events-none"
    >
      <div className="pointer-events-auto liquid-glass-dark rounded-[26px] px-2 py-1.5 grid grid-cols-5 items-center gap-1 max-w-lg mx-auto">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = pathname === tab.href || pathname.startsWith(tab.href + "/");

          if (tab.urgent) {
            return (
              <Link
                key={tab.href}
                href={tab.href}
                aria-label="SOS Emergency 112"
                className={`min-h-[50px] -mt-2.5 flex flex-col items-center justify-center py-1.5 px-2 rounded-[18px] transition-[background-color,transform,box-shadow] duration-200 active:scale-[0.96] ${
                  isActive
                    ? "bg-[#B8332A] text-[#FFFFFF] ring-2 ring-white/85 shadow-[0_8px_22px_rgba(184,51,42,0.5)]"
                    : "bg-gradient-to-b from-[#E04338] to-[#B8332A] hover:from-[#C8372D] hover:to-[#9B271F] text-[#FFFFFF] ring-1 ring-white/40 shadow-[inset_0_1px_0_rgba(255,255,255,0.45),0_6px_18px_rgba(184,51,42,0.4)]"
                }`}
              >
                <Icon className="w-4.5 h-4.5 mb-0.5 text-[#FFFFFF]" strokeWidth={2.2} />
                <span className="text-[11.5px] font-bold tracking-[0.03em] leading-tight">
                  {tab.label}
                </span>
              </Link>
            );
          }

          return (
            <Link
              key={tab.href}
              href={tab.href}
              className={`min-h-[44px] flex flex-col items-center justify-center py-1 px-2 rounded-[16px] transition-[color,background-color,box-shadow] duration-200 ${
                isActive
                  ? "bg-white/95 text-[#0E4D52] font-medium shadow-[inset_0_1px_0_#ffffff,0_3px_10px_rgba(0,0,0,0.14)]"
                  : "text-[#D7F2EE] hover:text-[#FFFFFF] hover:bg-white/12"
              }`}
            >
              <Icon
                className={`w-4 h-4 mb-0.5 ${isActive ? "text-[#0F6D72]" : tab.dot}`}
                strokeWidth={1.6}
              />
              <span className="text-[11px] leading-tight">{tab.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
