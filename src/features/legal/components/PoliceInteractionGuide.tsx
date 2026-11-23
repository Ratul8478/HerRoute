import React from "react";
import { LEGAL_AUTHORITIES_DIRECTORY } from "../data";
import { ShieldAlert, PhoneCall, CheckCircle2, XCircle, ExternalLink } from "lucide-react";

export function PoliceInteractionGuide() {
  return (
    <div className="bg-[#111827] border border-gray-800 rounded-2xl p-5 shadow-xl space-y-5">
      <div className="flex items-center gap-2 pb-3 border-b border-gray-800">
        <span className="p-1.5 rounded-lg bg-emerald-950 text-emerald-400 border border-emerald-800">
          <ShieldAlert className="w-4 h-4" />
        </span>
        <div>
          <h3 className="text-sm font-bold text-white uppercase tracking-wider">
            Police Station (Thana) Tactical Protocol & Statutory Helplines
          </h3>
          <p className="text-xs text-gray-400 mt-0.5">
            Crucial procedural dos and don&apos;ts when interacting with law enforcement personnel in India
          </p>
        </div>
      </div>

      {/* Dos & Don'ts Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
        <div className="bg-[#0a0e17] border border-emerald-900/60 p-4 rounded-xl space-y-2">
          <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-400">
            <CheckCircle2 className="w-4 h-4" />
            <span>MANDATORY PROCEDURES (DO THIS)</span>
          </div>
          <ul className="space-y-1.5 text-xs text-gray-300">
            <li>• Always demand a physical <strong>Receiving Copy</strong> of your complaint stamped with the Station Seal and <strong>Daily Diary (DD) Entry Number</strong>.</li>
            <li>• Demand that your statement be recorded by a <strong>Woman Police Officer</strong>.</li>
            <li>• Insist on receiving a free certified copy of the registered FIR (statutorily mandated under Section 173(2) BNSS).</li>
            <li>• Keep a trusted contact or friend on active call while inside the police station.</li>
          </ul>
        </div>

        <div className="bg-[#0a0e17] border border-red-900/60 p-4 rounded-xl space-y-2">
          <div className="flex items-center gap-1.5 text-xs font-bold text-red-400">
            <XCircle className="w-4 h-4" />
            <span>CRITICAL MISTAKES TO AVOID (NEVER DO THIS)</span>
          </div>
          <ul className="space-y-1.5 text-xs text-gray-300">
            <li>• <strong>NEVER</strong> sign a blank piece of paper or a statement written in a language you cannot read.</li>
            <li>• <strong>NEVER</strong> accept verbal assurances of &quot;we will look into it&quot; without a written receipt or DD number.</li>
            <li>• <strong>NEVER</strong> leave the station if an officer claims &quot;this happened elsewhere, go to another thana&quot; — invoke <strong>Zero FIR</strong> rights.</li>
            <li>• <strong>NEVER</strong> agree to compromise or mediation on physical assault or molestation complaints.</li>
          </ul>
        </div>
      </div>

      {/* Statutory Escalation Authorities */}
      <div className="space-y-2.5 pt-1">
        <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider">
          Statutory Oversight Commissions & Legal Aid Hotlines
        </h4>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {LEGAL_AUTHORITIES_DIRECTORY.map((auth) => (
            <div
              key={auth.id}
              className="bg-[#0a0e17] border border-gray-800 p-3.5 rounded-xl flex flex-col justify-between space-y-2"
            >
              <div>
                <span className="text-[9px] font-bold uppercase tracking-wider text-indigo-400 bg-indigo-950 px-2 py-0.5 rounded border border-indigo-900">
                  {auth.jurisdiction}
                </span>
                <h5 className="text-xs font-bold text-white mt-1.5">{auth.agencyName}</h5>
                <p className="text-[11px] text-gray-400 mt-1 leading-snug">{auth.purpose}</p>
              </div>

              <div className="pt-2 border-t border-gray-800/80 flex items-center justify-between">
                <a
                  href={`tel:${auth.tollFreeNumber}`}
                  className="flex items-center gap-1 text-xs font-black text-rose-400 hover:text-rose-300"
                >
                  <PhoneCall className="w-3.5 h-3.5" />
                  <span>{auth.tollFreeNumber}</span>
                </a>

                <a
                  href={auth.website}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-gray-500 hover:text-white"
                  title="Official Portal"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
