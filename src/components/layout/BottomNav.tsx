"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { MapPin, Compass, Clock, PhoneCall, User } from "lucide-react";

export function BottomNav() {
  const pathname = usePathname();

  const tabs = [
    { label: "Map", href: "/explore", icon: MapPin, dot: "text-[#5EEAD4]" },
    { label: "States", href: "/destinations", icon: Compass, dot: "text-[#FCD34D]" },
    { label: "Check-In", href: "/check-ins", icon: Clock, dot: "text-[#6EE7B7]" },
    { label: "SOS 112", href: "/emergency", icon: PhoneCall, urgent: true, dot: "text-[#FFFFFF]" },
    { label: "Account", href: "/profile", icon: User, dot: "text-[#E2F3F2]" },
  ];

  return (
    <nav
      aria-label="Mobile quick navigation"
      className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-[#0E4D52] border-t border-white/15 px-2 pt-1.5 pb-[max(0.375rem,env(safe-area-inset-bottom))]"
    >
      <div className="flex items-center justify-around max-w-md mx-auto">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = pathname === tab.href || pathname.startsWith(tab.href + "/");

          return (
            <Link
              key={tab.href}
              href={tab.href}
              className={`min-h-[44px] min-w-[54px] flex flex-col items-center justify-center py-1 px-2.5 rounded-[8px] transition-[color,background-color] duration-150 ${
                isActive
                  ? tab.urgent
                    ? "bg-[#D9382E] text-[#FFFFFF] font-medium"
                    : "bg-[#FFFFFF] text-[#0E4D52] font-medium"
                  : tab.urgent
                  ? "bg-[#D9382E]/90 text-[#FFFFFF]"
                  : "text-[#D7F2EE] hover:text-[#FFFFFF]"
              }`}
            >
              <Icon
                className={`w-4 h-4 mb-0.5 ${isActive && !tab.urgent ? "text-[#0F6D72]" : tab.dot}`}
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
