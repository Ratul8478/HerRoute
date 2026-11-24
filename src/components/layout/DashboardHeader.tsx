"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Shield, PhoneCall, User, LogOut } from "lucide-react";
import { signOutAction } from "@/features/auth/actions";

export function DashboardHeader({ userEmail }: { userEmail?: string }) {
  const pathname = usePathname();

  const handleSignOut = async () => {
    await signOutAction();
    window.location.href = "/";
  };

  const navLinks = [
    { label: "Dashboard", href: "/dashboard" },
    { label: "Live Safety Map", href: "/explore" },
    { label: "Live Guardian", href: "/active-journey" },
    { label: "Medical Pass", href: "/medical-emergency" },
    { label: "Safety Dossier", href: "/trip-dossier" },
    { label: "Weather Safety", href: "/weather-safety" },
    { label: "Report Hazard", href: "/report-incident" },
    { label: "Transit Safety", href: "/transit-safety" },
    { label: "Stay Safety", href: "/stay-safety" },
    { label: "Legal Rights", href: "/legal-rights" },
    { label: "Destinations", href: "/destinations" },
    { label: "My Trips", href: "/trips" },
    { label: "Check-Ins", href: "/check-ins" },
    { label: "Trusted Contacts", href: "/trusted-contacts" },
    { label: "Admin", href: "/admin" },
  ];

  return (
    <header className="border-b border-gray-800 bg-[#111827]/80 backdrop-blur sticky top-0 z-40">
      <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
        {/* Brand */}
        <div className="flex items-center gap-8">
          <Link href="/dashboard" className="flex items-center gap-2">
            <span className="w-8 h-8 rounded-xl bg-gradient-to-br from-rose-600 to-rose-800 flex items-center justify-center shadow-md shadow-rose-950">
              <Shield className="w-4 h-4 text-white" />
            </span>
            <span className="text-lg font-bold tracking-tight text-white">
              Her<span className="text-rose-500">Route</span>
            </span>
          </Link>

          {/* Desktop Navigation Links */}
          <nav className="hidden lg:flex items-center gap-5 text-sm font-medium">
            {navLinks.map((link) => {
              const isActive = pathname === link.href;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`transition py-1 px-2 rounded-lg ${
                    isActive
                      ? "text-rose-400 font-semibold bg-rose-950/30"
                      : "text-gray-300 hover:text-white hover:bg-gray-800/50"
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Right Actions: Instant Emergency Call Shortcut + Profile */}
        <div className="flex items-center gap-3">
          <Link
            href="/emergency"
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-rose-950/70 border border-rose-800/80 text-rose-300 hover:bg-rose-900/80 hover:text-white transition text-xs font-semibold shadow-sm"
          >
            <PhoneCall className="w-3.5 h-3.5 text-rose-400 animate-pulse" />
            <span>Emergency 112</span>
          </Link>

          <Link
            href="/profile"
            className={`p-2 rounded-lg border transition ${
              pathname === "/profile"
                ? "bg-rose-950/40 border-rose-700 text-rose-300"
                : "bg-gray-900 border-gray-800 text-gray-300 hover:text-white hover:bg-gray-800"
            }`}
            title="My Profile & DPDP Settings"
          >
            <User className="w-4 h-4" />
          </Link>

          <button
            onClick={handleSignOut}
            className="p-2 rounded-lg bg-gray-900 border border-gray-800 text-gray-400 hover:text-rose-400 hover:bg-gray-800 transition cursor-pointer"
            title="Sign Out"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </header>
  );
}
