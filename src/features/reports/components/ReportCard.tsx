"use client";

import { useState } from "react";
import {
  Lightbulb,
  AlertTriangle,
  ShieldCheck,
  Shield,
  Car,
  AlertCircle,
  Flag,
  Clock,
  MapPin,
  ThumbsUp,
} from "lucide-react";
import type { SafetyReportItem } from "../types";
import { FlagReportDialog } from "./FlagReportDialog";
import { upvoteSafetyReportAction } from "../actions";

interface ReportCardProps {
  report: SafetyReportItem;
  onReportFlagged?: () => void;
}

export function ReportCard({ report, onReportFlagged }: ReportCardProps) {
  const [isFlagOpen, setIsFlagOpen] = useState(false);
  const [upvotes, setUpvotes] = useState(report.upvotesCount || 0);
  const [hasUpvoted, setHasUpvoted] = useState(false);
  const [isUpvoting, setIsUpvoting] = useState(false);

  const handleUpvote = async () => {
    if (hasUpvoted || isUpvoting) return;
    setIsUpvoting(true);
    setUpvotes((prev) => prev + 1);
    setHasUpvoted(true);
    await upvoteSafetyReportAction(report.id);
    setIsUpvoting(false);
  };

  const getCategoryConfig = (cat: string) => {
    switch (cat) {
      case "poor_lighting":
        return {
          label: "Poor lighting",
          icon: Lightbulb,
          dot: "bg-[#D97706]",
          topBorder: "border-t-[#D97706]",
          iconBox: "bg-[#FEF3DC] text-[#B45309]",
        };
      case "harassment":
        return {
          label: "Harassment alert",
          icon: AlertTriangle,
          dot: "bg-[#B8332A]",
          topBorder: "border-t-[#B8332A]",
          iconBox: "bg-[#FDECEC] text-[#B8332A]",
        };
      case "safe_haven":
        return {
          label: "Safe haven",
          icon: ShieldCheck,
          dot: "bg-[#15803D]",
          topBorder: "border-t-[#15803D]",
          iconBox: "bg-[#E7F7EE] text-[#15803D]",
        };
      case "police_assistance":
        return {
          label: "Police presence",
          icon: Shield,
          dot: "bg-[#2B4C8C]",
          topBorder: "border-t-[#2B4C8C]",
          iconBox: "bg-[#EAEFFA] text-[#2B4C8C]",
        };
      case "transport_tip":
        return {
          label: "Transit note",
          icon: Car,
          dot: "bg-[#0E4D52]",
          topBorder: "border-t-[#0E4D52]",
          iconBox: "bg-[#E6F4F4] text-[#0E4D52]",
        };
      default:
        return {
          label: "Safety notice",
          icon: AlertCircle,
          dot: "bg-[#7C2D56]",
          topBorder: "border-t-[#7C2D56]",
          iconBox: "bg-[#F8EAF1] text-[#7C2D56]",
        };
    }
  };

  const getSeverityBadge = (level: number) => {
    if (level >= 4) {
      return (
        <span className="font-mono text-[11px] font-semibold text-[#9B271F] bg-[#FDECEC] border border-[#D9382E]/25 px-2 py-0.5 rounded-full">
          Level {level} · High
        </span>
      );
    }
    if (level === 3) {
      return (
        <span className="font-mono text-[11px] font-semibold text-[#92400E] bg-[#FEF3DC] border border-[#D97706]/25 px-2 py-0.5 rounded-full">
          Level {level} · Caution
        </span>
      );
    }
    return (
      <span className="font-mono text-[11px] font-semibold text-[#115E31] bg-[#E7F7EE] border border-[#15803D]/25 px-2 py-0.5 rounded-full">
        Level {level} · Low
      </span>
    );
  };

  const catConfig = getCategoryConfig(report.category);
  const Icon = catConfig.icon;

  const formatDate = (dateStr: string) => {
    try {
      return new Date(dateStr).toLocaleDateString("en-IN", {
        month: "short",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      });
    } catch {
      return "Recent";
    }
  };

  return (
    <div
      className={`rounded-[12px] border border-[rgba(31,27,22,0.09)] border-t-[3px] ${catConfig.topBorder} bg-[#FFFFFF] p-4 flex flex-col justify-between shadow-[0_1px_4px_rgba(31,27,22,0.03)]`}
    >
      <div>
        <div className="flex items-start justify-between gap-2 mb-2.5">
          <div className="flex items-center gap-2">
            <span className={`w-7 h-7 rounded-[7px] flex items-center justify-center shrink-0 ${catConfig.iconBox}`}>
              <Icon className="w-3.5 h-3.5" strokeWidth={1.6} />
            </span>
            <span className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-[#1F1B16]">
              <span className={`w-1.5 h-1.5 rounded-full ${catConfig.dot}`} aria-hidden="true" />
              {catConfig.label}
            </span>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {getSeverityBadge(report.severity)}
            {report.isVerified && (
              <span className="text-[11px] font-semibold text-[#115E31] bg-[#E7F7EE] border border-[#15803D]/25 px-2 py-0.5 rounded-full flex items-center gap-1">
                <ShieldCheck className="w-3 h-3" strokeWidth={1.6} />
                Verified
              </span>
            )}
          </div>
        </div>

        <h4 className="font-semibold text-[#1F1B16] text-[14.5px] mb-1">{report.title}</h4>
        <p className="text-[13px] text-[#5E554A] leading-[1.55] mb-3">
          {report.description}
        </p>
      </div>

      <div className="flex items-center justify-between pt-2.5 border-t border-[rgba(31,27,22,0.08)] text-[11.5px] text-[#6E655A] gap-2 flex-wrap">
        <div className="flex items-center gap-3 font-mono tabular-nums">
          <span className="flex items-center gap-1">
            <Clock className="w-3 h-3 text-[#0E4D52]" strokeWidth={1.5} />
            {formatDate(report.createdAt)}
          </span>
          <span className="flex items-center gap-1">
            <MapPin className="w-3 h-3 text-[#0E4D52]" strokeWidth={1.5} />
            {report.latitude.toFixed(3)}, {report.longitude.toFixed(3)}
          </span>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={handleUpvote}
            disabled={hasUpvoted || isUpvoting}
            type="button"
            className={`flex items-center gap-1 transition-[color,background-color] duration-150 cursor-pointer px-3 min-h-[36px] rounded-[6px] ${
              hasUpvoted
                ? "text-[#115E31] bg-[#E7F7EE] font-semibold"
                : "text-[#5E554A] hover:text-[#0E4D52] hover:bg-[#E6F4F4]"
            }`}
            title="Confirm report as helpful"
          >
            <ThumbsUp className="w-3.5 h-3.5" strokeWidth={1.5} />
            <span>{hasUpvoted ? "Confirmed" : "Helpful"}</span>
            {upvotes > 0 && <span className="font-mono tabular-nums">({upvotes})</span>}
          </button>

          <button
            onClick={() => setIsFlagOpen(true)}
            type="button"
            className="flex items-center gap-1 text-[#6E655A] hover:text-[#B8332A] transition-[color] duration-150 cursor-pointer px-2.5 min-h-[36px] rounded-[6px] hover:bg-[#FDECEC]"
            title="Flag observation"
          >
            <Flag className="w-3.5 h-3.5" strokeWidth={1.5} />
            <span>Flag</span>
          </button>
        </div>
      </div>

      <FlagReportDialog
        reportId={report.id}
        reportTitle={report.title}
        isOpen={isFlagOpen}
        onClose={() => setIsFlagOpen(false)}
        onFlagSubmitted={onReportFlagged}
      />
    </div>
  );
}
