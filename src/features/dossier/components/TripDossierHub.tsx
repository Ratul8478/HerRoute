"use client";

import React, { useState } from "react";
import {
  Printer,
  HeartPulse,
  Building,
  Scale,
  Scissors,
  FileText,
  CreditCard,
  SlidersHorizontal,
} from "lucide-react";
import { CITY_POLICE_DIRECTORY, SAMPLE_DOSSIER } from "../data";
import type { TripDossierData } from "../types";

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
    <div className="space-y-6">
      {/* Toolbar */}
      <div className="print:hidden bg-[#FFFFFF] border border-[rgba(31,27,22,0.1)] border-t-[3px] border-t-[#0E4D52] rounded-[14px] p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4 shadow-[0_2px_6px_rgba(14,77,82,0.05)]">
        <div className="flex items-start gap-2.5">
          <span className="w-8 h-8 rounded-[8px] bg-[#E6F4F4] border border-[#0F6D72]/25 text-[#0E4D52] flex items-center justify-center shrink-0 mt-0.5">
            <FileText className="w-4 h-4" strokeWidth={1.6} />
          </span>
          <div>
            <h2 className="text-base font-medium text-[#1F1B16]">
              Pocket card &amp; dossier composer
            </h2>
            <p className="text-xs text-[#6E655A] mt-0.5">
              Customize your itinerary details, switch between wallet-fold and A4 sheet layouts, and export via browser print.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <div className="flex items-center bg-[#F5EFE6] border border-[rgba(31,27,22,0.1)] rounded-[10px] p-1 text-xs">
            <button
              type="button"
              onClick={() => setActiveView("wallet_card")}
              className={`px-3 py-1.5 rounded-[7px] font-medium transition-colors cursor-pointer flex items-center gap-1.5 ${
                activeView === "wallet_card"
                  ? "bg-[#0E4D52] text-[#FFFFFF]"
                  : "text-[#5E554A] hover:text-[#1F1B16]"
              }`}
            >
              <CreditCard className="w-3.5 h-3.5" strokeWidth={1.6} />
              <span>Pocket card</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveView("full_dossier")}
              className={`px-3 py-1.5 rounded-[7px] font-medium transition-colors cursor-pointer flex items-center gap-1.5 ${
                activeView === "full_dossier"
                  ? "bg-[#7C2D56] text-[#FFFFFF]"
                  : "text-[#5E554A] hover:text-[#1F1B16]"
              }`}
            >
              <FileText className="w-3.5 h-3.5" strokeWidth={1.6} />
              <span>Full A4 dossier</span>
            </button>
          </div>

          <button
            type="button"
            onClick={handlePrint}
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#D97706] hover:bg-[#B45309] text-[#FFFFFF] font-medium text-xs rounded-[8px] transition-colors cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5" strokeWidth={1.6} />
            <span>Print / Save PDF</span>
          </button>
        </div>
      </div>

      {/* Customizer Form */}
      <div className="print:hidden bg-[#FFFFFF] border border-[rgba(31,27,22,0.1)] border-t-[3px] border-t-[#7C2D56] rounded-[14px] p-6 space-y-5 shadow-[0_2px_6px_rgba(14,77,82,0.05)]">
        <h3 className="text-sm font-medium text-[#1F1B16] flex items-center gap-2 pb-3 border-b border-[rgba(31,27,22,0.08)]">
          <span className="w-7 h-7 rounded-[7px] bg-[#F8EAF1] text-[#7C2D56] flex items-center justify-center">
            <SlidersHorizontal className="w-3.5 h-3.5" strokeWidth={1.6} />
          </span>
          <span>Customize card &amp; police jurisdiction</span>
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-xs">
          <div className="space-y-1.5">
            <label className="block font-medium text-[#1F1B16]">Traveler name</label>
            <input
              type="text"
              value={dossier.travelerName}
              onChange={(e) => setDossier({ ...dossier, travelerName: e.target.value })}
              className="w-full px-3 py-2.5 bg-[#EFE9DF]/70 border border-[rgba(31,27,22,0.14)] rounded-[8px] text-[#1F1B16] focus:outline-none focus:border-[#B8332A] focus:bg-[#FDFBF7] transition-colors"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block font-medium text-[#1F1B16]">Destination city / region</label>
            <select
              value={selectedCityIndex}
              onChange={(e) => handleCitySelect(Number(e.target.value))}
              className="w-full px-3 py-2.5 bg-[#EFE9DF]/70 border border-[rgba(31,27,22,0.14)] rounded-[8px] text-[#1F1B16] focus:outline-none focus:border-[#B8332A] focus:bg-[#FDFBF7] transition-colors"
            >
              {CITY_POLICE_DIRECTORY.map((police, idx) => (
                <option key={police.city} value={idx}>
                  {police.city}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="block font-medium text-[#1F1B16]">Travel dates</label>
            <input
              type="text"
              value={dossier.tripDates}
              onChange={(e) => setDossier({ ...dossier, tripDates: e.target.value })}
              className="w-full px-3 py-2.5 bg-[#EFE9DF]/70 border border-[rgba(31,27,22,0.14)] rounded-[8px] text-[#1F1B16] font-mono focus:outline-none focus:border-[#B8332A] focus:bg-[#FDFBF7] transition-colors"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block font-medium text-[#1F1B16]">Blood group</label>
            <select
              value={dossier.medical.bloodGroup}
              onChange={(e) =>
                setDossier({
                  ...dossier,
                  medical: { ...dossier.medical, bloodGroup: e.target.value },
                })
              }
              className="w-full px-3 py-2.5 bg-[#EFE9DF]/70 border border-[rgba(31,27,22,0.14)] rounded-[8px] text-[#1F1B16] focus:outline-none focus:border-[#B8332A] focus:bg-[#FDFBF7] transition-colors"
            >
              <option value="A+ (Positive)">A+ (Positive)</option>
              <option value="A- (Negative)">A- (Negative)</option>
              <option value="B+ (Positive)">B+ (Positive)</option>
              <option value="B- (Negative)">B- (Negative)</option>
              <option value="AB+ (Positive)">AB+ (Positive)</option>
              <option value="AB- (Negative)">AB- (Negative)</option>
              <option value="O+ (Positive)">O+ (O Positive)</option>
              <option value="O- (Negative)">O- (O Negative)</option>
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="block font-medium text-[#1F1B16]">Allergies / conditions</label>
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
              className="w-full px-3 py-2.5 bg-[#EFE9DF]/70 border border-[rgba(31,27,22,0.14)] rounded-[8px] text-[#1F1B16] placeholder:text-[#6E655A] focus:outline-none focus:border-[#B8332A] focus:bg-[#FDFBF7] transition-colors"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block font-medium text-[#1F1B16]">Stay / hotel name</label>
            <input
              type="text"
              value={dossier.stay.propertyName}
              onChange={(e) =>
                setDossier({
                  ...dossier,
                  stay: { ...dossier.stay, propertyName: e.target.value },
                })
              }
              className="w-full px-3 py-2.5 bg-[#EFE9DF]/70 border border-[rgba(31,27,22,0.14)] rounded-[8px] text-[#1F1B16] focus:outline-none focus:border-[#B8332A] focus:bg-[#FDFBF7] transition-colors"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block font-medium text-[#1F1B16]">Stay address &amp; room</label>
            <input
              type="text"
              value={dossier.stay.address}
              onChange={(e) =>
                setDossier({
                  ...dossier,
                  stay: { ...dossier.stay, address: e.target.value },
                })
              }
              className="w-full px-3 py-2.5 bg-[#EFE9DF]/70 border border-[rgba(31,27,22,0.14)] rounded-[8px] text-[#1F1B16] focus:outline-none focus:border-[#B8332A] focus:bg-[#FDFBF7] transition-colors"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block font-medium text-[#1F1B16]">Stay landline</label>
            <input
              type="text"
              value={dossier.stay.landlinePhone}
              onChange={(e) =>
                setDossier({
                  ...dossier,
                  stay: { ...dossier.stay, landlinePhone: e.target.value },
                })
              }
              className="w-full px-3 py-2.5 bg-[#EFE9DF]/70 border border-[rgba(31,27,22,0.14)] rounded-[8px] text-[#1F1B16] font-mono focus:outline-none focus:border-[#B8332A] focus:bg-[#FDFBF7] transition-colors"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block font-medium text-[#1F1B16]">Primary trusted phone</label>
            <input
              type="text"
              value={dossier.contacts[0]?.phone || ""}
              onChange={(e) => {
                const updated = [...dossier.contacts];
                if (updated[0]) updated[0] = { ...updated[0], phone: e.target.value };
                setDossier({ ...dossier, contacts: updated });
              }}
              className="w-full px-3 py-2.5 bg-[#EFE9DF]/70 border border-[rgba(31,27,22,0.14)] rounded-[8px] text-[#1F1B16] font-mono focus:outline-none focus:border-[#B8332A] focus:bg-[#FDFBF7] transition-colors"
            />
          </div>
        </div>
      </div>

      {/* Printable Wallet Card */}
      {activeView === "wallet_card" && (
        <div className="space-y-4">
          <div className="print:hidden text-xs text-[#92400E] bg-[#B45309]/[0.08] border border-[#B45309]/25 p-3.5 rounded-[10px] flex items-center gap-2.5">
            <Scissors className="w-4 h-4 shrink-0 text-[#B45309]" strokeWidth={1.5} />
            <span>
              <strong className="font-medium text-[#1F1B16]">Wallet fold guide: </strong>
              Print at 100% scale and fold along the dashed lines into a compact four-panel emergency card for your wallet or phone sleeve.
            </span>
          </div>

          <div className="bg-white text-[#1F1B16] p-6 rounded-[14px] border border-[rgba(31,27,22,0.16)] max-w-2xl mx-auto shadow-[0_12px_32px_-16px_rgba(31,27,22,0.16)] print:max-w-none print:p-0 print:border-none print:shadow-none">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 border border-dashed border-[#6E655A] p-4 rounded-[10px] print:border-black">
              {/* Panel 1 */}
              <div className="border border-[rgba(31,27,22,0.2)] p-4 rounded-[8px] flex flex-col justify-between bg-[#F7F4EE]/50 print:bg-white print:border-black">
                <div>
                  <div className="flex items-center justify-between pb-2 border-b border-[rgba(31,27,22,0.15)] mb-2.5">
                    <span className="font-medium text-xs text-[#99261E]">
                      HerRoute &middot; India Emergency Card
                    </span>
                    <span className="text-[10px] font-mono bg-[#B8332A]/[0.1] text-[#99261E] px-1.5 py-0.5 rounded">
                      SOS 112
                    </span>
                  </div>
                  <div className="text-sm font-semibold text-[#1F1B16]">{dossier.travelerName}</div>
                  <div className="text-[11px] text-[#5E554A] font-mono tabular-nums mt-0.5">
                    {dossier.tripDestination} &middot; {dossier.tripDates}
                  </div>

                  <div className="mt-3 pt-2 border-t border-[rgba(31,27,22,0.1)] space-y-1">
                    <div className="text-[10px] font-medium text-[#6E655A]">
                      Trusted emergency contacts
                    </div>
                    {dossier.contacts.map((c, i) => (
                      <div key={i} className="text-[11px] flex items-center justify-between gap-2">
                        <span className="font-medium text-[#1F1B16] truncate">
                          {c.name} ({c.relation})
                        </span>
                        <span className="font-mono tabular-nums font-medium text-[#99261E] shrink-0">
                          {c.phone}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="mt-3 pt-1.5 border-t border-[rgba(31,27,22,0.1)] text-[10px] text-[#6E655A] text-center font-mono">
                  Panel 1 &middot; Wallet front
                </div>
              </div>

              {/* Panel 2 */}
              <div className="border border-[rgba(31,27,22,0.2)] p-4 rounded-[8px] flex flex-col justify-between bg-[#F7F4EE]/50 print:bg-white print:border-black">
                <div>
                  <div className="flex items-center justify-between pb-2 border-b border-[rgba(31,27,22,0.15)] mb-2.5">
                    <span className="font-medium text-xs text-[#15803D] inline-flex items-center gap-1">
                      <HeartPulse className="w-3.5 h-3.5" strokeWidth={1.5} /> Medical bio
                    </span>
                    <span className="font-mono font-medium text-xs text-[#99261E] bg-[#B8332A]/[0.08] px-2 py-0.5 rounded border border-[#B8332A]/25">
                      {dossier.medical.bloodGroup}
                    </span>
                  </div>

                  <div className="space-y-1.5 text-[11px]">
                    <div>
                      <span className="font-medium text-[#5E554A]">Allergies: </span>
                      <span className="text-[#1F1B16]">{dossier.medical.allergies || "None declared"}</span>
                    </div>
                    <div>
                      <span className="font-medium text-[#5E554A]">Conditions: </span>
                      <span className="text-[#1F1B16]">{dossier.medical.preExistingConditions || "None"}</span>
                    </div>
                    <div>
                      <span className="font-medium text-[#5E554A]">Medications: </span>
                      <span className="text-[#1F1B16]">{dossier.medical.emergencyMedications || "None"}</span>
                    </div>
                  </div>
                </div>

                <div className="mt-3 pt-1.5 border-t border-[rgba(31,27,22,0.1)] text-[10px] text-[#6E655A] text-center font-mono">
                  Panel 2 &middot; First-responder bio
                </div>
              </div>

              {/* Panel 3 */}
              <div className="border border-[rgba(31,27,22,0.2)] p-4 rounded-[8px] flex flex-col justify-between bg-[#F7F4EE]/50 print:bg-white print:border-black">
                <div>
                  <div className="flex items-center justify-between pb-2 border-b border-[rgba(31,27,22,0.15)] mb-2.5">
                    <span className="font-medium text-xs text-[#1F1B16] inline-flex items-center gap-1">
                      <Building className="w-3.5 h-3.5 text-[#5E554A]" strokeWidth={1.5} /> Local police &amp; stay
                    </span>
                  </div>

                  <div className="space-y-1.5 text-[11px]">
                    <div>
                      <div className="font-medium text-[#1F1B16]">{dossier.police.stationName}</div>
                      <div className="text-[10px] text-[#5E554A]">{dossier.police.address}</div>
                      <div className="font-mono tabular-nums text-[#99261E] font-medium mt-0.5">
                        Tel: {dossier.police.landlinePhone}
                      </div>
                    </div>

                    <div className="pt-1.5 border-t border-[rgba(31,27,22,0.1)]">
                      <span className="font-medium text-[#1F1B16]">Stay: </span>
                      <span className="text-[#5E554A]">
                        {dossier.stay.propertyName} (<span className="font-mono">{dossier.stay.landlinePhone}</span>)
                      </span>
                    </div>
                  </div>
                </div>

                <div className="mt-3 pt-1.5 border-t border-[rgba(31,27,22,0.1)] text-[10px] text-[#6E655A] text-center font-mono">
                  Panel 3 &middot; Police &amp; stay
                </div>
              </div>

              {/* Panel 4 */}
              <div className="border border-[rgba(31,27,22,0.2)] p-4 rounded-[8px] flex flex-col justify-between bg-[#F7F4EE]/50 print:bg-white print:border-black">
                <div>
                  <div className="flex items-center justify-between pb-2 border-b border-[rgba(31,27,22,0.15)] mb-2">
                    <span className="font-medium text-xs text-[#99261E] inline-flex items-center gap-1">
                      <Scale className="w-3.5 h-3.5" strokeWidth={1.5} /> Legal rights (BNSS 2023)
                    </span>
                  </div>

                  <div className="space-y-1 text-[10px] leading-snug text-[#1F1B16]">
                    <div>
                      <strong className="font-medium">Zero FIR (Sec 173):</strong> Mandatory filing regardless of station jurisdiction.
                    </div>
                    <div>
                      <strong className="font-medium">Night Arrest Immunity (Sec 35(4)):</strong> No female arrest sunset to sunrise.
                    </div>
                    <div>
                      <strong className="font-medium">Free Care (Sec 396):</strong> Immediate trauma care at all hospitals.
                    </div>
                    <div className="pt-1 font-mono font-medium text-[#99261E] text-[10px]">
                      NALSA 15100 &middot; NCW 7827170170 &middot; SOS 112
                    </div>
                  </div>
                </div>

                <div className="mt-2 pt-1.5 border-t border-[rgba(31,27,22,0.1)] text-[10px] text-[#6E655A] text-center font-mono">
                  Panel 4 &middot; Pocket legal notice
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Printable Full A4 Dossier */}
      {activeView === "full_dossier" && (
        <div className="bg-white text-[#1F1B16] p-8 rounded-[14px] border border-[rgba(31,27,22,0.16)] max-w-3xl mx-auto shadow-[0_12px_32px_-16px_rgba(31,27,22,0.16)] print:max-w-none print:p-0 print:border-none print:shadow-none space-y-6">
          <div className="flex items-start justify-between border-b border-[#1F1B16] pb-4 gap-4">
            <div>
              <div className="text-xs font-medium text-[#99261E]">
                HerRoute Safety Dossier
              </div>
              <h1 className="font-display text-2xl font-normal text-[#1F1B16]">
                Official Solo Trip Safety Sheet
              </h1>
              <p className="text-xs text-[#5E554A] mt-0.5">
                Printed verification sheet prepared for solo travel across India.
              </p>
            </div>
            <div className="text-right font-mono tabular-nums text-xs space-y-0.5 shrink-0">
              <div className="font-semibold text-[#1F1B16]">SOS: 112</div>
              <div className="text-[#5E554A]">Women Power: 1090</div>
              <div className="text-[#5E554A]">Railway: 139</div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 bg-[#F7F4EE]/60 p-4 rounded-[10px] border border-[rgba(31,27,22,0.12)] print:bg-white print:border-black">
            <div>
              <div className="text-[11px] font-medium text-[#6E655A]">Traveler identity</div>
              <div className="text-base font-medium text-[#1F1B16] mt-0.5">{dossier.travelerName}</div>
              <div className="text-xs text-[#5E554A] mt-1">
                Destination: <strong className="font-medium text-[#1F1B16]">{dossier.tripDestination}</strong>
              </div>
              <div className="text-xs text-[#5E554A]">
                Dates: <strong className="font-mono font-medium text-[#1F1B16]">{dossier.tripDates}</strong>
              </div>
            </div>

            <div>
              <div className="text-[11px] font-medium text-[#6E655A]">Medical emergency summary</div>
              <div className="text-sm font-mono font-medium text-[#99261E] mt-0.5">
                Blood Group: {dossier.medical.bloodGroup}
              </div>
              <div className="text-xs text-[#5E554A] mt-1">
                Allergies: {dossier.medical.allergies || "None"}
              </div>
              <div className="text-xs text-[#5E554A]">
                Conditions: {dossier.medical.preExistingConditions || "None"}
              </div>
            </div>
          </div>

          <div>
            <h3 className="text-xs font-medium text-[#1F1B16] border-b border-[rgba(31,27,22,0.15)] pb-1.5 mb-2.5">
              Primary trusted contacts
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {dossier.contacts.map((c, i) => (
                <div key={i} className="p-3 rounded-[8px] border border-[rgba(31,27,22,0.15)] bg-[#F7F4EE]/40 print:bg-white">
                  <div className="font-medium text-xs text-[#1F1B16]">
                    {c.name} ({c.relation})
                  </div>
                  <div className="font-mono tabular-nums text-sm font-medium text-[#99261E] mt-0.5">
                    {c.phone}
                  </div>
                  {c.altPhone && (
                    <div className="font-mono tabular-nums text-xs text-[#6E655A]">
                      Alt: {c.altPhone}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          <div>
            <h3 className="text-xs font-medium text-[#1F1B16] border-b border-[rgba(31,27,22,0.15)] pb-1.5 mb-2.5">
              Accommodation details
            </h3>
            <div className="p-3.5 rounded-[8px] border border-[rgba(31,27,22,0.15)] bg-[#F7F4EE]/40 print:bg-white text-xs space-y-1">
              <div className="font-medium text-sm text-[#1F1B16]">{dossier.stay.propertyName}</div>
              <div className="text-[#5E554A]">{dossier.stay.address}</div>
              <div className="font-mono tabular-nums text-[#1F1B16]">
                Desk Landline: {dossier.stay.landlinePhone} &middot; Check-In: {dossier.stay.checkInDate}
              </div>
            </div>
          </div>

          <div>
            <h3 className="text-xs font-medium text-[#1F1B16] border-b border-[rgba(31,27,22,0.15)] pb-1.5 mb-2.5">
              Local police desk &amp; statutory notice (BNSS 2023)
            </h3>
            <div className="p-3.5 rounded-[8px] border border-[rgba(31,27,22,0.15)] bg-[#F7F4EE]/40 print:bg-white text-xs space-y-2.5">
              <div>
                <div className="font-medium text-[#1F1B16]">{dossier.police.stationName}</div>
                <div className="text-[#5E554A]">{dossier.police.address}</div>
                <div className="font-mono tabular-nums text-[#1F1B16] mt-0.5">
                  Station: {dossier.police.landlinePhone} &middot; Women Desk: {dossier.police.womenHelpdeskPhone}
                </div>
              </div>

              <div className="p-3 rounded-[8px] bg-[#EFE9DF]/70 border border-[rgba(31,27,22,0.12)] text-[11px] leading-relaxed text-[#1F1B16] print:bg-white">
                <div className="font-medium mb-1">Notice to law enforcement:</div>
                <pre className="whitespace-pre-wrap font-sans">{dossier.legalRightsNotice}</pre>
              </div>
            </div>
          </div>

          <div className="text-center text-[11px] text-[#6E655A] pt-3 border-t border-[rgba(31,27,22,0.12)]">
            Generated via HerRoute &middot; Safety reference for solo women traveling in India.
          </div>
        </div>
      )}
    </div>
  );
}
