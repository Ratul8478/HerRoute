"use client";

import React, { useState } from "react";
import { STATUTORY_LEGAL_RIGHTS } from "../data";
import { Scale, Copy, Check, AlertTriangle, ShieldCheck, ChevronDown, ChevronUp } from "lucide-react";

export function LegalRightsCardDeck() {
  const [expandedId, setExpandedId] = useState<string>("zero-fir");
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const toggleExpand = (id: string) => {
    setExpandedId((prev) => (prev === id ? "" : id));
  };

  const handleCopyQuote = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 2500);
    } catch {
      // Clipboard blocked
    }
  };

  return (
    <div className="bg-[#FFFFFF] border border-[rgba(31,27,22,0.1)] border-t-[3px] border-t-[#7C2D56] rounded-[14px] p-6 space-y-4 shadow-[0_2px_6px_rgba(14,77,82,0.05)]">
      <div className="flex items-start gap-3 pb-4 border-b border-[rgba(31,27,22,0.08)]">
        <span className="w-8 h-8 rounded-[8px] bg-[#F8EAF1] border border-[#7C2D56]/25 text-[#7C2D56] flex items-center justify-center shrink-0 mt-0.5">
          <Scale className="w-4 h-4" strokeWidth={1.6} />
        </span>
        <div>
          <h3 className="text-base font-medium text-[#1F1B16]">
            Statutory legal rights under BNSS &amp; BNS 2023
          </h3>
          <p className="text-xs text-[#6E655A] mt-0.5">
            Enforceable procedural safeguards police officers and public authorities must honor nationwide.
          </p>
        </div>
      </div>

      <div className="space-y-3">
        {STATUTORY_LEGAL_RIGHTS.map((right) => {
          const isExpanded = expandedId === right.id;

          return (
            <div
              key={right.id}
              className={`border rounded-[12px] transition-colors overflow-hidden ${
                isExpanded
                  ? "bg-[#FFFFFF] border-[#7C2D56]/40 shadow-[0_2px_8px_rgba(124,45,86,0.08)]"
                  : "bg-[#FAF7F2] border-[rgba(31,27,22,0.1)] hover:border-[#7C2D56]/30"
              }`}
            >
              <button
                type="button"
                aria-expanded={isExpanded}
                onClick={() => toggleExpand(right.id)}
                className="w-full p-4 flex items-center justify-between gap-3 text-left cursor-pointer"
              >
                <div className="space-y-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-[11px] font-medium text-[#5E1D3F] bg-[#F8EAF1] border border-[#7C2D56]/25 px-2 py-0.5 rounded-[5px]">
                      {right.badge}
                    </span>
                    <span className="text-xs text-[#6E655A] font-mono hidden sm:inline">
                      {right.legalSection.split("/")[0]}
                    </span>
                  </div>
                  <h4 className="text-sm font-medium text-[#1F1B16]">{right.title}</h4>
                </div>

                <span className="text-[#7C2D56] shrink-0">
                  {isExpanded ? (
                    <ChevronUp className="w-4 h-4" strokeWidth={1.6} />
                  ) : (
                    <ChevronDown className="w-4 h-4" strokeWidth={1.6} />
                  )}
                </span>
              </button>

              {isExpanded && (
                <div className="px-4 pb-4 space-y-3.5 border-t border-[rgba(31,27,22,0.08)] pt-3.5 text-xs">
                  <div>
                    <span className="text-[#6E655A] font-medium block mb-1">
                      Legal citation
                    </span>
                    <p className="text-[#1E3A6E] font-mono text-[11px] bg-[#EAEFFA]/70 p-2.5 rounded-[8px] border border-[#2B4C8C]/20">
                      {right.legalSection}
                    </p>
                  </div>

                  <div>
                    <span className="text-[#6E655A] font-medium block mb-1">
                      Practical protection
                    </span>
                    <p className="text-[#5E554A] leading-relaxed">{right.summary}</p>
                  </div>

                  <div className="bg-[#F8EAF1]/65 border border-[#7C2D56]/25 rounded-[10px] p-3.5 space-y-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs font-medium text-[#5E1D3F] inline-flex items-center gap-1.5">
                        <ShieldCheck className="w-4 h-4 text-[#7C2D56]" strokeWidth={1.6} />
                        <span>Exact phrasing to invoke at a police desk</span>
                      </span>

                      <button
                        type="button"
                        onClick={() => handleCopyQuote(right.id, right.tacticalQuoteToOfficer)}
                        className="inline-flex items-center gap-1 text-[11px] font-medium text-[#FFFFFF] bg-[#7C2D56] hover:bg-[#5E1D3F] px-2.5 py-1 rounded-[6px] transition-colors cursor-pointer"
                      >
                        {copiedId === right.id ? (
                          <>
                            <Check className="w-3 h-3 text-[#6EE7B7]" strokeWidth={2} />
                            <span>Copied</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3 h-3" strokeWidth={1.5} />
                            <span>Copy phrasing</span>
                          </>
                        )}
                      </button>
                    </div>

                    <p className="text-xs font-medium text-[#1F1B16] bg-[#FFFFFF] p-3 rounded-[8px] border border-[#7C2D56]/15 leading-relaxed">
                      &ldquo;{right.tacticalQuoteToOfficer}&rdquo;
                    </p>
                  </div>

                  <div className="bg-[#FEF3DC] border border-[#D97706]/30 rounded-[10px] p-3.5 flex items-start gap-2.5">
                    <AlertTriangle className="w-4 h-4 text-[#D97706] shrink-0 mt-0.5" strokeWidth={1.6} />
                    <div>
                      <span className="font-medium text-[#92400E] block mb-0.5">
                        If registration is refused
                      </span>
                      <p className="text-[#5E554A] leading-relaxed">{right.escalationPath}</p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
