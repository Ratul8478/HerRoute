import React from "react";
import { HOTEL_SELECTION_RULES } from "../data";
import { Shield } from "lucide-react";

export function HotelSafetyProtocols() {
  return (
    <div className="bg-[#FFFFFF] border border-[rgba(31,27,22,0.1)] border-t-[3px] border-t-[#0E4D52] rounded-[14px] p-6 space-y-4 shadow-[0_2px_6px_rgba(14,77,82,0.05)]">
      <div className="flex items-center gap-2.5 pb-3 border-b border-[rgba(31,27,22,0.08)]">
        <span className="w-8 h-8 rounded-[8px] bg-[#E6F4F4] border border-[#0F6D72]/25 text-[#0E4D52] flex items-center justify-center shrink-0">
          <Shield className="w-4 h-4" strokeWidth={1.6} />
        </span>
        <h3 className="text-base font-medium text-[#1F1B16]">
          Booking &amp; check-in protocols for solo guests
        </h3>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
        {HOTEL_SELECTION_RULES.map((rule) => (
          <div
            key={rule.id}
            className="bg-[#FAF7F2] border border-[rgba(31,27,22,0.1)] rounded-[12px] p-4 flex flex-col justify-between space-y-3"
          >
            <div>
              <div className="flex items-center justify-between gap-2 mb-1.5">
                <h4 className="text-sm font-medium text-[#1F1B16]">{rule.title}</h4>
                <span
                  className={`text-[11px] font-medium px-2 py-0.5 rounded-[5px] border capitalize shrink-0 ${
                    rule.importance === "essential"
                      ? "bg-[#FDECEC] text-[#99261E] border-[#B8332A]/25"
                      : "bg-[#E6F4F4] text-[#0E4D52] border-[#0F6D72]/25"
                  }`}
                >
                  {rule.importance}
                </span>
              </div>

              <p className="text-xs text-[#1F1B16] leading-relaxed">{rule.rule}</p>
            </div>

            <div className="bg-[#FFFFFF] p-3 rounded-[8px] border border-[rgba(31,27,22,0.08)] text-xs text-[#5E554A] leading-relaxed">
              <strong className="font-medium text-[#0E4D52]">Rationale: </strong>
              {rule.rationale}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
