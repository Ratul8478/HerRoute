"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { MapPin, Shield, Clock, PhoneCall, User } from "lucide-react";

export function BottomNav() {
  const pathname = usePathname();

  const tabs = [
    { label: "Live Map", href: "/explore", icon: MapPin },
    { label: "Cities", href: "/destinations", icon: Shield },
    { label: "Check-In", href: "/check-ins", icon: Clock, highlight: true },
    { label: "Emergency", href: "/emergency", icon: PhoneCall, urgent: true },
    { label: "Profile", href: "/profile", icon: User },
  ];

  return (
    <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-50 bg-[#0c101b]/95 backdrop-blur border-t border-gray-800/80 px-2 py-1.5 shadow-2xl">
      <div className="flex items-center justify-around max-w-md mx-auto">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = pathname.startsWith(tab.href);

          if (tab.highlight) {
            return (
              <Link
                key={tab.href}
                href={tab.href}
                className="flex flex-col items-center justify-center -mt-5 relative group"
              >
                <div
                  className={`w-12 h-12 rounded-full flex items-center justify-center shadow-lg transition ${
                    isActive
                      ? "bg-rose-600 text-white shadow-rose-900/60 ring-2 ring-rose-400"
                      : "bg-gradient-to-tr from-rose-700 to-rose-900 text-white shadow-rose-950/80"
                  }`}
                >
                  <Icon className="w-5 h-5" />
                </div>
                <span className="text-[10px] font-semibold text-rose-300 mt-1">
                  {tab.label}
                </span>
              </Link>
            );
          }

          return (
            <Link
              key={tab.href}
              href={tab.href}
              className={`flex flex-col items-center justify-center py-1 px-2.5 rounded-lg transition ${
                isActive
                  ? tab.urgent
                    ? "text-rose-400 font-bold"
                    : "text-rose-400 font-bold"
                  : tab.urgent
                  ? "text-rose-300/80 hover:text-rose-300"
                  : "text-gray-400 hover:text-gray-200"
              }`}
            >
              <Icon className="w-4 h-4 mb-1" />
              <span className="text-[10px]">{tab.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
