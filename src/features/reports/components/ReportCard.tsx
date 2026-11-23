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
          label: "Poor Lighting",
          icon: Lightbulb,
          color: "text-amber-400 bg-amber-950/60 border-amber-800/60",
        };
      case "harassment":
        return {
          label: "Harassment Alert",
          icon: AlertTriangle,
          color: "text-red-400 bg-red-950/60 border-red-800/60",
        };
      case "safe_haven":
        return {
          label: "Safe Haven",
          icon: ShieldCheck,
          color: "text-emerald-400 bg-emerald-950/60 border-emerald-800/60",
        };
      case "police_assistance":
        return {
          label: "Police Presence",
          icon: Shield,
          color: "text-sky-400 bg-sky-950/60 border-sky-800/60",
        };
      case "transport_tip":
        return {
          label: "Transit Safety",
          icon: Car,
          color: "text-purple-400 bg-purple-950/60 border-purple-800/60",
        };
      default:
        return {
          label: "Safety Notice",
          icon: AlertCircle,
          color: "text-gray-400 bg-gray-800/60 border-gray-700/60",
        };
    }
  };

  const getSeverityBadge = (level: number) => {
    if (level >= 4) {
      return (
        <span className="text-[10px] font-bold text-red-300 bg-red-950 border border-red-800 px-2 py-0.5 rounded-full">
          Level {level} · High Severity
        </span>
      );
    }
    if (level === 3) {
      return (
        <span className="text-[10px] font-semibold text-amber-300 bg-amber-950 border border-amber-800 px-2 py-0.5 rounded-full">
          Level {level} · Caution
        </span>
      );
    }
    return (
      <span className="text-[10px] font-medium text-emerald-300 bg-emerald-950 border border-emerald-800 px-2 py-0.5 rounded-full">
        Level {level} · Low Severity
      </span>
    );
  };

  const catConfig = getCategoryConfig(report.category);
  const Icon = catConfig.icon;

  const formatDate = (dateStr: string) => {
    try {
      const d = new Date(dateStr);
      return d.toLocaleDateString("en-IN", {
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
    <div className="rounded-xl border border-gray-800 bg-gray-950/70 p-4 hover:border-gray-700/80 transition flex flex-col justify-between">
      <div>
        <div className="flex items-start justify-between gap-2 mb-2">
          <div className="flex items-center gap-2">
            <span
              className={`w-7 h-7 rounded-lg flex items-center justify-center border shrink-0 ${catConfig.color}`}
            >
              <Icon className="w-3.5 h-3.5" />
            </span>
            <span className="text-xs font-semibold text-gray-200">
              {catConfig.label}
            </span>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {getSeverityBadge(report.severity)}
            {report.isVerified && (
              <span className="text-[10px] font-semibold text-emerald-400 bg-emerald-950/40 border border-emerald-800/40 px-1.5 py-0.5 rounded flex items-center gap-0.5">
                <ShieldCheck className="w-3 h-3" />
                Verified
              </span>
            )}
          </div>
        </div>

        <h4 className="font-bold text-white text-sm mb-1">{report.title}</h4>
        <p className="text-xs text-gray-400 leading-relaxed mb-3">
          {report.description}
        </p>
      </div>

      <div className="flex items-center justify-between pt-2.5 border-t border-gray-900 text-[11px] text-gray-500">
        <div className="flex items-center gap-3">
          <span className="flex items-center gap-1">
            <Clock className="w-3 h-3" />
            {formatDate(report.createdAt)}
          </span>
          <span className="flex items-center gap-1 text-gray-400">
            <MapPin className="w-3 h-3" />
            {report.latitude.toFixed(3)}, {report.longitude.toFixed(3)}
          </span>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={handleUpvote}
            disabled={hasUpvoted || isUpvoting}
            type="button"
            className={`flex items-center gap-1 transition cursor-pointer px-2 py-0.5 rounded ${
              hasUpvoted
                ? "text-emerald-400 bg-emerald-950/60 font-semibold"
                : "text-gray-400 hover:text-emerald-400 hover:bg-gray-800/60"
            }`}
            title="Confirm report as helpful"
          >
            <ThumbsUp className="w-3 h-3" />
            <span>{hasUpvoted ? "Confirmed" : "Helpful"}</span>
            {upvotes > 0 && <span className="font-mono">({upvotes})</span>}
          </button>

          <button
            onClick={() => setIsFlagOpen(true)}
            type="button"
            className="flex items-center gap-1 text-gray-500 hover:text-amber-400 transition cursor-pointer"
            title="Flag as inappropriate or inaccurate"
          >
            <Flag className="w-3 h-3" />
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
