"use client";

import React, { useState } from "react";
import {
  Printer,
  Shield,
  PhoneCall,
  HeartPulse,
  Building,
  Scale,
  Sparkles,
  Scissors,
  CheckCircle2,
  FileText,
  User,
  CreditCard,
  AlertTriangle,
} from "lucide-react";
import { CITY_POLICE_DIRECTORY, SAMPLE_DOSSIER, BNSS_LEGAL_RIGHTS_SUMMARY } from "../data";
import type { TripDossierData, CityPoliceContact } from "../types";

export function TripDossierHub() {
  const [dossier, setDossier] = useState<TripDossierData>(SAMPLE_DOSSIER);
  const [activeView, setActiveView] = useState<"wallet_card" | "full_dossier">("wallet_card");
  const [selectedCityIndex, setSelectedCityIndex] = useState(0);

  const handleCitySelect = (index: number) => {
    setSelectedCityIndex(index);
    const selectedPolice = CITY_POLICE_DIRECTORY[index];
    setDossier((prev) => ({
      ...prev,
      tripDestination: selectedPolice.city,
      police: selectedPolice,
    }));
  };

  const handlePrint = () => {
    if (typeof window !== "undefined") {
      window.print();
    }
  };

  return (
    <div className="space-y-8">
      {/* 1. Header Toolbar (Hidden during print) */}
      <div className="print:hidden bg-[#111827] border border-gray-800 rounded-2xl p-5 shadow-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-base font-bold text-white flex items-center gap-2">
            <FileText className="w-5 h-5 text-rose-500" />
            Trip Dossier & Pocket Safety Card Studio
          </h2>
          <p className="text-xs text-gray-400 mt-0.5">
            Customize and print your emergency cards. Carry a physical copy in your wallet or pocket for areas with no battery or cellular coverage.
          </p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          {/* Format Switcher */}
          <div className="flex items-center bg-gray-900 border border-gray-800 rounded-xl p-1 text-xs">
            <button
              type="button"
              onClick={() => setActiveView("wallet_card")}
              className={`px-3 py-1.5 rounded-lg font-bold transition cursor-pointer flex items-center gap-1.5 ${
                activeView === "wallet_card"
                  ? "bg-rose-700 text-white shadow-md"
                  : "text-gray-400 hover:text-white"
              }`}
            >
              <CreditCard className="w-3.5 h-3.5" />
              <span>Pocket Card (Foldable)</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveView("full_dossier")}
              className={`px-3 py-1.5 rounded-lg font-bold transition cursor-pointer flex items-center gap-1.5 ${
                activeView === "full_dossier"
                  ? "bg-rose-700 text-white shadow-md"
                  : "text-gray-400 hover:text-white"
              }`}
            >
              <FileText className="w-3.5 h-3.5" />
              <span>Full A4 Dossier</span>
            </button>
          </div>

          {/* Trigger Print / Save PDF */}
          <button
            type="button"
            onClick={handlePrint}
            className="flex items-center gap-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl shadow-lg shadow-emerald-950 transition cursor-pointer"
          >
            <Printer className="w-4 h-4" />
            <span>Print / Save PDF</span>
          </button>
        </div>
      </div>

      {/* 2. Customizer Form (Hidden during print) */}
      <div className="print:hidden bg-[#111827] border border-gray-800 rounded-2xl p-6 shadow-xl space-y-5">
        <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2 pb-3 border-b border-gray-800">
          <Sparkles className="w-4 h-4 text-rose-400" />
          Customize Your Safety Card & Legal Reference
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-xs">
          {/* Traveler Name */}
          <div className="space-y-1">
            <label className="font-semibold text-gray-300">Traveler Name</label>
            <input
              type="text"
              value={dossier.travelerName}
              onChange={(e) => setDossier({ ...dossier, travelerName: e.target.value })}
              className="w-full px-3 py-2 bg-gray-900 border border-gray-800 rounded-xl text-white focus:outline-none focus:border-rose-500"
            />
          </div>

          {/* Destination & Police Station Selector */}
          <div className="space-y-1">
            <label className="font-semibold text-gray-300">Destination City / Region</label>
            <select
              value={selectedCityIndex}
              onChange={(e) => handleCitySelect(Number(e.target.value))}
              className="w-full px-3 py-2 bg-gray-900 border border-gray-800 rounded-xl text-white focus:outline-none focus:border-rose-500"
            >
              {CITY_POLICE_DIRECTORY.map((police, idx) => (
                <option key={police.city} value={idx}>
                  {police.city}
                </option>
              ))}
            </select>
          </div>

          {/* Trip Dates */}
          <div className="space-y-1">
            <label className="font-semibold text-gray-300">Travel Dates</label>
            <input
              type="text"
              value={dossier.tripDates}
              onChange={(e) => setDossier({ ...dossier, tripDates: e.target.value })}
              className="w-full px-3 py-2 bg-gray-900 border border-gray-800 rounded-xl text-white focus:outline-none focus:border-rose-500"
            />
          </div>

          {/* Blood Group */}
          <div className="space-y-1">
            <label className="font-semibold text-gray-300">Blood Group</label>
            <select
              value={dossier.medical.bloodGroup}
              onChange={(e) =>
                setDossier({
                  ...dossier,
                  medical: { ...dossier.medical, bloodGroup: e.target.value },
                })
              }
              className="w-full px-3 py-2 bg-gray-900 border border-gray-800 rounded-xl text-white focus:outline-none focus:border-rose-500"
            >
              <option value="A+ (Positive)">A+ (Positive)</option>
              <option value="A- (Negative)">A- (Negative)</option>
              <option value="B+ (Positive)">B+ (Positive)</option>
              <option value="B- (Negative)">B- (Negative)</option>
              <option value="AB+ (Positive)">AB+ (Positive)</option>
              <option value="AB- (Negative)">AB- (Negative)</option>
              <option value="O+ (Positive)">O+ (Positive)</option>
              <option value="O- (Negative)">O- (Negative)</option>
            </select>
          </div>

          {/* Allergies / Medical Notes */}
          <div className="space-y-1">
            <label className="font-semibold text-gray-300">Allergies / Critical Conditions</label>
            <input
              type="text"
              value={dossier.medical.allergies}
              onChange={(e) =>
                setDossier({
                  ...dossier,
                  medical: { ...dossier.medical, allergies: e.target.value },
                })
              }
              placeholder="e.g. Penicillin, Asthma inhaler"
              className="w-full px-3 py-2 bg-gray-900 border border-gray-800 rounded-xl text-white focus:outline-none focus:border-rose-500"
            />
          </div>

          {/* Stay / Hotel Name */}
          <div className="space-y-1">
            <label className="font-semibold text-gray-300">Hotel / Stay Name</label>
            <input
              type="text"
              value={dossier.stay.propertyName}
              onChange={(e) =>
                setDossier({
                  ...dossier,
                  stay: { ...dossier.stay, propertyName: e.target.value },
                })
              }
              className="w-full px-3 py-2 bg-gray-900 border border-gray-800 rounded-xl text-white focus:outline-none focus:border-rose-500"
            />
          </div>

          {/* Stay Address */}
          <div className="space-y-1">
            <label className="font-semibold text-gray-300">Stay Address & Room</label>
            <input
              type="text"
              value={dossier.stay.address}
              onChange={(e) =>
                setDossier({
                  ...dossier,
                  stay: { ...dossier.stay, address: e.target.value },
                })
              }
              className="w-full px-3 py-2 bg-gray-900 border border-gray-800 rounded-xl text-white focus:outline-none focus:border-rose-500"
            />
          </div>

          {/* Hotel Landline */}
          <div className="space-y-1">
            <label className="font-semibold text-gray-300">Stay Landline Number</label>
            <input
              type="text"
              value={dossier.stay.landlinePhone}
              onChange={(e) =>
                setDossier({
                  ...dossier,
                  stay: { ...dossier.stay, landlinePhone: e.target.value },
                })
              }
              className="w-full px-3 py-2 bg-gray-900 border border-gray-800 rounded-xl text-white focus:outline-none focus:border-rose-500"
            />
          </div>

          {/* Primary Contact */}
          <div className="space-y-1">
            <label className="font-semibold text-gray-300">Primary Trusted Contact (Phone)</label>
            <input
              type="text"
              value={dossier.contacts[0]?.phone || ""}
              onChange={(e) => {
                const updated = [...dossier.contacts];
                if (updated[0]) updated[0].phone = e.target.value;
                setDossier({ ...dossier, contacts: updated });
              }}
              className="w-full px-3 py-2 bg-gray-900 border border-gray-800 rounded-xl text-white focus:outline-none focus:border-rose-500"
            />
          </div>
        </div>
      </div>

      {/* 3. PRINTABLE CANVAS: Wallet Card View */}
      {activeView === "wallet_card" && (
        <div className="space-y-4">
          <div className="print:hidden text-xs text-amber-300 bg-amber-950/40 border border-amber-800/60 p-3 rounded-xl flex items-center gap-2">
            <Scissors className="w-4 h-4 shrink-0 text-amber-400" />
            <span>
              <strong>Wallet Print Preview:</strong> Fold along the dashed lines to create a durable, 4-panel credit-card sized safety card that fits inside your wallet, phone case, or travel pouch.
            </span>
          </div>

          {/* Printable 4-Panel Grid Container */}
          <div className="bg-white text-gray-900 p-6 rounded-2xl shadow-2xl border border-gray-300 max-w-2xl mx-auto print:max-w-none print:p-0 print:border-none print:shadow-none">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 border-2 border-dashed border-gray-400 p-4 rounded-xl print:border-dashed print:border-black">
              {/* Panel 1: Front Identity & Emergency Contacts */}
              <div className="border border-gray-300 p-4 rounded-lg flex flex-col justify-between bg-gray-50/50 print:bg-white print:border-black">
                <div>
                  <div className="flex items-center justify-between pb-2 border-b border-gray-300 mb-2">
                    <span className="font-black text-xs uppercase tracking-wider text-rose-700">
                      HerRoute · India Emergency Card
                    </span>
                    <span className="text-[10px] font-bold bg-rose-100 text-rose-800 px-1.5 py-0.5 rounded">
                      SOS 112
                    </span>
                  </div>
                  <div className="text-sm font-extrabold text-black">{dossier.travelerName}</div>
                  <div className="text-[11px] text-gray-600 font-medium">
                    {dossier.tripDestination} · {dossier.tripDates}
                  </div>

                  <div className="mt-3 pt-2 border-t border-gray-200 space-y-1">
                    <div className="text-[10px] uppercase font-bold text-gray-500">
                      Trusted Emergency Contacts
                    </div>
                    {dossier.contacts.map((c, i) => (
                      <div key={i} className="text-[11px] flex items-center justify-between font-mono">
                        <span className="font-semibold text-black">{c.name} ({c.relation}):</span>
                        <span className="font-bold text-rose-800">{c.phone}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="mt-3 pt-1 border-t border-gray-200 text-[9px] text-gray-500 text-center font-bold">
                  Panel 1: Wallet Front
                </div>
              </div>

              {/* Panel 2: Medical Emergency Bio */}
              <div className="border border-gray-300 p-4 rounded-lg flex flex-col justify-between bg-gray-50/50 print:bg-white print:border-black">
                <div>
                  <div className="flex items-center justify-between pb-2 border-b border-gray-300 mb-2">
                    <span className="font-bold text-xs uppercase tracking-wider text-emerald-800 flex items-center gap-1">
                      <HeartPulse className="w-3.5 h-3.5" /> Medical Bio
                    </span>
                    <span className="font-black text-xs text-rose-700 bg-rose-50 px-2 py-0.5 rounded border border-rose-300">
                      {dossier.medical.bloodGroup}
                    </span>
                  </div>

                  <div className="space-y-1.5 text-[11px]">
                    <div>
                      <span className="font-bold text-gray-700">Allergies: </span>
                      <span className="text-black">{dossier.medical.allergies || "None declared"}</span>
                    </div>
                    <div>
                      <span className="font-bold text-gray-700">Conditions: </span>
                      <span className="text-black">{dossier.medical.preExistingConditions || "None"}</span>
                    </div>
                    <div>
                      <span className="font-bold text-gray-700">Medications: </span>
                      <span className="text-black">{dossier.medical.emergencyMedications || "None"}</span>
                    </div>
                  </div>
                </div>

                <div className="mt-3 pt-1 border-t border-gray-200 text-[9px] text-gray-500 text-center font-bold">
                  Panel 2: First-Responder Bio
                </div>
              </div>

              {/* Panel 3: Local Police & Stay Reference */}
              <div className="border border-gray-300 p-4 rounded-lg flex flex-col justify-between bg-gray-50/50 print:bg-white print:border-black">
                <div>
                  <div className="flex items-center justify-between pb-2 border-b border-gray-300 mb-2">
                    <span className="font-bold text-xs uppercase tracking-wider text-indigo-800 flex items-center gap-1">
                      <Building className="w-3.5 h-3.5" /> Local Police & Stay
                    </span>
                  </div>

                  <div className="space-y-1.5 text-[11px]">
                    <div>
                      <div className="font-bold text-black">{dossier.police.stationName}</div>
                      <div className="text-[10px] text-gray-600">{dossier.police.address}</div>
                      <div className="font-mono text-indigo-900 font-bold">
                        Phone: {dossier.police.landlinePhone}
                      </div>
                    </div>

                    <div className="pt-1.5 border-t border-gray-200">
                      <span className="font-bold text-black">Stay: </span>
                      <span className="text-gray-800">{dossier.stay.propertyName} ({dossier.stay.landlinePhone})</span>
                    </div>
                  </div>
                </div>

                <div className="mt-3 pt-1 border-t border-gray-200 text-[9px] text-gray-500 text-center font-bold">
                  Panel 3: Law Enforcement & Stay
                </div>
              </div>

              {/* Panel 4: Legal Rights & BNSS Directives */}
              <div className="border border-gray-300 p-4 rounded-lg flex flex-col justify-between bg-gray-50/50 print:bg-white print:border-black">
                <div>
                  <div className="flex items-center justify-between pb-1.5 border-b border-gray-300 mb-1.5">
                    <span className="font-bold text-xs uppercase tracking-wider text-rose-800 flex items-center gap-1">
                      <Scale className="w-3.5 h-3.5" /> Legal Rights (BNSS 2023)
                    </span>
                  </div>

                  <div className="space-y-1 text-[9.5px] leading-tight text-gray-800">
                    <div>
                      <strong>• Zero FIR (Sec 173):</strong> Mandatory registration regardless of jurisdiction.
                    </div>
                    <div>
                      <strong>• Night Arrest Immunity (Sec 35(4)):</strong> No woman arrested sunset to sunrise.
                    </div>
                    <div>
                      <strong>• Free Medical Aid (Sec 396):</strong> Immediate treatment in all hospitals.
                    </div>
                    <div className="pt-1 font-mono font-bold text-rose-800 text-[10px]">
                      NALSA: 15100 | NCW: 7827170170 | POLICE: 112
                    </div>
                  </div>
                </div>

                <div className="mt-2 pt-1 border-t border-gray-200 text-[9px] text-gray-500 text-center font-bold">
                  Panel 4: Pocket Legal Armor
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 4. PRINTABLE CANVAS: Full A4 Dossier View */}
      {activeView === "full_dossier" && (
        <div className="bg-white text-gray-950 p-8 rounded-2xl shadow-2xl border border-gray-300 max-w-3xl mx-auto print:max-w-none print:p-0 print:border-none print:shadow-none space-y-6">
          {/* Header */}
          <div className="flex items-center justify-between border-b-2 border-black pb-4">
            <div>
              <div className="text-xs font-black uppercase tracking-widest text-rose-800">
                HerRoute Safe Travel Platform
              </div>
              <h1 className="text-2xl font-black text-black">Official Solo Trip Safety Dossier</h1>
              <p className="text-xs text-gray-600 mt-0.5">
                Physical emergency verification sheet prepared for solo travel in India.
              </p>
            </div>
            <div className="text-right">
              <div className="text-xs font-bold text-black font-mono">NATIONAL SOS: 112</div>
              <div className="text-[11px] text-gray-600 font-mono">Women Power: 1090</div>
              <div className="text-[11px] text-gray-600 font-mono">Railway: 139</div>
            </div>
          </div>

          {/* Traveler & Itinerary Grid */}
          <div className="grid grid-cols-2 gap-6 bg-gray-50 p-4 rounded-xl border border-gray-200 print:bg-white print:border-black">
            <div>
              <div className="text-[10px] font-bold uppercase text-gray-500">Traveler Identity</div>
              <div className="text-base font-extrabold text-black">{dossier.travelerName}</div>
              <div className="text-xs text-gray-700 mt-1">
                Destination: <strong>{dossier.tripDestination}</strong>
              </div>
              <div className="text-xs text-gray-700">
                Dates: <strong>{dossier.tripDates}</strong>
              </div>
            </div>

            <div>
              <div className="text-[10px] font-bold uppercase text-gray-500">Medical Emergency Summary</div>
              <div className="text-sm font-bold text-rose-800">Blood Group: {dossier.medical.bloodGroup}</div>
              <div className="text-xs text-gray-700 mt-1">Allergies: {dossier.medical.allergies || "None"}</div>
              <div className="text-xs text-gray-700">Conditions: {dossier.medical.preExistingConditions || "None"}</div>
            </div>
          </div>

          {/* Trusted Contacts */}
          <div>
            <h3 className="text-xs font-black uppercase tracking-wider text-black border-b border-gray-300 pb-1 mb-2">
              Primary Trusted Contacts
            </h3>
            <div className="grid grid-cols-2 gap-4">
              {dossier.contacts.map((c, i) => (
                <div key={i} className="p-3 rounded-lg border border-gray-300 bg-gray-50/50 print:bg-white">
                  <div className="font-bold text-xs text-black">{c.name} ({c.relation})</div>
                  <div className="font-mono text-sm font-bold text-rose-800 mt-0.5">{c.phone}</div>
                  {c.altPhone && <div className="font-mono text-xs text-gray-600">Alt: {c.altPhone}</div>}
                </div>
              ))}
            </div>
          </div>

          {/* Accommodation Details */}
          <div>
            <h3 className="text-xs font-black uppercase tracking-wider text-black border-b border-gray-300 pb-1 mb-2">
              Verified Accommodation Details
            </h3>
            <div className="p-3 rounded-lg border border-gray-300 bg-gray-50/50 print:bg-white text-xs space-y-1">
              <div className="font-bold text-sm text-black">{dossier.stay.propertyName}</div>
              <div className="text-gray-700">{dossier.stay.address}</div>
              <div className="font-mono text-gray-800">
                Front Desk Landline: <strong>{dossier.stay.landlinePhone}</strong> | Check-In: {dossier.stay.checkInDate}
              </div>
            </div>
          </div>

          {/* Local Police Station & Legal Notice */}
          <div>
            <h3 className="text-xs font-black uppercase tracking-wider text-black border-b border-gray-300 pb-1 mb-2">
              Local Police Station & Statutory Legal Rights (BNSS 2023)
            </h3>
            <div className="p-3.5 rounded-lg border border-gray-300 bg-gray-50/50 print:bg-white text-xs space-y-2">
              <div>
                <div className="font-bold text-black">{dossier.police.stationName}</div>
                <div className="text-gray-700">{dossier.police.address}</div>
                <div className="font-mono text-black font-semibold mt-0.5">
                  Station Phone: {dossier.police.landlinePhone} | Women Desk: {dossier.police.womenHelpdeskPhone}
                </div>
              </div>

              <div className="p-3 rounded-lg bg-gray-100 border border-gray-300 text-[11px] leading-relaxed text-gray-800 print:bg-white">
                <div className="font-bold text-black uppercase mb-1">Notice to Law Enforcement:</div>
                <pre className="whitespace-pre-wrap font-sans">{dossier.legalRightsNotice}</pre>
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="text-center text-[10px] text-gray-500 pt-4 border-t border-gray-300">
            Document generated by HerRoute Platform · Dedicated to the safety of solo female travelers across India.
          </div>
        </div>
      )}
    </div>
  );
}
