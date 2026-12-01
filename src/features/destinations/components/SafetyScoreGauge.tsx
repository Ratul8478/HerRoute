"use client";

import React from "react";

interface SafetyScoreGaugeProps {
  score: number;
  label?: string;
  size?: "sm" | "md" | "lg";
}

export function SafetyScoreGauge({ score, label, size = "md" }: SafetyScoreGaugeProps) {
  const getScoreTheme = (val: number) => {
    if (val >= 9.0) {
      return {
        dot: "bg-[#15803D]",
        pill: "bg-[#E7F7EE] border-[#15803D]/30 text-[#14532D]",
        fill: "#15803D",
        panelBg: "bg-[#E7F7EE] border-[#15803D]/25",
        desc: "Highest confidence",
      };
    }
    if (val >= 8.0) {
      return {
        dot: "bg-[#0F6D72]",
        pill: "bg-[#E6F4F4] border-[#0F6D72]/30 text-[#0E4D52]",
        fill: "#0F6D72",
        panelBg: "bg-[#E6F4F4] border-[#0F6D72]/25",
        desc: "High safety",
      };
    }
    if (val >= 7.0) {
      return {
        dot: "bg-[#D97706]",
        pill: "bg-[#FEF3DC] border-[#D97706]/35 text-[#92400E]",
        fill: "#D97706",
        panelBg: "bg-[#FEF3DC] border-[#D97706]/30",
        desc: "Moderate caution",
      };
    }
    return {
      dot: "bg-[#B8332A]",
      pill: "bg-[#FDECEC] border-[#B8332A]/30 text-[#99261E]",
      fill: "#B8332A",
      panelBg: "bg-[#FDECEC] border-[#B8332A]/25",
      desc: "High vigilance",
    };
  };

  const theme = getScoreTheme(score);
  const pct = Math.min(100, Math.max(0, Math.round(score * 10)));

  if (size === "sm") {
    return (
      <span
        className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-[6px] text-[12px] font-mono font-medium tabular-nums border ${theme.pill}`}
      >
        <span className={`w-1.5 h-1.5 rounded-full ${theme.dot}`} aria-hidden="true" />
        <span>{score.toFixed(1)}/10</span>
      </span>
    );
  }

  return (
    <div className={`inline-flex items-center gap-3.5 px-4 py-3 rounded-[12px] border ${theme.panelBg}`}>
      <div
        className="flex items-center justify-center font-mono font-semibold tabular-nums rounded-[8px] px-3 py-1.5 text-[#FFFFFF]"
        style={{ backgroundColor: theme.fill }}
      >
        <span className={size === "lg" ? "text-[18px]" : "text-[14px]"}>{score.toFixed(1)}</span>
      </div>
      <div className="min-w-[110px]">
        <p className="text-[11.5px] font-medium text-[#5E554A] leading-tight">
          {label || "Safety index"}
        </p>
        <p className="text-[13px] font-semibold text-[#1F1B16] mt-0.5 leading-tight">
          {theme.desc}
        </p>
        <div className="mt-1.5 w-full h-1.5 rounded-full bg-white/80 overflow-hidden">
          <div
            className="h-full rounded-full"
            style={{ width: `${pct}%`, backgroundColor: theme.fill }}
          />
        </div>
      </div>
    </div>
  );
}
