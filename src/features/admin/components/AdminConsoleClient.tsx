"use client";

import { useState, useEffect } from "react";
import { ShieldAlert, History, Activity, RefreshCw, Lock } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import {
  getAdminOverviewStatsAction,
  getModerationQueueAction,
  getAuditLogsAction,
} from "@/features/admin/actions";
import type {
  AdminOverviewStats,
  ModerationQueueItem,
  AuditLogEntry,
  PlatformRole,
} from "@/features/admin/types";
import { AdminStatsCards } from "@/features/admin/components/AdminStatsCards";
import { ModerationQueueTable } from "@/features/admin/components/ModerationQueueTable";
import { AuditLogViewer } from "@/features/admin/components/AuditLogViewer";

export function AdminConsoleClient({
  userRole,
  userEmail,
}: {
  userRole: PlatformRole;
  userEmail?: string;
}) {
  const [activeTab, setActiveTab] = useState<"moderation" | "audit" | "system">("moderation");
  const [stats, setStats] = useState<AdminOverviewStats | null>(null);
  const [queue, setQueue] = useState<ModerationQueueItem[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const loadData = async () => {
    setIsLoading(true);
    const [statsRes, queueRes, auditRes] = await Promise.all([
      getAdminOverviewStatsAction(),
      getModerationQueueAction({ statusFilter: "all" }),
      getAuditLogsAction({ limit: 50 }),
    ]);

    if (statsRes.success) setStats(statsRes.data);
    if (queueRes.success) setQueue(queueRes.data);
    if (auditRes.success) setAuditLogs(auditRes.data);

    setIsLoading(false);
  };

  useEffect(() => {
    loadData();
  }, []);

  return (
    <AppShell userEmail={userEmail}>
      <div className="space-y-6">
        <div className="rounded-[16px] bg-[#5E1D3F] border border-[#47132E] p-6 text-[#FFFFFF] flex flex-col sm:flex-row sm:items-end justify-between gap-4 shadow-[0_6px_20px_rgba(94,29,63,0.16)]">
          <div>
            <div className="inline-flex items-center gap-2 font-mono text-[11.5px] px-2.5 py-1 rounded-full bg-[#FFFFFF]/12 border border-[#FFFFFF]/15 text-[#FCD34D] mb-2">
              <Lock className="w-3.5 h-3.5" strokeWidth={1.6} />
              <span>Role: {userRole}</span>
            </div>
            <h1 className="font-display text-[30px] sm:text-[34px] font-normal leading-[1.12] tracking-[-0.02em] text-[#FFFFFF]">
              Safety moderation &amp; DPDP audit console
            </h1>
            <p className="text-[13.5px] text-[#F8EAF1]/85 mt-1">
              Community report moderation ledger and DPDP Act, 2023 compliance events
            </p>
          </div>

          <button
            type="button"
            onClick={loadData}
            disabled={isLoading}
            className="h-9 px-3.5 rounded-[8px] bg-[#FFFFFF] hover:bg-[#FAF5EC] text-[#5E1D3F] text-[13px] font-semibold flex items-center gap-1.5 transition-[background-color] duration-150 cursor-pointer self-start sm:self-auto"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? "animate-spin" : ""}`} strokeWidth={1.6} />
            <span>Refresh</span>
          </button>
        </div>

        {stats && <AdminStatsCards stats={stats} />}

        {/* Tab Bar */}
        <div className="flex items-center gap-2 border-b border-[rgba(31,27,22,0.08)] pb-3 overflow-x-auto">
          {[
            { id: "moderation", label: "Moderation queue", icon: ShieldAlert, count: queue.length },
            { id: "audit", label: "Audit log", icon: History, count: auditLogs.length },
            { id: "system", label: "System compliance", icon: Activity },
          ].map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id as typeof activeTab)}
                className={`h-8.5 px-3.5 rounded-[8px] text-[13px] font-medium flex items-center gap-2 transition-[background-color,color] duration-150 cursor-pointer shrink-0 ${
                  active
                    ? "bg-[#5E1D3F] text-[#FFFFFF]"
                    : "bg-[#FFFFFF] border border-[rgba(31,27,22,0.1)] text-[#5E554A] hover:text-[#1F1B16] hover:bg-[#FAF7F2]"
                }`}
              >
                <Icon className="w-3.5 h-3.5" strokeWidth={1.6} />
                <span>{tab.label}</span>
                {typeof tab.count === "number" && (
                  <span
                    className={`font-mono text-[11px] px-1.5 py-0.5 rounded-full tabular-nums ${
                      active ? "bg-[#FFFFFF]/20 text-[#FFFFFF]" : "bg-[#F8EAF1] text-[#7C2D56]"
                    }`}
                  >
                    {tab.count}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {isLoading ? (
          <div className="py-14 text-center text-[13px] text-[#6E655A]">
            Synchronizing platform telemetry
          </div>
        ) : (
          <>
            {activeTab === "moderation" && (
              <ModerationQueueTable items={queue} onActionComplete={loadData} />
            )}
            {activeTab === "audit" && <AuditLogViewer logs={auditLogs} />}
            {activeTab === "system" && (
              <div className="rounded-[16px] border border-[rgba(31,27,22,0.09)] border-t-[3px] border-t-[#5E1D3F] bg-[#FFFFFF] p-6 space-y-5 shadow-[0_2px_8px_rgba(31,27,22,0.04)]">
                <div>
                  <h2 className="text-[17px] font-semibold text-[#1F1B16]">
                    DPDP Act, 2023 &amp; security posture
                  </h2>
                  <p className="text-[13px] text-[#5E554A] mt-0.5">
                    Verified architecture controls active on this deployment
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-[13.5px]">
                  <div className="p-4 rounded-[12px] bg-[#E7F7EE] border border-[#15803D]/25 space-y-2">
                    <h3 className="font-semibold text-[#115E31]">DPDP consent &amp; erasure</h3>
                    <p className="text-[#14532D] leading-[1.55]">
                      Traveler consent versions are recorded with timestamps, and cryptographic deletions cascade cleanly under DPDP Act obligations.
                    </p>
                    <p className="font-mono text-[11.5px] font-semibold text-[#15803D] pt-1">Active</p>
                  </div>

                  <div className="p-4 rounded-[12px] bg-[#E6F4F4] border border-[#0F6D72]/25 space-y-2">
                    <h3 className="font-semibold text-[#0E4D52]">Geolocation privacy boundary</h3>
                    <p className="text-[#0E4D52]/90 leading-[1.55]">
                      Spatial proximity lookups resolve stations without publishing unconsented live traveler tracking data.
                    </p>
                    <p className="font-mono text-[11.5px] font-semibold text-[#0F6D72] pt-1">Zero leakage</p>
                  </div>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </AppShell>
  );
}
