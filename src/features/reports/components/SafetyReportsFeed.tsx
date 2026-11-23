"use client";

import { useState, useEffect } from "react";
import { Plus, Filter, MessageSquare, RefreshCw } from "lucide-react";
import { getSafetyReportsFeedAction } from "../actions";
import type { SafetyReportItem } from "../types";
import type { SafetyCategory } from "@/types/database.types";
import { ReportCard } from "./ReportCard";
import { SubmitReportModal } from "./SubmitReportModal";

export function SafetyReportsFeed() {
  const [reports, setReports] = useState<SafetyReportItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [categoryFilter, setCategoryFilter] = useState<SafetyCategory | "all">("all");
  const [isSubmitOpen, setIsSubmitOpen] = useState(false);

  const fetchReports = async (cat: SafetyCategory | "all") => {
    setLoading(true);
    const res = await getSafetyReportsFeedAction({
      category: cat,
      limit: 20,
    });
    if (res.success) {
      setReports(res.data);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchReports(categoryFilter);
  }, [categoryFilter]);

  const categories = [
    { id: "all", label: "All Alerts" },
    { id: "poor_lighting", label: "Lighting" },
    { id: "harassment", label: "Harassment" },
    { id: "safe_haven", label: "Safe Havens" },
    { id: "transport_tip", label: "Transit Tips" },
    { id: "police_assistance", label: "Police Desks" },
  ];

  return (
    <div className="rounded-2xl border border-gray-800 bg-gray-900/60 p-5 shadow-xl">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
        <div>
          <h3 className="font-bold text-white text-base flex items-center gap-2">
            <MessageSquare className="w-4 h-4 text-rose-400" />
            <span>Community Safety Reports & Safe Havens</span>
          </h3>
          <p className="text-xs text-gray-400 mt-0.5">
            Real-world road observations, lighting warnings, and 24/7 safe havens submitted by women travelers
          </p>
        </div>

        <button
          onClick={() => setIsSubmitOpen(true)}
          className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-rose-700 hover:bg-rose-600 text-white text-xs font-bold shadow-md shadow-rose-950 transition cursor-pointer shrink-0 self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>Report Hazard / Safe Haven</span>
        </button>
      </div>

      {/* Category Filter Pills */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-2 mb-3">
        {categories.map((c) => (
          <button
            key={c.id}
            onClick={() => setCategoryFilter(c.id as any)}
            className={`px-3 py-1 rounded-lg text-xs font-medium transition cursor-pointer shrink-0 ${
              categoryFilter === c.id
                ? "bg-rose-900/80 text-rose-200 border border-rose-700 shadow-sm"
                : "bg-gray-800 text-gray-400 hover:text-gray-200"
            }`}
          >
            {c.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="py-10 text-center text-xs text-gray-500 animate-pulse flex items-center justify-center gap-2">
          <RefreshCw className="w-3.5 h-3.5 animate-spin" />
          <span>Loading verified community observations...</span>
        </div>
      ) : reports.length === 0 ? (
        <div className="py-8 text-center text-xs text-gray-500">
          No reports found under this category. Be the first to add an observation!
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {reports.map((report) => (
            <ReportCard
              key={report.id}
              report={report}
              onReportFlagged={() => fetchReports(categoryFilter)}
            />
          ))}
        </div>
      )}

      <SubmitReportModal
        isOpen={isSubmitOpen}
        onClose={() => setIsSubmitOpen(false)}
        onReportCreated={() => fetchReports(categoryFilter)}
      />
    </div>
  );
}
