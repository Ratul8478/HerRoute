"use client";

import { useState } from "react";
import { History, Shield, Clock, Search, ChevronDown, ChevronRight } from "lucide-react";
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
      const d = new Date(dateStr);
      return d.toLocaleDateString("en-IN", {
        month: "short",
        day: "numeric",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
      });
    } catch {
      return dateStr;
    }
  };

  return (
    <div className="rounded-2xl border border-gray-800 bg-gray-900/60 p-5 shadow-xl">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
        <div>
          <h3 className="font-bold text-white text-base flex items-center gap-2">
            <History className="w-4 h-4 text-purple-400" />
            <span>DPDP Act 2023 Compliance & Security Audit Trail</span>
          </h3>
          <p className="text-xs text-gray-400 mt-0.5">
            Immutable log of all moderation decisions, emergency data accesses, and safety updates
          </p>
        </div>

        <div className="relative">
          <Search className="w-3.5 h-3.5 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search actions or entities..."
            className="bg-gray-950 border border-gray-800 rounded-xl pl-8 pr-3 py-1.5 text-xs text-gray-200 placeholder-gray-400 focus:outline-none focus:border-rose-500 w-full sm:w-64"
          />
        </div>
      </div>

      {filteredLogs.length === 0 ? (
        <div className="py-10 text-center text-xs text-gray-400">
          No audit entries matching search term.
        </div>
      ) : (
        <div className="divide-y divide-gray-850">
          {filteredLogs.map((entry) => {
            const isExpanded = expandedId === entry.id;
            return (
              <div key={entry.id} className="py-3 px-1 transition hover:bg-gray-800/30">
                <div
                  className="flex items-center justify-between gap-2 cursor-pointer"
                  onClick={() => setExpandedId(isExpanded ? null : entry.id)}
                >
                  <div className="flex items-center gap-2.5">
                    <span className="p-1 rounded text-gray-400">
                      {isExpanded ? (
                        <ChevronDown className="w-3.5 h-3.5" />
                      ) : (
                        <ChevronRight className="w-3.5 h-3.5" />
                      )}
                    </span>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs font-semibold text-rose-300">
                          {entry.action}
                        </span>
                        <span className="text-[10px] bg-gray-800 text-gray-400 px-1.5 py-0.5 rounded">
                          {entry.entityType}
                        </span>
                      </div>
                      <div className="text-[11px] text-gray-400 mt-0.5">
                        Actor:{" "}
                        <span className="text-gray-300">
                          {entry.actorEmail || entry.actorId || "System"}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="text-right shrink-0">
                    <span className="text-[11px] text-gray-400 flex items-center gap-1 justify-end">
                      <Clock className="w-3 h-3" />
                      {formatDate(entry.createdAt)}
                    </span>
                    <span className="text-[10px] text-gray-400 font-mono">
                      Target: {entry.entityId.substring(0, 8)}...
                    </span>
                  </div>
                </div>

                {isExpanded && (
                  <div className="mt-2.5 pl-8 text-xs">
                    <div className="p-3 rounded-xl bg-gray-950 border border-gray-800 font-mono text-[11px] text-gray-300 overflow-x-auto">
                      <pre>{JSON.stringify(entry.metadata, null, 2)}</pre>
                    </div>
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
