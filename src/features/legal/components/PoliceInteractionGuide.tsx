import React from "react";
import { LEGAL_AUTHORITIES_DIRECTORY } from "../data";
import { ShieldAlert, PhoneCall, CheckCircle2, XCircle, ExternalLink } from "lucide-react";

export function PoliceInteractionGuide() {
  return (
    <div className="bg-[#FFFFFF] border border-[rgba(31,27,22,0.1)] border-t-[3px] border-t-[#15803D] rounded-[14px] p-6 space-y-5 shadow-[0_2px_6px_rgba(14,77,82,0.05)]">
      <div className="flex items-start gap-3 pb-4 border-b border-[rgba(31,27,22,0.08)]">
        <span className="w-8 h-8 rounded-[8px] bg-[#E7F7EE] border border-[#15803D]/25 text-[#15803D] flex items-center justify-center shrink-0 mt-0.5">
          <ShieldAlert className="w-4 h-4" strokeWidth={1.6} />
        </span>
        <div>
          <h3 className="text-base font-medium text-[#1F1B16]">
            Police station procedure &amp; oversight authorities
          </h3>
          <p className="text-xs text-[#6E655A] mt-0.5">
            Procedural safeguards and statutory escalation contacts when reporting an incident in India.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-[#E7F7EE] border border-[#15803D]/25 p-4 rounded-[12px] space-y-2.5">
          <div className="flex items-center gap-1.5 text-xs font-medium text-[#14532D]">
            <CheckCircle2 className="w-4 h-4 text-[#15803D]" strokeWidth={1.6} />
            <span>Required procedures</span>
          </div>
          <ul className="space-y-2 text-xs text-[#5E554A] leading-relaxed list-disc pl-4">
            <li>
              Request a stamped <strong className="font-medium text-[#1F1B16]">Receiving Copy</strong> carrying the station seal and <strong className="font-medium text-[#1F1B16]">Daily Diary (DD) Entry Number</strong>.
            </li>
            <li>
              Insist that your statement be recorded by a <strong className="font-medium text-[#1F1B16]">woman police officer</strong>.
            </li>
            <li>
              Collect a free certified copy of the registered FIR as mandated under Section 173(2) BNSS.
            </li>
            <li>
              Keep a trusted family member or friend on an active voice call while completing station paperwork.
            </li>
          </ul>
        </div>

        <div className="bg-[#FDECEC] border border-[#B8332A]/25 p-4 rounded-[12px] space-y-2.5">
          <div className="flex items-center gap-1.5 text-xs font-medium text-[#99261E]">
            <XCircle className="w-4 h-4 text-[#B8332A]" strokeWidth={1.6} />
            <span>Actions to refuse</span>
          </div>
          <ul className="space-y-2 text-xs text-[#5E554A] leading-relaxed list-disc pl-4">
            <li>
              Never sign blank sheets or statements drafted in a script you cannot read.
            </li>
            <li>
              Never accept an informal verbal assurance without a written DD entry receipt.
            </li>
            <li>
              Do not leave if an officer claims jurisdiction lies elsewhere; invoke <strong className="font-medium text-[#1F1B16]">Zero FIR</strong> filing rights.
            </li>
            <li>
              Do not agree to informal compromise on cognizable assault or harassment complaints.
            </li>
          </ul>
        </div>
      </div>

      <div className="space-y-3 pt-1">
        <h4 className="text-xs font-medium text-[#5E554A]">
          Statutory commissions &amp; free legal aid desks
        </h4>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {LEGAL_AUTHORITIES_DIRECTORY.map((auth) => (
            <div
              key={auth.id}
              className="bg-[#FAF7F2] border border-[rgba(31,27,22,0.1)] p-4 rounded-[12px] flex flex-col justify-between space-y-3"
            >
              <div>
                <span className="inline-block text-[11px] font-medium text-[#5E1D3F] bg-[#F8EAF1] border border-[#7C2D56]/25 px-2 py-0.5 rounded-[5px]">
                  {auth.jurisdiction}
                </span>
                <h5 className="text-xs font-medium text-[#1F1B16] mt-2">{auth.agencyName}</h5>
                <p className="text-[11px] text-[#5E554A] mt-1 leading-relaxed">{auth.purpose}</p>
              </div>

              <div className="pt-2.5 border-t border-[rgba(31,27,22,0.08)] flex items-center justify-between">
                <a
                  href={`tel:${auth.tollFreeNumber}`}
                  className="inline-flex items-center gap-1.5 text-xs font-mono tabular-nums font-medium text-[#FFFFFF] bg-[#7C2D56] hover:bg-[#5E1D3F] px-2.5 py-1 rounded-[6px] transition-colors"
                >
                  <PhoneCall className="w-3 h-3" strokeWidth={1.6} />
                  <span>{auth.tollFreeNumber}</span>
                </a>

                <a
                  href={auth.website}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#0E4D52] hover:text-[#B8332A] transition-colors"
                  title="Official portal"
                  aria-label={`Open official portal for ${auth.agencyName}`}
                >
                  <ExternalLink className="w-3.5 h-3.5" strokeWidth={1.6} />
                </a>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
