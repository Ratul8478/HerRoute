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

  const handleCopyQuote = (id: string, text: string, e: React.MouseEvent) => {
    e.stopPropagation();
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2500);
  };

  return (
    <div className="bg-[#111827] border border-gray-800 rounded-2xl p-5 shadow-xl space-y-4">
      <div className="flex items-center gap-2 pb-3 border-b border-gray-800">
        <span className="p-1.5 rounded-lg bg-indigo-950 text-indigo-400 border border-indigo-800">
          <Scale className="w-4 h-4" />
        </span>
        <div>
          <h3 className="text-sm font-bold text-white uppercase tracking-wider">
            Statutory Legal Rights Under Indian Law (BNSS & BNS 2023)
          </h3>
          <p className="text-xs text-gray-400 mt-0.5">
            Non-negotiable legal protections that police officers and public authorities are constitutionally bound to honor
          </p>
        </div>
      </div>

      <div className="space-y-3">
        {STATUTORY_LEGAL_RIGHTS.map((right) => {
          const isExpanded = expandedId === right.id;

          return (
            <div
              key={right.id}
              className={`border rounded-xl transition-all overflow-hidden ${
                isExpanded
                  ? "bg-[#0d1322] border-indigo-700/80 shadow-lg shadow-indigo-950/40"
                  : "bg-[#0a0e17] border-gray-800 hover:border-gray-700"
              }`}
            >
              {/* Header Bar */}
              <div
                onClick={() => toggleExpand(right.id)}
                className="p-4 flex items-center justify-between gap-3 cursor-pointer select-none"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-black uppercase text-indigo-300 bg-indigo-950/90 px-2 py-0.5 rounded border border-indigo-800">
                      {right.badge}
                    </span>
                    <span className="text-xs text-gray-400 font-mono hidden sm:inline">
                      {right.legalSection.split("/")[0]}
                    </span>
                  </div>
                  <h4 className="text-sm font-bold text-white">{right.title}</h4>
                </div>

                <div className="text-gray-400">
                  {isExpanded ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
                </div>
              </div>

              {/* Expanded Details */}
              {isExpanded && (
                <div className="px-4 pb-4 space-y-3.5 border-t border-gray-800/80 pt-3 text-xs">
                  <div>
                    <span className="text-gray-400 font-bold block mb-1">Legal Citation:</span>
                    <p className="text-indigo-300 font-mono text-[11px] bg-indigo-950/40 p-2 rounded-lg border border-indigo-900/50">
                      {right.legalSection}
                    </p>
                  </div>

                  <div>
                    <span className="text-gray-400 font-bold block mb-1">What This Means For You:</span>
                    <p className="text-gray-300 leading-relaxed">{right.summary}</p>
                  </div>

                  {/* Assertive Quote Box */}
                  <div className="bg-[#131b2e] border-2 border-indigo-600/70 rounded-xl p-3.5 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-bold text-indigo-300 uppercase tracking-wider flex items-center gap-1.5">
                        <ShieldCheck className="w-3.5 h-3.5 text-indigo-400" />
                        Exact Words to Say to Police Officer:
                      </span>

                      <button
                        onClick={(e) => handleCopyQuote(right.id, right.tacticalQuoteToOfficer, e)}
                        className="flex items-center gap-1 text-[11px] font-bold text-indigo-300 hover:text-white bg-indigo-900/60 hover:bg-indigo-800 px-2.5 py-1 rounded-md transition cursor-pointer"
                      >
                        {copiedId === right.id ? (
                          <>
                            <Check className="w-3 h-3 text-emerald-400" />
                            <span>Copied</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3 h-3" />
                            <span>Copy Phrasing</span>
                          </>
                        )}
                      </button>
                    </div>

                    <p className="text-xs font-semibold text-white italic bg-black/40 p-2.5 rounded-lg border border-indigo-900/60 leading-relaxed">
                      &quot;{right.tacticalQuoteToOfficer}&quot;
                    </p>
                  </div>

                  {/* Escalation Path */}
                  <div className="bg-amber-950/30 border border-amber-900/50 rounded-xl p-3 flex items-start gap-2.5">
                    <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                    <div>
                      <span className="font-bold text-amber-300 block mb-0.5">
                        Escalation Action If Refused:
                      </span>
                      <p className="text-amber-200/90 leading-snug">{right.escalationPath}</p>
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
