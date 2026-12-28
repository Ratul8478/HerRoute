"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { CardSkeleton } from "@/components/ui/Skeleton";
import { EmptyState } from "@/components/ui/EmptyState";
import { BrandMark } from "@/components/layout/BrandMark";

interface MonitoringSnapshot {
  status: string;
  totalEventsRecorded: number;
  errorCount: number;
  recentEvents: Array<{
    id: string;
    type: string;
    route: string;
    device: "mobile" | "desktop";
    message?: string;
    timestamp: string;
  }>;
  autoHealActions: Array<{
    id: string;
    trigger: string;
    actionTaken: string;
    resolved: boolean;
    timestamp: string;
  }>;
  latencyP95: Record<string, { count: number; p95Ms: number }>;
  databases: Record<string, { configured: boolean; mode: string; role: string }>;
  timestamp: string;
}

export default function MonitoringPage() {
  const [data, setData] = useState<MonitoringSnapshot | null>(null);
  const [loading, setLoading] = useState(true);

  const loadSnapshot = useCallback(async () => {
    try {
      const res = await fetch("/api/monitoring", { cache: "no-store" });
      if (res.ok) {
        const json = (await res.json()) as MonitoringSnapshot;
        setData(json);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadSnapshot();
    const id = setInterval(() => void loadSnapshot(), 10_000);
    return () => clearInterval(id);
  }, [loadSnapshot]);

  return (
    <main className="min-h-screen bg-[#FAF8F5] px-4 py-6 text-[#161B26] sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl space-y-6">
        <header className="flex flex-wrap items-center justify-between gap-4 rounded-[20px] border border-[#E6E1D8] bg-white p-5 shadow-sm">
          <div>
            <div className="mb-2 flex flex-wrap items-center gap-3">
              <BrandMark href="/" size="sm" variant="light" />
              <div className="inline-flex items-center gap-2 rounded-full bg-[#2A7B6F]/10 px-3 py-1 text-xs font-semibold text-[#2A7B6F]">
                <span className="h-2 w-2 rounded-full bg-[#2A7B6F]" />
                24x7 Live Website & Mobile Monitoring
              </div>
            </div>
            <h1 className="mt-2 text-2xl font-bold tracking-tight">
              HerRoute System Health & Auto-Heal
            </h1>
            <p className="text-sm text-[#5A6475]">
              Real-time usage, error detection, P95 latency, and automatic recovery across Laptop & Mobile.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => void loadSnapshot()}
              className="rounded-full border border-[#E6E1D8] bg-[#F3EFEA] px-4 py-2 text-sm font-medium transition hover:bg-[#E6E1D8]"
            >
              Refresh Now
            </button>
            <Link
              href="/home"
              className="rounded-full bg-[#C84B59] px-4 py-2 text-sm font-medium text-white transition hover:opacity-90"
            >
              Back to Home
            </Link>
          </div>
        </header>

        {loading ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <CardSkeleton />
            <CardSkeleton />
            <CardSkeleton />
            <CardSkeleton />
          </div>
        ) : !data ? (
          <EmptyState
            title="Monitoring snapshot unavailable"
            description="Could not reach /api/monitoring. Click Refresh Now to retry."
            actionLabel="Retry"
            onAction={() => void loadSnapshot()}
          />
        ) : (
          <>
            <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div className="rounded-[20px] border border-[#E6E1D8] bg-white p-5">
                <p className="text-xs font-medium uppercase text-[#5A6475]">Status</p>
                <p className="mt-1 text-2xl font-bold text-[#2A7B6F]">24x7 Active</p>
              </div>
              <div className="rounded-[20px] border border-[#E6E1D8] bg-white p-5">
                <p className="text-xs font-medium uppercase text-[#5A6475]">Events Tracked</p>
                <p className="mt-1 text-2xl font-bold">{data.totalEventsRecorded}</p>
              </div>
              <div className="rounded-[20px] border border-[#E6E1D8] bg-white p-5">
                <p className="text-xs font-medium uppercase text-[#5A6475]">Errors Caught</p>
                <p className="mt-1 text-2xl font-bold text-[#C84B59]">{data.errorCount}</p>
              </div>
              <div className="rounded-[20px] border border-[#E6E1D8] bg-white p-5">
                <p className="text-xs font-medium uppercase text-[#5A6475]">Auto-Heals</p>
                <p className="mt-1 text-2xl font-bold text-[#2A7B6F]">
                  {data.autoHealActions.length}
                </p>
              </div>
            </section>

            <section className="rounded-[20px] border border-[#E6E1D8] bg-white p-5">
              <h2 className="text-base font-bold">Polyglot Datastore Readiness</h2>
              <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                {Object.entries(data.databases).map(([name, info]) => (
                  <div
                    key={name}
                    className="rounded-xl border border-[#E6E1D8] bg-[#FAF8F5] p-3"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-semibold capitalize">{name}</span>
                      <span
                        className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                          info.configured
                            ? "bg-[#2A7B6F]/15 text-[#2A7B6F]"
                            : "bg-[#F3EFEA] text-[#5A6475]"
                        }`}
                      >
                        {info.configured ? "Connected" : "Standby"}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-[#5A6475]">{info.role}</p>
                  </div>
                ))}
              </div>
            </section>

            <section className="grid gap-4 lg:grid-cols-2">
              <div className="rounded-[20px] border border-[#E6E1D8] bg-white p-5">
                <h2 className="text-base font-bold">Recent Website & Mobile Events</h2>
                {data.recentEvents.length === 0 ? (
                  <p className="mt-3 text-sm text-[#5A6475]">No events recorded yet.</p>
                ) : (
                  <ul className="mt-3 space-y-2 text-sm">
                    {data.recentEvents.slice().reverse().map((ev) => (
                      <li
                        key={ev.id}
                        className="flex items-center justify-between rounded-xl bg-[#FAF8F5] px-3 py-2"
                      >
                        <span className="truncate font-medium">
                          [{ev.device}] {ev.type} · {ev.route}
                        </span>
                        <span className="ml-2 shrink-0 text-xs text-[#5A6475]">
                          {new Date(ev.timestamp).toLocaleTimeString()}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <div className="rounded-[20px] border border-[#E6E1D8] bg-white p-5">
                <h2 className="text-base font-bold">Auto-Heal Recovery Log</h2>
                {data.autoHealActions.length === 0 ? (
                  <p className="mt-3 text-sm text-[#5A6475]">
                    System healthy — no auto-heal interventions needed.
                  </p>
                ) : (
                  <ul className="mt-3 space-y-2 text-sm">
                    {data.autoHealActions.slice().reverse().map((heal) => (
                      <li
                        key={heal.id}
                        className="rounded-xl border border-[#2A7B6F]/30 bg-[#2A7B6F]/5 p-3"
                      >
                        <p className="font-semibold text-[#2A7B6F]">{heal.actionTaken}</p>
                        <p className="mt-0.5 text-xs text-[#5A6475]">Trigger: {heal.trigger}</p>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </section>
          </>
        )}
      </div>
    </main>
  );
}
