"use client";

import { useState, useEffect } from "react";
import { ShieldAlert, History, Activity, RefreshCw, Lock } from "lucide-react";
import { DashboardHeader } from "@/components/layout/DashboardHeader";
import { BottomNav } from "@/components/layout/BottomNav";
import {
  getAdminOverviewStatsAction,
  getModerationQueueAction,
  getAuditLogsAction,
  checkUserRoleAction,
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

export default function AdminConsolePage() {
  const [activeTab, setActiveTab] = useState<"moderation" | "audit" | "system">("moderation");
  const [stats, setStats] = useState<AdminOverviewStats | null>(null);
  const [queue, setQueue] = useState<ModerationQueueItem[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>([]);
  const [userRole, setUserRole] = useState<PlatformRole>("admin");
  const [isLoading, setIsLoading] = useState(true);

  const loadData = async () => {
    setIsLoading(true);
    const [statsRes, queueRes, auditRes, roleRes] = await Promise.all([
      getAdminOverviewStatsAction(),
      getModerationQueueAction({ statusFilter: "all" }),
      getAuditLogsAction({ limit: 50 }),
      checkUserRoleAction(),
    ]);

    if (statsRes.success) setStats(statsRes.data);
    if (queueRes.success) setQueue(queueRes.data);
    if (auditRes.success) setAuditLogs(auditRes.data);
    if (roleRes.success) setUserRole(roleRes.data.role);

    setIsLoading(false);
  };

  useEffect(() => {
    loadData();
  }, []);

  if (!isLoading && userRole !== "admin" && userRole !== "moderator") {
    return (
      <div className="min-h-screen bg-[#0a0e17] text-gray-100 pb-24 lg:pb-12">
        <DashboardHeader />
        <main className="max-w-md mx-auto px-4 py-20 text-center space-y-4">
          <div className="w-16 h-16 rounded-3xl bg-rose-950/80 border border-rose-800 text-rose-400 mx-auto flex items-center justify-center shadow-2xl">
            <Lock className="w-8 h-8" />
          </div>
          <h1 className="text-xl font-bold text-white">Administrator Access Required</h1>
          <p className="text-xs text-gray-400 leading-relaxed">
            Your current account does not have authorization to view the safety moderation ledger or compliance audit records.
          </p>
          <a
            href="/dashboard"
            className="inline-block px-4 py-2 bg-rose-600 hover:bg-rose-500 text-white rounded-xl text-xs font-semibold transition"
          >
            Return to Traveler Dashboard
          </a>
        </main>
        <BottomNav />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0a0e17] text-gray-100 pb-24 lg:pb-12">
      <DashboardHeader />

      <main className="max-w-6xl mx-auto px-4 py-6 space-y-6">
        {/* Admin Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-gray-800 pb-5">
          <div className="flex items-center gap-3">
            <span className="w-10 h-10 rounded-2xl bg-gradient-to-br from-rose-600 to-rose-900 flex items-center justify-center text-white shadow-lg shadow-rose-950">
              <ShieldAlert className="w-5 h-5" />
            </span>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
                  Admin & Safety Moderation Console
                </h1>
                <span className="text-[10px] font-bold uppercase tracking-wider bg-rose-950/80 text-rose-300 border border-rose-800/80 px-2 py-0.5 rounded-full flex items-center gap-1">
                  <Lock className="w-2.5 h-2.5" />
                  {userRole}
                </span>
              </div>
              <p className="text-xs text-gray-400 mt-0.5">
                DPDP Act 2023 compliance audit trail & crowd-sourced safety intelligence moderation
              </p>
            </div>
          </div>

          <button
            onClick={loadData}
            disabled={isLoading}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-gray-900 border border-gray-800 hover:border-gray-700 text-gray-300 hover:text-white text-xs font-semibold transition cursor-pointer self-start sm:self-auto disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? "animate-spin" : ""}`} />
            <span>Refresh Ledger</span>
          </button>
        </div>

        {/* High-Level Overview Metrics */}
        {stats && <AdminStatsCards stats={stats} />}

        {/* Tab Controls */}
        <div className="flex items-center gap-2 border-b border-gray-800 pb-2">
          <button
            onClick={() => setActiveTab("moderation")}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
              activeTab === "moderation"
                ? "bg-rose-950/80 text-rose-200 border border-rose-700 shadow-sm"
                : "text-gray-400 hover:text-gray-200 hover:bg-gray-900"
            }`}
          >
            <ShieldAlert className="w-4 h-4" />
            <span>Moderation Queue ({queue.length})</span>
          </button>

          <button
            onClick={() => setActiveTab("audit")}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
              activeTab === "audit"
                ? "bg-rose-950/80 text-rose-200 border border-rose-700 shadow-sm"
                : "text-gray-400 hover:text-gray-200 hover:bg-gray-900"
            }`}
          >
            <History className="w-4 h-4" />
            <span>DPDP Audit Trail ({auditLogs.length})</span>
          </button>

          <button
            onClick={() => setActiveTab("system")}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
              activeTab === "system"
                ? "bg-rose-950/80 text-rose-200 border border-rose-700 shadow-sm"
                : "text-gray-400 hover:text-gray-200 hover:bg-gray-900"
            }`}
          >
            <Activity className="w-4 h-4" />
            <span>System Health</span>
          </button>
        </div>

        {/* Tab Content */}
        {isLoading ? (
          <div className="py-16 text-center text-xs text-gray-500 animate-pulse flex items-center justify-center gap-2">
            <RefreshCw className="w-4 h-4 animate-spin" />
            <span>Synchronizing administrative ledger...</span>
          </div>
        ) : (
          <>
            {activeTab === "moderation" && (
              <ModerationQueueTable items={queue} onActionComplete={loadData} />
            )}

            {activeTab === "audit" && <AuditLogViewer logs={auditLogs} />}

            {activeTab === "system" && (
              <div className="rounded-2xl border border-gray-800 bg-gray-900/60 p-6 space-y-4">
                <h3 className="font-bold text-white text-base flex items-center gap-2">
                  <Activity className="w-4 h-4 text-emerald-400" />
                  <span>Platform System Architecture & Compliance Status</span>
                </h3>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                  <div className="p-4 rounded-xl bg-gray-950 border border-gray-800 space-y-2">
                    <h4 className="font-semibold text-gray-200">DPDP Act 2023 Compliance</h4>
                    <p className="text-gray-400 leading-relaxed">
                      All data storage is locked under 100% PostgreSQL Row Level Security (RLS). Trusted contact phone numbers and real-time check-in logs are accessible solely by authenticated account holders.
                    </p>
                    <div className="pt-2 text-[11px] text-emerald-400 font-semibold flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                      <span>Full Audit Logging Active</span>
                    </div>
                  </div>

                  <div className="p-4 rounded-xl bg-gray-950 border border-gray-800 space-y-2">
                    <h4 className="font-semibold text-gray-200">PostGIS Spatial Engine</h4>
                    <p className="text-gray-400 leading-relaxed">
                      Nearby emergency resources (police, hospitals, women help desks) are resolved using PostGIS ST_DWithin and Haversine geodesic fallback.
                    </p>
                    <div className="pt-2 text-[11px] text-emerald-400 font-semibold flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-emerald-500" />
                      <span>Zero Geolocation Leakage</span>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </>
        )}
      </main>

      <BottomNav />
    </div>
  );
}
