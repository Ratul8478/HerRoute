"use client";

import React, { useState } from "react";
import { FileText, Copy, Check, Printer, AlertCircle, RefreshCw, Send } from "lucide-react";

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
    const accused = accusedDetails.trim() || "Unidentified male individuals / vehicle details noted below";
    const story = narrative.trim() || "[State the sequence of events clearly in chronological order]";
    const ev = evidence.trim() || "CCTV footage from surrounding premises / Digital phone call records / GPS tracking log";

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

  const handleCopy = () => {
    navigator.clipboard.writeText(generateComplaintText());
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const handlePrint = () => {
    if (typeof window !== "undefined") {
      window.print();
    }
  };

  return (
    <div className="bg-[#111827] border border-gray-800 rounded-2xl p-5 shadow-xl space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-gray-800">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-1.5 rounded-lg bg-rose-950 text-rose-400 border border-rose-800">
              <FileText className="w-4 h-4" />
            </span>
            <h3 className="text-sm font-bold text-white uppercase tracking-wider">
              Zero FIR & Police Complaint Draft Assistant
            </h3>
          </div>
          <p className="text-xs text-gray-400 mt-0.5">
            Generates a legally structured formal written complaint formatted for immediate submission at any Indian police station
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleCopy}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs rounded-xl shadow-md transition cursor-pointer"
          >
            {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copied ? "Copied" : "Copy Complaint"}</span>
          </button>
          <button
            onClick={handlePrint}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-gray-800 hover:bg-gray-700 text-gray-200 font-bold text-xs rounded-xl border border-gray-700 transition cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Print / PDF</span>
          </button>
        </div>
      </div>

      {/* Form Input Fields */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5 text-xs">
        <div>
          <label className="text-gray-400 font-bold block mb-1">Your Full Name</label>
          <input
            type="text"
            value={complainantName}
            onChange={(e) => setComplainantName(e.target.value)}
            placeholder="e.g. Radhika Sharma"
            className="w-full bg-[#0a0e17] border border-gray-800 rounded-xl px-3 py-2 text-white placeholder-gray-600 focus:outline-none focus:border-rose-500"
          />
        </div>

        <div>
          <label className="text-gray-400 font-bold block mb-1">Your Mobile Number</label>
          <input
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="+91 98765 43210"
            className="w-full bg-[#0a0e17] border border-gray-800 rounded-xl px-3 py-2 text-white placeholder-gray-600 focus:outline-none focus:border-rose-500"
          />
        </div>

        <div>
          <label className="text-gray-400 font-bold block mb-1">Incident Category</label>
          <select
            value={incidentType}
            onChange={(e) => setIncidentType(e.target.value)}
            className="w-full bg-[#0a0e17] border border-gray-800 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-rose-500 cursor-pointer"
          >
            <option>Harassment / Stalking</option>
            <option>Taxi / Cab Threat or Extortion</option>
            <option>Luggage / Phone Theft in Transit</option>
            <option>Physical Assault / Molestation</option>
            <option>Cyber Harassment / Blackmail</option>
          </select>
        </div>

        <div>
          <label className="text-gray-400 font-bold block mb-1">City / State</label>
          <input
            type="text"
            value={city}
            onChange={(e) => setCity(e.target.value)}
            placeholder="e.g. Jaipur, Rajasthan"
            className="w-full bg-[#0a0e17] border border-gray-800 rounded-xl px-3 py-2 text-white placeholder-gray-600 focus:outline-none focus:border-rose-500"
          />
        </div>

        <div>
          <label className="text-gray-400 font-bold block mb-1">Incident Date & Time</label>
          <div className="flex gap-2">
            <input
              type="date"
              value={incidentDate}
              onChange={(e) => setIncidentDate(e.target.value)}
              className="w-full bg-[#0a0e17] border border-gray-800 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-rose-500"
            />
            <input
              type="time"
              value={incidentTime}
              onChange={(e) => setIncidentTime(e.target.value)}
              className="w-32 bg-[#0a0e17] border border-gray-800 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-rose-500"
            />
          </div>
        </div>

        <div>
          <label className="text-gray-400 font-bold block mb-1">Exact Location / Landmark</label>
          <input
            type="text"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            placeholder="e.g. Near Platform 1 Exit, Jaipur Junction"
            className="w-full bg-[#0a0e17] border border-gray-800 rounded-xl px-3 py-2 text-white placeholder-gray-600 focus:outline-none focus:border-rose-500"
          />
        </div>

        <div className="sm:col-span-2 lg:col-span-3">
          <label className="text-gray-400 font-bold block mb-1">
            Particulars of Accused / Vehicle (Number Plate, Physical Appearance)
          </label>
          <input
            type="text"
            value={accusedDetails}
            onChange={(e) => setAccusedDetails(e.target.value)}
            placeholder="e.g. Auto-rickshaw plate RJ-14-TA-1234, male driver approx 35 yrs old, blue striped shirt"
            className="w-full bg-[#0a0e17] border border-gray-800 rounded-xl px-3 py-2 text-white placeholder-gray-600 focus:outline-none focus:border-rose-500"
          />
        </div>

        <div className="sm:col-span-2 lg:col-span-3">
          <label className="text-gray-400 font-bold block mb-1">Chronological Facts (What Happened)</label>
          <textarea
            rows={3}
            value={narrative}
            onChange={(e) => setNarrative(e.target.value)}
            placeholder="State exactly what occurred: e.g. I booked a cab at 20:30 from station. The driver refused to start meter, took an unlit detour, verbally abused me and demanded extra cash..."
            className="w-full bg-[#0a0e17] border border-gray-800 rounded-xl px-3 py-2 text-white placeholder-gray-600 focus:outline-none focus:border-rose-500 leading-relaxed"
          />
        </div>
      </div>

      {/* Generated Formal Document Preview */}
      <div className="space-y-2">
        <div className="flex items-center justify-between text-xs font-bold text-gray-400">
          <span>Official Legal Document Preview:</span>
          <span className="text-rose-400 font-mono text-[10px]">SECTION 173(1) BNSS COMPLIANT</span>
        </div>

        <pre className="p-4 bg-[#0a0e17] border border-gray-800 rounded-xl font-mono text-xs text-gray-200 whitespace-pre-wrap leading-relaxed select-all overflow-x-auto max-h-96">
          {generateComplaintText()}
        </pre>
      </div>
    </div>
  );
}
