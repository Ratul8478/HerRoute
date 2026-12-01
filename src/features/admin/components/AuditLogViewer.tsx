"use client";

import { useState } from "react";
import { History, Clock, Search, ChevronDown, ChevronRight } from "lucide-react";
import type { AuditLogEntry } from "../types";

interface AuditLogViewerProps {
  logs: AuditLogEntry[];
}

export function AuditLogViewer({ logs }: AuditLogViewerProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const filteredLogs = logs.filter((log) => {
    if (!searchTerm) return true;
    const term = searchTerm.toLowerCase();
    return (
      log.action.toLowerCase().includes(term) ||
      log.entityType.toLowerCase().includes(term) ||
      (log.actorEmail && log.actorEmail.toLowerCase().includes(term)) ||
      log.entityId.toLowerCase().includes(term)
    );
  });

  const formatDate = (dateStr: string) => {
    try {
      return new Date(dateStr).toLocaleDateString("en-IN", {
        month: "short",
        day: "numeric",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      });
    } catch {
      return dateStr;
    }
  };

  return (
    <div className="rounded-[16px] border border-[rgba(31,27,22,0.09)] border-t-[3px] border-t-[#7C2D56] bg-[#FFFFFF] p-5 shadow-[0_2px_8px_rgba(31,27,22,0.04)]">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
        <div className="flex items-start gap-2.5">
          <span className="w-7 h-7 rounded-[7px] bg-[#F8EAF1] text-[#7C2D56] flex items-center justify-center shrink-0 mt-0.5">
            <History className="w-4 h-4" strokeWidth={1.6} />
          </span>
          <div>
            <h3 className="font-semibold text-[#1F1B16] text-[16px]">
              DPDP Act compliance audit log
            </h3>
            <p className="text-[13px] text-[#5E554A] mt-0.5">
              Immutable log of moderation actions and security events
            </p>
          </div>
        </div>

        <div className="relative">
          <Search
            className="w-3.5 h-3.5 text-[#7C2D56] absolute left-3 top-1/2 -translate-y-1/2"
            strokeWidth={1.5}
          />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Filter actions"
            className="h-9 bg-[#FAF7F2] border border-[rgba(31,27,22,0.14)] rounded-[8px] pl-8.5 pr-3 text-[13px] text-[#1F1B16] placeholder-[#6E655A] focus:outline-none focus:bg-[#FFFFFF] focus:border-[#7C2D56] w-full sm:w-60"
          />
        </div>
      </div>

      {filteredLogs.length === 0 ? (
        <div className="py-10 text-center text-[13px] text-[#6E655A]">
          No audit entries matching your query.
        </div>
      ) : (
        <div className="divide-y divide-[rgba(31,27,22,0.08)]">
          {filteredLogs.map((entry) => {
            const isExpanded = expandedId === entry.id;
            return (
              <div key={entry.id} className="py-3 px-1">
                <button
                  type="button"
                  className="w-full text-left flex items-center justify-between gap-3 cursor-pointer"
                  onClick={() => setExpandedId(isExpanded ? null : entry.id)}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="p-1 text-[#7C2D56] shrink-0">
                      {isExpanded ? (
                        <ChevronDown className="w-4 h-4" strokeWidth={1.5} />
                      ) : (
                        <ChevronRight className="w-4 h-4" strokeWidth={1.5} />
                      )}
                    </span>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-mono text-[12px] font-semibold bg-[#F8EAF1] text-[#7C2D56] px-2 py-0.5 rounded-[5px]">
                          {entry.action}
                        </span>
                        <span className="text-[11px] font-medium bg-[#EAEFFA] text-[#1E3A6E] px-2 py-0.5 rounded-[5px]">
                          {entry.entityType}
                        </span>
                      </div>
                      <div className="text-[12px] text-[#5E554A] mt-1 truncate">
                        Actor: {entry.actorEmail || entry.actorId || "System"}
                      </div>
                    </div>
                  </div>

                  <div className="text-right shrink-0 font-mono tabular-nums">
                    <span className="text-[11.5px] text-[#5E554A] flex items-center gap-1 justify-end">
                      <Clock className="w-3 h-3 text-[#0E4D52]" strokeWidth={1.5} />
                      {formatDate(entry.createdAt)}
                    </span>
                    <span className="text-[11px] text-[#6E655A]">
                      {entry.entityId.substring(0, 8)}
                    </span>
                  </div>
                </button>

                {isExpanded && (
                  <div className="mt-2.5 pl-8">
                    <pre className="p-3 rounded-[8px] bg-[#FAF7F2] border border-[rgba(31,27,22,0.1)] font-mono text-[11.5px] text-[#1F1B16] overflow-x-auto">
                      {JSON.stringify(entry.metadata, null, 2)}
                    </pre>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
