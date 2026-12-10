"use client";

import { useState } from "react";
import { Phone, Check, Copy, Shield, AlertTriangle, LifeBuoy, Train } from "lucide-react";
import type { EmergencyHelpline } from "../types";

interface EmergencyHelplineCardProps {
  helpline: EmergencyHelpline;
}

export function EmergencyHelplineCard({ helpline }: EmergencyHelplineCardProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(helpline.number);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const getCategoryTheme = () => {
    if (helpline.code === "112") {
      return {
        topBar: "border-t-[#B8332A]",
        iconBox: "bg-[#FDECEC] border-[#B8332A]/25 text-[#B8332A]",
        hoursBadge: "bg-[#FDECEC] text-[#99261E] border-[#B8332A]/20",
        btn: "bg-[#B8332A] hover:bg-[#9B271F]",
        Icon: AlertTriangle,
      };
    }
    if (helpline.category === "medical_ambulance") {
      return {
        topBar: "border-t-[#15803D]",
        iconBox: "bg-[#E7F7EE] border-[#15803D]/25 text-[#15803D]",
        hoursBadge: "bg-[#E7F7EE] text-[#14532D] border-[#15803D]/20",
        btn: "bg-[#15803D] hover:bg-[#116932]",
        Icon: LifeBuoy,
      };
    }
    if (helpline.category === "railway_security") {
      return {
        topBar: "border-t-[#0E4D52]",
        iconBox: "bg-[#E6F4F4] border-[#0F6D72]/25 text-[#0E4D52]",
        hoursBadge: "bg-[#E6F4F4] text-[#0E4D52] border-[#0F6D72]/20",
        btn: "bg-[#0E4D52] hover:bg-[#09363A]",
        Icon: Train,
      };
    }
    if (helpline.code === "181" || helpline.code === "1090") {
      return {
        topBar: "border-t-[#7C2D56]",
        iconBox: "bg-[#F8EAF1] border-[#7C2D56]/25 text-[#7C2D56]",
        hoursBadge: "bg-[#F8EAF1] text-[#5E1D3F] border-[#7C2D56]/20",
        btn: "bg-[#7C2D56] hover:bg-[#5E1D3F]",
        Icon: Shield,
      };
    }
    return {
      topBar: "border-t-[#2B4C8C]",
      iconBox: "bg-[#EAEFFA] border-[#2B4C8C]/25 text-[#2B4C8C]",
      hoursBadge: "bg-[#EAEFFA] text-[#1E3A6E] border-[#2B4C8C]/20",
      btn: "bg-[#2B4C8C] hover:bg-[#1E3A6E]",
      Icon: Shield,
    };
  };

  const theme = getCategoryTheme();
  const CategoryIcon = theme.Icon;

  return (
    <div
      className={`rounded-[12px] border border-[rgba(31,27,22,0.1)] border-t-[3px] ${theme.topBar} p-4.5 flex flex-col justify-between transition-[border-color] duration-150 bg-[#FFFFFF] shadow-[0_2px_6px_rgba(14,77,82,0.05)]`}
    >
      <div>
        <div className="flex items-start justify-between gap-2.5 mb-2">
          <div className="flex items-start gap-2.5 min-w-0">
            <span
              className={`w-8.5 h-8.5 rounded-[8px] flex items-center justify-center shrink-0 border ${theme.iconBox}`}
            >
              <CategoryIcon className="w-4 h-4" strokeWidth={1.6} />
            </span>
            <div className="min-w-0">
              <h3 className="font-medium text-[#1F1B16] text-[15px] leading-snug">
                {helpline.name}
              </h3>
              <p className="text-[12.5px] text-[#5E554A] truncate">{helpline.subtitle}</p>
            </div>
          </div>

          <span className={`font-mono text-[11px] font-medium px-2 py-0.5 rounded-[5px] border shrink-0 ${theme.hoursBadge}`}>
            {helpline.availableHours}
          </span>
        </div>

        <p className="text-[13px] text-[#5E554A] mt-2 mb-3 leading-[1.5]">
          {helpline.description}
        </p>

        <p className="text-[12px] text-[#6E655A] mb-3.5">
          Agency: <span className="text-[#1F1B16] font-medium">{helpline.officialAgency}</span>
          {helpline.tollFree ? " · Toll-free" : ""}
        </p>
      </div>

      <div className="flex items-center gap-2 pt-3 border-t border-[rgba(31,27,22,0.08)]">
        <a
          href={helpline.telUri}
          className={`flex-1 h-11 sm:h-9 px-3 rounded-[8px] font-medium text-[13px] font-mono tabular-nums flex items-center justify-center gap-1.5 text-[#FFFFFF] transition-[background-color] duration-150 ${theme.btn}`}
        >
          <Phone className="w-3.5 h-3.5" strokeWidth={1.6} />
          <span>Call {helpline.number}</span>
        </a>

        <button
          onClick={handleCopy}
          type="button"
          className="h-11 w-11 sm:h-9 sm:w-9 rounded-[8px] bg-[#F5EFE6] hover:bg-[#EFE9DF] text-[#5E554A] hover:text-[#1F1B16] border border-[rgba(31,27,22,0.1)] flex items-center justify-center transition-[background-color,color] duration-150 cursor-pointer shrink-0"
          title={`Copy ${helpline.number}`}
          aria-label={`Copy helpline ${helpline.number}`}
        >
          {copied ? (
            <Check className="w-4 h-4 text-[#15803D]" strokeWidth={1.6} />
          ) : (
            <Copy className="w-4 h-4" strokeWidth={1.5} />
          )}
        </button>
      </div>
    </div>
  );
}
