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
  CloudRain,
  Scale,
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
        label: "Weather Sentinel",
        href: "/weather-safety",
        icon: CloudRain,
        accentDot: "text-[#FCD34D]",
        activeIconColor: "text-[#D97706]",
      },
      {
        label: "Legal Rights & FIR",
        href: "/legal-rights",
        icon: Scale,
        accentDot: "text-[#F9A8D4]",
        activeIconColor: "text-[#7C2D56]",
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

export function AppShell({ children, userEmail, fullBleed = false }: AppShellProps) {
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleSignOut = async () => {
    await signOutAction();
    window.location.href = "/";
  };

  const renderNavContent = (onNavigate?: () => void) => (
    <div className="flex flex-col h-full">
      {/* Brand header */}
      <div className="px-4 h-14 flex items-center justify-between border-b border-white/12 bg-[#09363A]/60 shrink-0">
        <BrandMark href={userEmail ? "/dashboard" : "/"} size="sm" variant="onDark" />
        <Link
          href="/emergency"
          onClick={onNavigate}
          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-[6px] bg-[#D9382E] hover:bg-[#B8332A] text-[#FFFFFF] text-[12px] font-medium font-mono tabular-nums transition-[background-color] duration-150"
          title="Emergency Hub 112"
        >
          112
        </Link>
      </div>

      {/* Grouped Navigation */}
      <nav aria-label="Primary navigation" className="flex-1 overflow-y-auto px-3 py-4 space-y-5">
        {NAV_SECTIONS.map((section) => (
          <div key={section.title}>
            <div className="px-2.5 pb-1.5 text-[11.5px] font-medium text-[#8ECACA]">
              {section.title}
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
                      className={`h-8.5 px-2.5 rounded-[8px] flex items-center justify-between text-[13.5px] transition-[background-color,color] duration-150 ${
                        isActive
                          ? "bg-[#FFFFFF] text-[#0E4D52] font-medium shadow-[0_2px_6px_rgba(0,0,0,0.16)]"
                          : "text-[#E2F3F2] hover:text-[#FFFFFF] hover:bg-white/10"
                      }`}
                    >
                      <span className="flex items-center gap-2.5 min-w-0">
                        <span className="w-4 flex items-center justify-center shrink-0">
                          <Icon
                            className={`w-4 h-4 ${isActive ? item.activeIconColor : item.accentDot}`}
                            strokeWidth={1.6}
                          />
                        </span>
                        <span className="truncate">{item.label}</span>
                      </span>
                      {item.meta && (
                        <span
                          className={`font-mono text-[11px] tabular-nums px-1.5 py-0.5 rounded-[5px] ${
                            isActive
                              ? "bg-[#E6F4F4] text-[#0E4D52]"
                              : "bg-white/10 text-[#D7F2EE]"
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
      <div className="p-3 border-t border-white/12 space-y-2 shrink-0 bg-[#09363A]">
        <Link
          href="/emergency"
          onClick={onNavigate}
          className={`w-full h-9 px-3 rounded-[8px] flex items-center justify-between text-[13px] font-medium transition-[background-color,color] duration-150 ${
            pathname === "/emergency"
              ? "bg-[#FFFFFF] text-[#B8332A]"
              : "bg-[#D9382E] hover:bg-[#B8332A] text-[#FFFFFF]"
          }`}
        >
          <span className="flex items-center gap-2">
            <PhoneCall className="w-4 h-4" strokeWidth={1.6} />
            <span>Emergency Hub</span>
          </span>
          <span className="font-mono text-[12px] tabular-nums">112</span>
        </Link>

        {userEmail ? (
          <div className="flex items-center gap-1.5">
            <Link
              href="/profile"
              onClick={onNavigate}
              className={`flex-1 min-w-0 h-8.5 px-2.5 rounded-[8px] border flex items-center gap-2 text-[12.5px] transition-[background-color,color] duration-150 ${
                pathname === "/profile"
                  ? "bg-[#FFFFFF] border-transparent text-[#0E4D52] font-medium"
                  : "bg-white/10 border-white/15 text-[#E2F3F2] hover:text-[#FFFFFF] hover:bg-white/15"
              }`}
              title={userEmail}
            >
              <User className="w-3.5 h-3.5 shrink-0" strokeWidth={1.5} />
              <span className="truncate">{userEmail}</span>
            </Link>
            <button
              type="button"
              onClick={handleSignOut}
              className="h-8.5 w-8.5 rounded-[8px] border border-white/15 bg-white/10 hover:bg-[#D9382E] text-[#E2F3F2] hover:text-[#FFFFFF] flex items-center justify-center transition-[background-color,color] duration-150 cursor-pointer shrink-0"
              title="Sign Out"
              aria-label="Sign Out"
            >
              <LogOut className="w-3.5 h-3.5" strokeWidth={1.5} />
            </button>
          </div>
        ) : (
          <div className="flex items-center gap-1.5">
            <Link
              href="/login"
              onClick={onNavigate}
              className="flex-1 h-8.5 rounded-[8px] border border-white/20 bg-white/10 hover:bg-white/18 text-[#FFFFFF] text-[12.5px] font-medium flex items-center justify-center transition-[background-color] duration-150"
            >
              Sign in
            </Link>
            <Link
              href="/register"
              onClick={onNavigate}
              className="flex-1 h-8.5 rounded-[8px] bg-[#D97706] hover:bg-[#B45309] text-[#FFFFFF] text-[12.5px] font-medium flex items-center justify-center transition-[background-color] duration-150"
            >
              Register
            </Link>
          </div>
        )}
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex text-[#1F1B16]">
      {/* Desktop Floating Liquid Glass Sidebar */}
      <aside className="hidden lg:block w-[256px] shrink-0 p-3 sticky top-0 h-screen">
        <div className="h-full rounded-[26px] liquid-glass-dark overflow-hidden">
          {renderNavContent()}
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Mobile/Tablet Floating Liquid Glass Top Bar */}
        <header className="lg:hidden sticky top-2 z-40 mx-3 mt-2 h-14 px-4 rounded-[20px] liquid-glass-dark flex items-center justify-between text-[#FDFBF7]">
          <BrandMark href={userEmail ? "/dashboard" : "/"} size="sm" variant="onDark" />
          <div className="flex items-center gap-2">
            <Link
              href="/emergency"
              className="inline-flex items-center gap-1.5 h-8 px-3 rounded-[8px] bg-[#D9382E] hover:bg-[#B8332A] text-[#FFFFFF] text-[12px] font-medium font-mono tabular-nums"
            >
              <PhoneCall className="w-3.5 h-3.5" strokeWidth={1.5} />
              <span>112</span>
            </Link>
            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              className="h-8 w-8 rounded-[8px] border border-white/15 bg-white/10 text-[#FDFBF7] flex items-center justify-center cursor-pointer"
              aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
            >
              {mobileMenuOpen ? (
                <X className="w-4 h-4" strokeWidth={1.5} />
              ) : (
                <Menu className="w-4 h-4" strokeWidth={1.5} />
              )}
            </button>
          </div>
        </header>

        {/* Mobile Slide-Down Drawer */}
        {mobileMenuOpen && (
          <div className="lg:hidden fixed inset-0 top-14 z-50 bg-[#0E4D52] overflow-y-auto pb-24">
            {renderNavContent(() => setMobileMenuOpen(false))}
          </div>
        )}

        <main
          className={
            fullBleed
              ? "flex-1 pb-20 lg:pb-6 px-4 sm:px-6 pt-4"
              : "flex-1 pb-24 lg:pb-12 max-w-[1200px] w-full mx-auto px-4 sm:px-8 pt-6 sm:pt-8"
          }
        >
          <OfflineStatusBanner userEmail={userEmail} />
          {children}
        </main>
      </div>

      <BottomNav />
    </div>
  );
}
