"use client";

import { useState, useEffect } from "react";
import { Plus, MessageSquare, RefreshCw } from "lucide-react";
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
    const res = await getSafetyReportsFeedAction({ category: cat, limit: 20 });
    if (res.success) setReports(res.data);
    setLoading(false);
  };

  useEffect(() => {
    fetchReports(categoryFilter);
  }, [categoryFilter]);

  const categories = [
    { id: "all", label: "All alerts", activeClass: "bg-[#0E4D52] text-[#FFFFFF]", dotClass: "bg-[#0E4D52]" },
    { id: "poor_lighting", label: "Lighting", activeClass: "bg-[#D97706] text-[#FFFFFF]", dotClass: "bg-[#D97706]" },
    { id: "harassment", label: "Harassment", activeClass: "bg-[#B8332A] text-[#FFFFFF]", dotClass: "bg-[#B8332A]" },
    { id: "safe_haven", label: "Safe havens", activeClass: "bg-[#15803D] text-[#FFFFFF]", dotClass: "bg-[#15803D]" },
    { id: "transport_tip", label: "Transit tips", activeClass: "bg-[#2B4C8C] text-[#FFFFFF]", dotClass: "bg-[#2B4C8C]" },
    { id: "police_assistance", label: "Police desks", activeClass: "bg-[#7C2D56] text-[#FFFFFF]", dotClass: "bg-[#7C2D56]" },
  ] as const;

  return (
    <div className="rounded-[16px] border border-[rgba(31,27,22,0.09)] border-t-[3px] border-t-[#0E4D52] bg-[#FFFFFF] p-5 shadow-[0_2px_8px_rgba(31,27,22,0.04)]">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
        <div className="flex items-start gap-3">
          <div className="w-9 h-9 rounded-[10px] bg-[#E6F4F4] text-[#0E4D52] flex items-center justify-center shrink-0">
            <MessageSquare className="w-4 h-4" strokeWidth={1.6} />
          </div>
          <div>
            <h3 className="font-semibold text-[#1F1B16] text-[16px]">
              Community safety observations
            </h3>
            <p className="text-[13px] text-[#5E554A] mt-0.5">
              Lighting warnings, corridor notes, and safe havens submitted by travelers
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setIsSubmitOpen(true)}
          className="h-9 px-3.5 rounded-[8px] bg-[#D97706] hover:bg-[#B45309] text-[#FFFFFF] text-[13px] font-medium flex items-center gap-1.5 transition-[background-color] duration-150 cursor-pointer shrink-0 self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" strokeWidth={1.6} />
          <span>Add observation</span>
        </button>
      </div>

      <div className="flex items-center gap-1.5 overflow-x-auto pb-2 mb-3">
        {categories.map((c) => {
          const isActive = categoryFilter === c.id;
          return (
            <button
              key={c.id}
              type="button"
              onClick={() => setCategoryFilter(c.id)}
              className={`h-9 px-3.5 rounded-[8px] text-[12.5px] font-medium transition-[background-color,color] duration-150 cursor-pointer shrink-0 flex items-center gap-1.5 ${
                isActive
                  ? c.activeClass
                  : "bg-[#FAF7F2] border border-[rgba(31,27,22,0.1)] text-[#5E554A] hover:text-[#1F1B16] hover:bg-[#F5EFE6]"
              }`}
            >
              {!isActive && <span className={`w-1.5 h-1.5 rounded-full ${c.dotClass}`} />}
              <span>{c.label}</span>
            </button>
          );
        })}
      </div>

      {loading ? (
        <div className="py-10 text-center text-[13px] text-[#6E655A] flex items-center justify-center gap-2">
          <RefreshCw className="w-3.5 h-3.5 animate-spin" strokeWidth={1.5} />
          <span>Loading community observations</span>
        </div>
      ) : reports.length === 0 ? (
        <div className="py-8 text-center text-[13px] text-[#6E655A]">
          No observations logged in this category yet.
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
