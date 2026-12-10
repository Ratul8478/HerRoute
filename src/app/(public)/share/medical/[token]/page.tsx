import type { Metadata } from "next";
import React from "react";
import { notFound } from "next/navigation";
import {
  HeartPulse,
  PhoneCall,
  AlertTriangle,
  Ambulance,
  Building,
} from "lucide-react";
import { BrandMark } from "@/components/layout/BrandMark";
import { getMedicalProfileByToken } from "@/features/medical/data";

export const metadata: Metadata = {
  title: "Emergency Medical Pass — HerRoute",
  robots: { index: false, follow: false },
};

interface MedicalSharePageProps {
  params: Promise<{ token: string }>;
}

export default async function PublicMedicalSharePage({ params }: MedicalSharePageProps) {
  const { token } = await params;
  const profile = getMedicalProfileByToken(token);

  if (!profile) {
    notFound();
  }

  return (
    <div className="min-h-screen bg-[#F5EFE6] text-[#1F1B16] pb-16">
      <div className="bg-[#0E4D52] border-b border-[#09363A] px-4 sm:px-6 py-4">
        <div className="max-w-2xl mx-auto flex flex-wrap items-center justify-between gap-3">
          <BrandMark href="/" size="sm" variant="onDark" />
          <span className="text-xs font-mono font-semibold text-[#92400E] bg-[#FEF3DC] px-2.5 py-1 rounded-full">
            Section 396 BNSS active
          </span>
        </div>
      </div>

      <div className="max-w-2xl mx-auto space-y-5 pt-6 px-4 sm:px-6">
        {/* High-Contrast Emergency Header */}
        <header className="bg-[#B8332A] border border-[#9B271F] rounded-[16px] p-6 text-[#FFFFFF] space-y-4 shadow-[0_6px_20px_rgba(184,51,42,0.2)]">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-semibold bg-[#FFFFFF]/15 px-2.5 py-1 rounded-full inline-flex items-center gap-1.5">
              <HeartPulse className="w-4 h-4" strokeWidth={1.6} />
              <span>First-responder medical pass</span>
            </span>
          </div>

          <div className="flex items-center justify-between gap-4">
            <div>
              <h1 className="font-display text-2xl sm:text-3xl font-normal tracking-[-0.02em]">
                {profile.fullName}
              </h1>
              <div className="text-xs text-[#FFFFFF]/90 mt-1">
                {profile.organDonor ? "Registered organ donor" : "Emergency patient"}
              </div>
            </div>

            <div className="bg-[#FFFFFF] text-[#B8332A] px-4 py-2.5 rounded-[12px] text-center shrink-0">
              <div className="text-[10px] font-semibold text-[#6E655A]">Blood group</div>
              <div className="text-2xl sm:text-3xl font-mono tabular-nums font-semibold leading-none mt-0.5">
                {profile.bloodGroup}
              </div>
            </div>
          </div>
        </header>

        {/* Immediate Rescue Directive */}
        {profile.rescueInstructions && (
          <div className="p-4 rounded-[12px] bg-[#FDECEC] border border-[#D9382E]/30 space-y-1.5">
            <div className="text-xs font-semibold text-[#9B271F] inline-flex items-center gap-1.5">
              <AlertTriangle className="w-4 h-4" strokeWidth={1.6} />
              <span>Immediate rescue directive</span>
            </div>
            <p className="text-sm font-medium text-[#1F1B16] leading-relaxed">
              {profile.rescueInstructions}
            </p>
          </div>
        )}

        {/* Critical Allergies */}
        <section className="bg-[#FFFFFF] border border-[rgba(31,27,22,0.09)] border-t-[3px] border-t-[#B8332A] rounded-[14px] p-5 space-y-3 shadow-[0_2px_6px_rgba(31,27,22,0.04)]">
          <h2 className="text-xs font-semibold text-[#B8332A] inline-flex items-center gap-1.5">
            <AlertTriangle className="w-4 h-4" strokeWidth={1.6} />
            <span>Documented drug &amp; severe allergies</span>
          </h2>
          {profile.allergies.length > 0 ? (
            <div className="flex flex-wrap gap-2">
              {profile.allergies.map((allergy) => (
                <span
                  key={allergy}
                  className="px-3 py-1 bg-[#FDECEC] border border-[#D9382E]/25 text-[#9B271F] rounded-[8px] text-xs font-semibold"
                >
                  {allergy}
                </span>
              ))}
            </div>
          ) : (
            <div className="text-xs text-[#6E655A]">No known drug allergies reported.</div>
          )}
          {profile.customAllergies && (
            <div className="text-xs text-[#5E554A] pt-1">
              &ldquo;{profile.customAllergies}&rdquo;
            </div>
          )}
        </section>

        {/* Conditions & Medications */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="bg-[#FFFFFF] border border-[rgba(31,27,22,0.09)] border-t-[3px] border-t-[#D97706] rounded-[14px] p-5 space-y-1.5 shadow-[0_2px_6px_rgba(31,27,22,0.04)]">
            <h3 className="text-xs font-semibold text-[#92400E]">Chronic conditions</h3>
            <div className="text-sm text-[#1F1B16] leading-relaxed">
              {profile.conditions.join(", ") || "None declared"}
            </div>
          </div>

          <div className="bg-[#FFFFFF] border border-[rgba(31,27,22,0.09)] border-t-[3px] border-t-[#2B4C8C] rounded-[14px] p-5 space-y-1.5 shadow-[0_2px_6px_rgba(31,27,22,0.04)]">
            <h3 className="text-xs font-semibold text-[#1E3A6E]">Current medications</h3>
            <div className="text-sm text-[#1F1B16] leading-relaxed">
              {profile.medications || "None declared"}
            </div>
          </div>
        </div>

        {/* Emergency Contacts */}
        <section className="bg-[#FFFFFF] border border-[rgba(31,27,22,0.09)] border-t-[3px] border-t-[#0E4D52] rounded-[14px] p-5 space-y-3 shadow-[0_2px_6px_rgba(31,27,22,0.04)]">
          <h3 className="text-xs font-semibold text-[#0E4D52]">
            In case of emergency (ICE) &middot; Tap to call
          </h3>
          <div className="space-y-2.5">
            {profile.contacts.map((contact, i) => (
              <div
                key={i}
                className="p-3.5 rounded-[10px] bg-[#FAF7F2] border border-[rgba(31,27,22,0.08)] flex items-center justify-between gap-3"
              >
                <div>
                  <div className="font-semibold text-sm text-[#1F1B16]">{contact.name}</div>
                  <div className="text-xs text-[#6E655A]">{contact.relation}</div>
                </div>
                <a
                  href={`tel:${contact.phone.replace(/[^0-9+]/g, "")}`}
                  className="px-3.5 py-2 bg-[#B8332A] hover:bg-[#9B271F] text-[#FFFFFF] font-mono tabular-nums font-semibold text-xs rounded-[8px] transition-colors inline-flex items-center gap-1.5 shrink-0"
                >
                  <PhoneCall className="w-3.5 h-3.5" strokeWidth={1.6} />
                  <span>{contact.phone}</span>
                </a>
              </div>
            ))}
          </div>
        </section>

        {/* Health Insurance */}
        {profile.insurancePolicyNumber && (
          <section className="bg-[#FFFFFF] border border-[rgba(31,27,22,0.09)] border-t-[3px] border-t-[#15803D] rounded-[14px] p-5 space-y-2 text-xs shadow-[0_2px_6px_rgba(31,27,22,0.04)]">
            <h3 className="font-semibold text-[#115E31]">
              Health insurance &amp; cashless TPA
            </h3>
            <div className="flex items-center justify-between font-mono tabular-nums pt-1 text-[#1F1B16]">
              <span className="text-[#5E554A] font-sans">Policy number:</span>
              <strong className="font-semibold">{profile.insurancePolicyNumber}</strong>
            </div>
            {profile.insuranceTpaPhone && (
              <div className="flex items-center justify-between font-mono tabular-nums text-[#1F1B16]">
                <span className="text-[#5E554A] font-sans">TPA desk:</span>
                <a
                  href={`tel:${profile.insuranceTpaPhone.replace(/[^0-9+*#-]/g, "")}`}
                  className="text-[#0E4D52] underline font-semibold"
                >
                  {profile.insuranceTpaPhone}
                </a>
              </div>
            )}
          </section>
        )}

        {/* BNSS Mandate */}
        <section className="p-5 rounded-[14px] bg-[#EAEFFA] border border-[#2B4C8C]/20 space-y-2.5 text-xs leading-relaxed text-[#1E3A6E]">
          <div className="font-semibold text-[#1E3A6E] inline-flex items-center gap-2 text-sm">
            <Building className="w-4 h-4 text-[#2B4C8C]" strokeWidth={1.6} />
            <span>Statutory hospital stabilization mandate (Section 396 BNSS 2023)</span>
          </div>
          <p>
            Under <strong className="font-semibold text-[#1F1B16]">Section 396 of the Bharatiya Nagarik Suraksha Sanhita (BNSS) 2023</strong>, public and private hospitals across India must provide immediate free first-aid and trauma stabilization without requiring advance payment, police clearance, or registration formalities.
          </p>
          <div className="pt-2 border-t border-[#2B4C8C]/15 text-[11px] text-[#1E3A6E]/85">
            <strong className="font-semibold text-[#1F1B16]">Good Samaritan protection:</strong> Bystanders assisting injured travelers are legally shielded under Section 134A of the Motor Vehicles Act.
          </div>
        </section>

        {/* Fast Dialers */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
          <a
            href="tel:108"
            className="min-h-[48px] p-3.5 bg-[#B8332A] hover:bg-[#9B271F] text-[#FFFFFF] rounded-[10px] text-center font-semibold text-xs transition-colors flex items-center justify-center gap-2"
          >
            <Ambulance className="w-4 h-4" strokeWidth={1.6} />
            <span className="font-mono tabular-nums">Call 108 Ambulance</span>
          </a>
          <a
            href="tel:112"
            className="min-h-[48px] p-3.5 bg-[#0E4D52] hover:bg-[#09363A] text-[#FFFFFF] rounded-[10px] text-center font-semibold text-xs transition-colors flex items-center justify-center gap-2"
          >
            <PhoneCall className="w-4 h-4" strokeWidth={1.6} />
            <span className="font-mono tabular-nums">Call 112 Police</span>
          </a>
        </div>
      </div>
    </div>
  );
}
