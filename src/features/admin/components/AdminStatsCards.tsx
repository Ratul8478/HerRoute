"use client";

import { Shield, AlertTriangle, FileCheck, CheckCircle2, Navigation, History } from "lucide-react";
import type { AdminOverviewStats } from "../types";

interface AdminStatsCardsProps {
  stats: AdminOverviewStats;
}

export function AdminStatsCards({ stats }: AdminStatsCardsProps) {
  const cards = [
    {
      title: "Pending Moderation",
      value: stats.pendingModerationCount,
      subtitle: "Reports awaiting review",
      icon: AlertTriangle,
      color: stats.pendingModerationCount > 0 ? "text-amber-400" : "text-gray-400",
      bg: "bg-amber-950/30 border-amber-800/40",
    },
    {
      title: "Quarantined Reports",
      value: stats.quarantinedReportsCount,
      subtitle: "Auto-hidden from flags",
      icon: Shield,
      color: "text-red-400",
      bg: "bg-red-950/30 border-red-800/40",
    },
    {
      title: "Approved Reports",
      value: stats.approvedReportsCount,
      subtitle: "Active in public map/feed",
      icon: CheckCircle2,
      color: "text-emerald-400",
      bg: "bg-emerald-950/30 border-emerald-800/40",
    },
    {
      title: "Verified Stations",
      value: stats.verifiedResourcesCount,
      subtitle: "Police & 24/7 hospitals",
      icon: FileCheck,
      color: "text-rose-400",
      bg: "bg-rose-950/30 border-rose-800/40",
    },
    {
      title: "Active Journeys",
      value: stats.activeTripsCount,
      subtitle: "Monitored solo trips",
      icon: Navigation,
      color: "text-sky-400",
      bg: "bg-sky-950/30 border-sky-800/40",
    },
    {
      title: "Audit Trail Records",
      value: stats.auditEventsCount,
      subtitle: "Immutable DPDP logs",
      icon: History,
      color: "text-purple-400",
      bg: "bg-purple-950/30 border-purple-800/40",
    },
  ];

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
      {cards.map((c) => {
        const Icon = c.icon;
        return (
          <div
            key={c.title}
            className={`rounded-2xl border p-4 flex flex-col justify-between transition hover:border-gray-700 ${c.bg} bg-opacity-40 backdrop-blur-sm`}
          >
            <div className="flex items-center justify-between gap-2 mb-2">
              <span className="text-[11px] font-semibold text-gray-400 truncate">
                {c.title}
              </span>
              <Icon className={`w-4 h-4 shrink-0 ${c.color}`} />
            </div>

            <div>
              <div className={`text-2xl font-black tracking-tight ${c.color}`}>
                {c.value}
              </div>
              <p className="text-[10px] text-gray-400 mt-0.5 truncate">
                {c.subtitle}
              </p>
            </div>
          </div>
        );
      })}
    </div>
  );
}
