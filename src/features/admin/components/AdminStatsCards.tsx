"use client";

import type { AdminOverviewStats } from "../types";

interface AdminStatsCardsProps {
  stats: AdminOverviewStats;
}

export function AdminStatsCards({ stats }: AdminStatsCardsProps) {
  const cards = [
    {
      title: "Pending review",
      value: stats.pendingModerationCount,
      subtitle: "Awaiting action",
      topBorder: "border-t-[#D97706]",
      accent: stats.pendingModerationCount > 0 ? "text-[#B45309]" : "text-[#1F1B16]",
    },
    {
      title: "Quarantined",
      value: stats.quarantinedReportsCount,
      subtitle: "Hidden from feed",
      topBorder: "border-t-[#B8332A]",
      accent: stats.quarantinedReportsCount > 0 ? "text-[#B8332A]" : "text-[#1F1B16]",
    },
    {
      title: "Approved",
      value: stats.approvedReportsCount,
      subtitle: "Active on map",
      topBorder: "border-t-[#15803D]",
      accent: "text-[#15803D]",
    },
    {
      title: "Stations",
      value: stats.verifiedResourcesCount,
      subtitle: "Police & medical",
      topBorder: "border-t-[#0E4D52]",
      accent: "text-[#0E4D52]",
    },
    {
      title: "Active journeys",
      value: stats.activeTripsCount,
      subtitle: "Monitored trips",
      topBorder: "border-t-[#2B4C8C]",
      accent: "text-[#2B4C8C]",
    },
    {
      title: "Audit events",
      value: stats.auditEventsCount,
      subtitle: "DPDP log count",
      topBorder: "border-t-[#7C2D56]",
      accent: "text-[#7C2D56]",
    },
  ];

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
      {cards.map((c) => (
        <div
          key={c.title}
          className={`rounded-[12px] border border-[rgba(31,27,22,0.09)] border-t-[3px] ${c.topBorder} bg-[#FFFFFF] p-4 shadow-[0_2px_6px_rgba(31,27,22,0.04)] flex flex-col justify-between`}
        >
          <span className="text-[12px] font-medium text-[#5E554A] truncate">{c.title}</span>
          <div className="mt-2">
            <div className={`font-mono text-[24px] font-semibold tabular-nums leading-none ${c.accent}`}>
              {c.value}
            </div>
            <p className="text-[11.5px] text-[#6E655A] mt-1.5 truncate">{c.subtitle}</p>
          </div>
        </div>
      ))}
    </div>
  );
}
