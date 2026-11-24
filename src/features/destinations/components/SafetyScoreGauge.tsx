"use client";

import React from "react";

interface SafetyScoreGaugeProps {
  score: number; // e.g. 8.8
  label?: string;
  size?: "sm" | "md" | "lg";
}

export function SafetyScoreGauge({ score, label, size = "md" }: SafetyScoreGaugeProps) {
  const getScoreTheme = (val: number) => {
    if (val >= 9.0) {
      return {
        bg: "bg-emerald-950/70 border-emerald-800/80 text-emerald-300",
        badge: "bg-emerald-600 text-white",
        desc: "Highest Confidence",
      };
    }
    if (val >= 8.0) {
      return {
        bg: "bg-blue-950/70 border-blue-800/80 text-blue-300",
        badge: "bg-blue-600 text-white",
        desc: "High Safety",
      };
    }
    if (val >= 7.0) {
      return {
        bg: "bg-amber-950/70 border-amber-800/80 text-amber-300",
        badge: "bg-amber-600 text-white",
        desc: "Moderate Caution",
      };
    }
    return {
      bg: "bg-rose-950/70 border-rose-800/80 text-rose-300",
      badge: "bg-rose-600 text-white",
      desc: "High Vigilance",
    };
  };

  const theme = getScoreTheme(score);

  if (size === "sm") {
    return (
      <span
        className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-bold border ${theme.bg}`}
      >
        <span>🛡️</span>
        <span>{score.toFixed(1)}/10</span>
      </span>
    );
  }

  return (
    <div className={`inline-flex items-center gap-3 px-3.5 py-2 rounded-2xl border ${theme.bg}`}>
      <div
        className={`flex items-center justify-center font-black rounded-xl ${
          size === "lg" ? "w-12 h-12 text-lg" : "w-9 h-9 text-sm"
        } ${theme.badge}`}
      >
        {score.toFixed(1)}
      </div>
      <div>
        <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
          {label || "Safety Index"}
        </p>
        <p className="text-xs font-bold">{theme.desc}</p>
      </div>
    </div>
  );
}
