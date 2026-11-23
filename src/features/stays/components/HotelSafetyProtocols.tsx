import React from "react";
import { HOTEL_SELECTION_RULES } from "../data";
import { Shield, Check, Info } from "lucide-react";

export function HotelSafetyProtocols() {
  return (
    <div className="bg-[#111827] border border-gray-800 rounded-2xl p-5 shadow-xl space-y-4">
      <div className="flex items-center gap-2 pb-2 border-b border-gray-800">
        <Shield className="w-4 h-4 text-rose-400" />
        <h3 className="text-sm font-bold text-white uppercase tracking-wider">
          Women-First Hotel Booking & Check-In Protocols
        </h3>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
        {HOTEL_SELECTION_RULES.map((rule) => (
          <div
            key={rule.id}
            className="bg-[#0a0e17] border border-gray-800/90 rounded-xl p-4 flex flex-col justify-between space-y-2.5"
          >
            <div>
              <div className="flex items-center justify-between gap-2 mb-1">
                <h4 className="text-xs font-bold text-white">{rule.title}</h4>
                <span
                  className={`text-[9px] font-black uppercase px-2 py-0.5 rounded border ${
                    rule.importance === "essential"
                      ? "bg-rose-950/80 text-rose-300 border-rose-800"
                      : "bg-gray-800 text-gray-300 border-gray-700"
                  }`}
                >
                  {rule.importance}
                </span>
              </div>

              <p className="text-xs text-gray-300 leading-relaxed font-medium">
                {rule.rule}
              </p>
            </div>

            <div className="bg-gray-900/60 p-2.5 rounded-lg border border-gray-800/80 text-[11px] text-gray-400 leading-snug">
              <strong className="text-gray-300">Security Rationale:</strong> {rule.rationale}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
