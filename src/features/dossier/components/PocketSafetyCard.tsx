"use client";

import React from "react";
import { buildDossierQrPayload, deriveSafetyCardId } from "../data";
import type { TripDossierData } from "../types";
import { QrCodeMatrix } from "./QrCodeMatrix";

interface PocketSafetyCardProps {
  dossier: TripDossierData;
}

function getInitials(name: string): string {
  const parts = name
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return "SH";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function PocketSafetyCard({ dossier }: PocketSafetyCardProps) {
  const cardId = deriveSafetyCardId(dossier);
  const qrPayload = buildDossierQrPayload(dossier);
  const activeContacts = dossier.contacts.filter(
    (c) => c.name.trim() || c.phone.trim(),
  );
  const medicalNotes = [
    dossier.medical.preExistingConditions.trim(),
    dossier.medical.emergencyMedications.trim(),
  ]
    .filter(Boolean)
    .join(" · ");

  return (
    <article
      aria-label="SafeHer Digital Travel Safety Card"
      className="w-full max-w-[540px] mx-auto min-h-[220px] sm:min-h-[340px] sm:aspect-[85.6/53.98] bg-[#FFFDF9] text-[#1F1B16] rounded-[14px] border border-[rgba(14,77,82,0.32)] shadow-[0_14px_34px_-12px_rgba(14,77,82,0.22)] flex flex-col justify-between print:w-[136mm] print:min-h-[85.6mm] print:aspect-[85.6/53.98] print:border-black print:shadow-none print:break-inside-avoid print:bg-white"
    >
      {/* Header Strip */}
      <div className="bg-[#0E4D52] text-[#FFFFFF] px-3.5 py-2.5 rounded-t-[13px] flex flex-wrap items-center justify-between gap-2 print:bg-white print:text-[#1F1B16] print:border-b print:border-black">
        <div className="min-w-0">
          <div className="text-xs font-semibold tracking-wide leading-tight">
            SafeHer &middot; Digital Travel Safety Card
          </div>
          <div className="text-[10px] text-[#D7F2EE] print:text-[#475569] leading-tight mt-0.5">
            Personal Emergency ID &middot; Not a PAN / Govt Card
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <span className="text-[10px] font-mono font-semibold bg-[#D9382E] text-[#FFFFFF] px-2 py-0.5 rounded-[5px] print:bg-white print:text-[#1F1B16] print:border print:border-black">
            SOS 112
          </span>
          <span className="text-[10px] font-mono font-semibold bg-[#FFFFFF]/15 text-[#FFFFFF] border border-[#FFFFFF]/30 px-2 py-0.5 rounded-[5px] tabular-nums print:bg-white print:text-[#1F1B16] print:border-black">
            {cardId}
          </span>
        </div>
      </div>

      {/* Card Body */}
      <div className="p-3.5 space-y-2.5 flex-1 flex flex-col justify-between">
        {/* Upper Band: Photo + Blood Group | Identity + Medical | QR */}
        <div className="flex flex-col sm:flex-row sm:items-start gap-3">
          {/* Left: Photo + Blood Group */}
          <div className="flex sm:flex-col items-center sm:items-start gap-2.5 sm:gap-1.5 shrink-0">
            <div className="w-14 h-16 sm:w-16 sm:h-20 rounded-[8px] border border-[rgba(31,27,22,0.2)] bg-[#F5EFE6] flex items-center justify-center shrink-0 print:bg-white print:border-black">
              {dossier.photoDataUrl ? (
                /* eslint-disable-next-line @next/next/no-img-element -- traveler photo is a user-provided data URL; next/image cannot optimize it */
                <img
                  src={dossier.photoDataUrl}
                  alt={`${dossier.travelerName.trim() || "Traveler"} portrait`}
                  className="w-full h-full object-cover rounded-[7px]"
                />
              ) : (
                <div
                  aria-label="No traveler photo provided"
                  className="w-full h-full rounded-[7px] bg-[#E6F4F4] text-[#0E4D52] flex flex-col items-center justify-center print:bg-white print:text-[#1F1B16]"
                >
                  <span className="text-sm font-semibold tracking-wide">
                    {getInitials(dossier.travelerName)}
                  </span>
                  <span className="text-[8px] font-mono uppercase text-[#5E554A]">
                    ID
                  </span>
                </div>
              )}
            </div>

            <div className="px-2 py-0.5 rounded-[5px] bg-[#FDECEC] border border-[#B8332A]/35 text-[#99261E] font-mono text-[10px] font-semibold tabular-nums print:bg-white print:text-[#1F1B16] print:border print:border-black">
              {dossier.medical.bloodGroup}
            </div>
          </div>

          {/* Center: Identity & Medical */}
          <div className="flex-1 min-w-0 break-words space-y-1">
            <div>
              <div className="text-[10px] uppercase tracking-wider text-[#6E655A] font-medium">
                Traveler
              </div>
              <div className="text-sm sm:text-base font-semibold text-[#1F1B16] leading-snug break-words">
                {dossier.travelerName}
              </div>
            </div>

            <div className="text-[11px] text-[#3E372F] leading-snug break-words">
              <span className="font-medium text-[#1F1B16]">
                {dossier.tripDestination}
              </span>
              <span className="text-[#6E655A]"> &middot; </span>
              <span className="font-mono text-[10px] tabular-nums">
                {dossier.tripDates}
              </span>
            </div>

            <div className="pt-1 border-t border-[rgba(31,27,22,0.1)] text-[10px] leading-snug space-y-0.5">
              <div className="break-words">
                <span className="font-semibold text-[#5E554A]">Allergies: </span>
                <span className="text-[#1F1B16]">
                  {dossier.medical.allergies.trim() || "None declared"}
                </span>
              </div>
              <div className="break-words">
                <span className="font-semibold text-[#5E554A]">Medical: </span>
                <span className="text-[#1F1B16]">{medicalNotes || "None"}</span>
              </div>
            </div>
          </div>

          {/* Right: Scannable QR */}
          <div className="flex sm:flex-col items-center justify-start sm:items-center gap-2 sm:gap-1 shrink-0">
            <div className="p-1.5 rounded-[8px] border border-[rgba(31,27,22,0.18)] bg-white print:border-black">
              <QrCodeMatrix
                value={qrPayload}
                size={88}
                label={`Safety card QR code for ${dossier.travelerName.trim() || "traveler"}`}
              />
            </div>
            <span className="text-[9px] font-mono uppercase tracking-wide text-[#5E554A]">
              Scan QR
            </span>
          </div>
        </div>

        {/* Lower 2-Column Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-2 border-t border-[rgba(31,27,22,0.12)] text-[10px] leading-snug">
          {/* Column 1: Hotel / Stay */}
          <div className="min-w-0 break-words bg-[#F7F4EE]/70 rounded-[8px] p-2 border border-[rgba(31,27,22,0.1)] space-y-0.5 print:bg-white print:border-black">
            <div className="text-[9px] font-semibold uppercase tracking-wider text-[#0E4D52] print:text-[#1F1B16]">
              Hotel / Stay
            </div>
            <div className="font-semibold text-[#1F1B16] break-words">
              {dossier.stay.propertyName}
            </div>
            <div className="text-[#475569] break-words">
              {dossier.stay.address}
            </div>
            {dossier.stay.roomNumber?.trim() && (
              <div className="text-[#1F1B16] font-mono">
                Room: {dossier.stay.roomNumber.trim()}
              </div>
            )}
            {dossier.stay.checkInDate.trim() && (
              <div className="text-[#475569]">
                Check-In: {dossier.stay.checkInDate.trim()}
              </div>
            )}
            <div className="font-mono tabular-nums text-[#99261E] font-medium print:text-[#1F1B16]">
              Tel: {dossier.stay.landlinePhone}
            </div>
          </div>

          {/* Column 2: Emergency Contacts & Local Police */}
          <div className="min-w-0 break-words bg-[#F7F4EE]/70 rounded-[8px] p-2 border border-[rgba(31,27,22,0.1)] space-y-1 print:bg-white print:border-black">
            <div>
              <div className="text-[9px] font-semibold uppercase tracking-wider text-[#7C2D56] print:text-[#1F1B16]">
                Emergency Contacts
              </div>
              {activeContacts.map((c, idx) => {
                const contactName = c.name.trim() || "Contact";
                const contactRelation = c.relation.trim();
                return (
                  <div key={idx} className="break-words">
                    <span className="font-medium text-[#1F1B16]">
                      {contactRelation
                        ? `${contactName} (${contactRelation})`
                        : contactName}
                    </span>
                    {c.phone.trim() && (
                      <span className="font-mono tabular-nums text-[#99261E] font-medium ml-1 print:text-[#1F1B16]">
                        {c.phone.trim()}
                      </span>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="pt-1 border-t border-[rgba(31,27,22,0.1)]">
              <div className="text-[9px] font-semibold uppercase tracking-wider text-[#0E4D52] print:text-[#1F1B16]">
                Local Police
              </div>
              <div className="font-medium text-[#1F1B16] break-words">
                {dossier.police.stationName}
              </div>
              <div className="font-mono tabular-nums text-[#475569]">
                {dossier.police.landlinePhone.trim() && (
                  <span>Tel: {dossier.police.landlinePhone.trim()}</span>
                )}
                {dossier.police.landlinePhone.trim() &&
                  dossier.police.womenHelpdeskPhone.trim() && <span> &middot; </span>}
                {dossier.police.womenHelpdeskPhone.trim() && (
                  <span className="text-[#99261E] font-medium print:text-[#1F1B16]">
                    Help: {dossier.police.womenHelpdeskPhone.trim()}
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Footer Strip */}
      <div className="px-3.5 py-1.5 bg-[#EFE9DF]/80 border-t border-[rgba(31,27,22,0.12)] rounded-b-[13px] text-[9px] font-mono text-center text-[#475569] tracking-wide print:bg-white print:text-[#1F1B16] print:border-black">
        NOT A PAN CARD &middot; FOR PERSONAL TRAVEL SAFETY &amp; FIRST-RESPONDER USE ONLY &middot; 112 / 1090
      </div>
    </article>
  );
}
