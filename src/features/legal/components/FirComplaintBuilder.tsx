"use client";

import React, { useState } from "react";
import { FileText, Copy, Check, Printer } from "lucide-react";

export function FirComplaintBuilder() {
  const [complainantName, setComplainantName] = useState("");
  const [phone, setPhone] = useState("");
  const [city, setCity] = useState("Delhi NCR");
  const [location, setLocation] = useState("");
  const [incidentDate, setIncidentDate] = useState(() => new Date().toISOString().split("T")[0]);
  const [incidentTime, setIncidentTime] = useState("20:30");
  const [incidentType, setIncidentType] = useState("Harassment / Stalking");
  const [accusedDetails, setAccusedDetails] = useState("");
  const [narrative, setNarrative] = useState("");
  const [evidence, setEvidence] = useState("");
  const [copied, setCopied] = useState(false);

  const generateComplaintText = () => {
    const name = complainantName.trim() || "[Your Full Name]";
    const phoneNum = phone.trim() || "[Your Mobile Number]";
    const loc = location.trim() || "[Exact Street / Landmark Location]";
    const accused =
      accusedDetails.trim() || "Unidentified male individuals / vehicle details noted below";
    const story =
      narrative.trim() || "[State the sequence of events clearly in chronological order]";
    const ev =
      evidence.trim() ||
      "CCTV footage from surrounding premises / Digital phone call records / GPS tracking log";

    return `TO:
The Station House Officer (SHO),
Police Station: [Respective Thana / Any Police Station for Zero FIR],
City: ${city}, India.

SUBJECT: Formal Written Complaint for Registration of Zero FIR under Section 173(1) of Bharatiya Nagarik Suraksha Sanhita (BNSS) 2023 regarding ${incidentType}.

Respected Sir/Madam,

I, ${name}, mobile number ${phoneNum}, hereby submit this formal written complaint regarding a cognizable offense committed against me, with an earnest request for immediate registration of a Zero FIR under Section 173(1) of BNSS 2023:

1. TIME AND PLACE OF OCCURRENCE:
   - Date: ${incidentDate}
   - Time: Approximately ${incidentTime} hrs
   - Exact Location: ${loc}, ${city}

2. PARTICULARS OF ACCUSED PERSON(S) / VEHICLE:
   ${accused}

3. CHRONOLOGICAL STATEMENT OF FACTS:
   ${story}

4. SUPPORTING EVIDENCE & WITNESSES:
   ${ev}

5. LEGAL PRAYER & STATUTORY RELIEF SOUGHT:
   In accordance with the Supreme Court judgment in Lalita Kumari vs. Govt. of U.P. (2014) and Section 173(1) of the BNSS 2023, the police are statutorily obligated to immediately register an FIR for a cognizable offense. I hereby request:
   a) Immediate registration of a Zero FIR.
   b) A free certified copy of the FIR handed to me forthwith pursuant to Section 173(2) BNSS.
   c) Preservation of public/private CCTV cameras at the location of occurrence.

Dated: ${new Date().toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" })}

Complainant Signature: __________________________
Name: ${name}
Contact: ${phoneNum}`;
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(generateComplaintText());
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // Clipboard blocked
    }
  };

  const handlePrint = () => {
    if (typeof window !== "undefined") {
      window.print();
    }
  };

  return (
    <div className="bg-[#FFFFFF] border border-[rgba(31,27,22,0.1)] border-t-[3px] border-t-[#0E4D52] rounded-[14px] p-6 space-y-5 shadow-[0_2px_6px_rgba(14,77,82,0.05)]">
      <div className="print:hidden flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[rgba(31,27,22,0.08)]">
        <div className="flex items-start gap-2.5">
          <span className="w-8 h-8 rounded-[8px] bg-[#E6F4F4] border border-[#0F6D72]/25 text-[#0E4D52] flex items-center justify-center shrink-0 mt-0.5">
            <FileText className="w-4 h-4" strokeWidth={1.6} />
          </span>
          <div>
            <h3 className="text-base font-medium text-[#1F1B16]">
              Zero FIR &amp; formal police complaint builder
            </h3>
            <p className="text-xs text-[#6E655A] mt-0.5">
              Drafts a structured complaint formatted for direct submission or stamped acknowledgement at any Indian police station.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-[#7C2D56] hover:bg-[#5E1D3F] text-[#FFFFFF] font-medium text-xs rounded-[8px] transition-colors cursor-pointer"
          >
            {copied ? <Check className="w-3.5 h-3.5" strokeWidth={1.75} /> : <Copy className="w-3.5 h-3.5" strokeWidth={1.6} />}
            <span>{copied ? "Copied" : "Copy complaint"}</span>
          </button>
          <button
            type="button"
            onClick={handlePrint}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-[#E6F4F4] hover:bg-[#D5ECEC] text-[#0E4D52] font-medium text-xs rounded-[8px] border border-[#0F6D72]/25 transition-colors cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5" strokeWidth={1.6} />
            <span>Print / PDF</span>
          </button>
        </div>
      </div>

      <div className="print:hidden grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-xs">
        <div className="space-y-1.5">
          <label className="block font-medium text-[#1F1B16]">Your full name</label>
          <input
            type="text"
            value={complainantName}
            onChange={(e) => setComplainantName(e.target.value)}
            placeholder="e.g. Radhika Sharma"
            className="w-full bg-[#EFE9DF]/70 border border-[rgba(31,27,22,0.14)] rounded-[8px] px-3 py-2.5 text-[#1F1B16] placeholder:text-[#6E655A] focus:outline-none focus:border-[#B8332A] focus:bg-[#FDFBF7] transition-colors"
          />
        </div>

        <div className="space-y-1.5">
          <label className="block font-medium text-[#1F1B16]">Your mobile number</label>
          <input
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="+91 98XXXXXXXX"
            className="w-full bg-[#EFE9DF]/70 border border-[rgba(31,27,22,0.14)] rounded-[8px] px-3 py-2.5 text-[#1F1B16] font-mono placeholder:font-sans placeholder:text-[#6E655A] focus:outline-none focus:border-[#B8332A] focus:bg-[#FDFBF7] transition-colors"
          />
        </div>

        <div className="space-y-1.5">
          <label className="block font-medium text-[#1F1B16]">Incident category</label>
          <select
            value={incidentType}
            onChange={(e) => setIncidentType(e.target.value)}
            className="w-full bg-[#EFE9DF]/70 border border-[rgba(31,27,22,0.14)] rounded-[8px] px-3 py-2.5 text-[#1F1B16] focus:outline-none focus:border-[#B8332A] focus:bg-[#FDFBF7] transition-colors"
          >
            <option>Harassment / Stalking</option>
            <option>Taxi / Cab Threat or Extortion</option>
            <option>Luggage / Phone Theft in Transit</option>
            <option>Physical Assault / Molestation</option>
            <option>Cyber Harassment / Blackmail</option>
          </select>
        </div>

        <div className="space-y-1.5">
          <label className="block font-medium text-[#1F1B16]">City / state</label>
          <input
            type="text"
            value={city}
            onChange={(e) => setCity(e.target.value)}
            placeholder="e.g. Jaipur, Rajasthan"
            className="w-full bg-[#EFE9DF]/70 border border-[rgba(31,27,22,0.14)] rounded-[8px] px-3 py-2.5 text-[#1F1B16] placeholder:text-[#6E655A] focus:outline-none focus:border-[#B8332A] focus:bg-[#FDFBF7] transition-colors"
          />
        </div>

        <div className="space-y-1.5">
          <label className="block font-medium text-[#1F1B16]">Incident date &amp; time</label>
          <div className="flex gap-2">
            <input
              type="date"
              value={incidentDate}
              onChange={(e) => setIncidentDate(e.target.value)}
              className="w-full bg-[#EFE9DF]/70 border border-[rgba(31,27,22,0.14)] rounded-[8px] px-3 py-2.5 text-[#1F1B16] font-mono tabular-nums focus:outline-none focus:border-[#B8332A] focus:bg-[#FDFBF7] transition-colors"
            />
            <input
              type="time"
              value={incidentTime}
              onChange={(e) => setIncidentTime(e.target.value)}
              className="w-28 bg-[#EFE9DF]/70 border border-[rgba(31,27,22,0.14)] rounded-[8px] px-2.5 py-2.5 text-[#1F1B16] font-mono tabular-nums focus:outline-none focus:border-[#B8332A] focus:bg-[#FDFBF7] transition-colors"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="block font-medium text-[#1F1B16]">Exact location / landmark</label>
          <input
            type="text"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            placeholder="e.g. Near Platform 1 Exit, Jaipur Junction"
            className="w-full bg-[#EFE9DF]/70 border border-[rgba(31,27,22,0.14)] rounded-[8px] px-3 py-2.5 text-[#1F1B16] placeholder:text-[#6E655A] focus:outline-none focus:border-[#B8332A] focus:bg-[#FDFBF7] transition-colors"
          />
        </div>

        <div className="sm:col-span-2 lg:col-span-3 space-y-1.5">
          <label className="block font-medium text-[#1F1B16]">
            Particulars of accused / vehicle <span className="text-[#6E655A] font-normal">(number plate, description)</span>
          </label>
          <input
            type="text"
            value={accusedDetails}
            onChange={(e) => setAccusedDetails(e.target.value)}
            placeholder="e.g. Auto-rickshaw plate RJ-14-TA-1234, driver description"
            className="w-full bg-[#EFE9DF]/70 border border-[rgba(31,27,22,0.14)] rounded-[8px] px-3 py-2.5 text-[#1F1B16] placeholder:text-[#6E655A] focus:outline-none focus:border-[#B8332A] focus:bg-[#FDFBF7] transition-colors"
          />
        </div>

        <div className="sm:col-span-2 lg:col-span-3 space-y-1.5">
          <label className="block font-medium text-[#1F1B16]">Supporting evidence <span className="text-[#6E655A] font-normal">(CCTV locations, booking IDs, witnesses)</span></label>
          <input
            type="text"
            value={evidence}
            onChange={(e) => setEvidence(e.target.value)}
            placeholder="e.g. Ride booking CRN, shop CCTV facing main road, co-passenger contact"
            className="w-full bg-[#EFE9DF]/70 border border-[rgba(31,27,22,0.14)] rounded-[8px] px-3 py-2.5 text-[#1F1B16] placeholder:text-[#6E655A] focus:outline-none focus:border-[#B8332A] focus:bg-[#FDFBF7] transition-colors"
          />
        </div>

        <div className="sm:col-span-2 lg:col-span-3 space-y-1.5">
          <label className="block font-medium text-[#1F1B16]">Chronological statement of facts</label>
          <textarea
            rows={3}
            value={narrative}
            onChange={(e) => setNarrative(e.target.value)}
            placeholder="Describe the sequence cleanly with times, landmarks, and statements made..."
            className="w-full bg-[#EFE9DF]/70 border border-[rgba(31,27,22,0.14)] rounded-[8px] px-3.5 py-2.5 text-[#1F1B16] placeholder:text-[#6E655A] focus:outline-none focus:border-[#B8332A] focus:bg-[#FDFBF7] transition-colors leading-relaxed"
          />
        </div>
      </div>

      {/* Document Preview */}
      <div className="space-y-2 pt-1">
        <div className="print:hidden flex items-center justify-between text-xs text-[#5E554A]">
          <span className="font-medium">Formal document draft</span>
          <span className="font-mono text-[11px] text-[#99261E] bg-[#B8332A]/[0.08] px-2 py-0.5 rounded-[5px]">
            Section 173(1) BNSS compliant
          </span>
        </div>

        <pre className="p-5 bg-white border border-[rgba(31,27,22,0.14)] rounded-[10px] font-mono text-xs text-[#1F1B16] whitespace-pre-wrap leading-relaxed select-all overflow-x-auto max-h-96 print:max-h-none print:border-none print:p-0">
          {generateComplaintText()}
        </pre>
      </div>
    </div>
  );
}
