import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  HeartPulse,
  PhoneCall,
  AlertTriangle,
  ShieldCheck,
  Ambulance,
  User,
  Building,
  CheckCircle2,
} from "lucide-react";
import { getMedicalProfileByToken, GOOD_SAMARITAN_LAW } from "@/features/medical/data";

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
    <div className="min-h-screen bg-[#090D16] text-white p-4 sm:p-6 pb-20">
      <div className="max-w-2xl mx-auto space-y-6">
        {/* Urgent Emergency Header */}
        <div className="bg-gradient-to-r from-red-700 via-rose-700 to-red-800 rounded-3xl p-6 shadow-2xl text-white space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-black uppercase tracking-wider bg-black/40 px-3 py-1 rounded-full flex items-center gap-1.5">
              <HeartPulse className="w-4 h-4 text-white animate-pulse" />
              FIRST RESPONDER MEDICAL PASS
            </span>
            <span className="text-xs font-mono font-bold bg-white text-red-700 px-2.5 py-0.5 rounded-full">
              SEC 396 BNSS ACTIVE
            </span>
          </div>

          <div className="flex items-center justify-between pt-2">
            <div>
              <h1 className="text-2xl sm:text-3xl font-black tracking-tight">{profile.fullName}</h1>
              <div className="text-xs text-rose-100 mt-1">
                {profile.organDonor ? "✓ Registered Organ Donor" : "Emergency Patient"}
              </div>
            </div>

            {/* Prominent Blood Group Badge */}
            <div className="bg-white text-red-700 px-4 py-2 rounded-2xl text-center shadow-lg shrink-0">
              <div className="text-[10px] uppercase font-bold text-gray-500">BLOOD GROUP</div>
              <div className="text-3xl font-black leading-none">{profile.bloodGroup}</div>
            </div>
          </div>
        </div>

        {/* Immediate Paramedic Rescue Directive */}
        {profile.rescueInstructions && (
          <div className="p-4 rounded-2xl bg-red-950/50 border border-red-700/80 space-y-1">
            <div className="text-xs font-bold uppercase tracking-wider text-red-300 flex items-center gap-1.5">
              <AlertTriangle className="w-4 h-4 text-red-400" />
              Immediate Rescue Directive
            </div>
            <p className="text-sm font-semibold text-white leading-relaxed">
              {profile.rescueInstructions}
            </p>
          </div>
        )}

        {/* Critical Allergies Box */}
        <div className="bg-[#111827] border border-gray-800 rounded-2xl p-5 shadow-xl space-y-3">
          <h2 className="text-xs font-bold uppercase tracking-wider text-rose-400 flex items-center gap-1.5">
            <AlertTriangle className="w-4 h-4 text-rose-400" />
            Documented Drug & Severe Allergies
          </h2>
          {profile.allergies.length > 0 ? (
            <div className="flex flex-wrap gap-2">
              {profile.allergies.map((allergy) => (
                <span
                  key={allergy}
                  className="px-3 py-1.5 bg-red-950/80 border border-red-700 text-white rounded-xl text-xs font-extrabold shadow-sm"
                >
                  ⚠ {allergy}
                </span>
              ))}
            </div>
          ) : (
            <div className="text-xs text-gray-400">No known drug allergies reported.</div>
          )}
          {profile.customAllergies && (
            <div className="text-xs text-gray-300 italic pt-1">
              &ldquo;{profile.customAllergies}&rdquo;
            </div>
          )}
        </div>

        {/* Pre-Existing Medical Conditions & Daily Medications */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="bg-[#111827] border border-gray-800 rounded-2xl p-5 shadow-xl space-y-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-amber-400">
              Chronic Conditions
            </h3>
            <div className="text-xs text-gray-200 leading-relaxed font-semibold">
              {profile.conditions.join(", ") || "None declared"}
            </div>
          </div>

          <div className="bg-[#111827] border border-gray-800 rounded-2xl p-5 shadow-xl space-y-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-cyan-400">
              Current Medications
            </h3>
            <div className="text-xs text-gray-200 leading-relaxed font-semibold">
              {profile.medications || "None declared"}
            </div>
          </div>
        </div>

        {/* In Case of Emergency (ICE) Contacts */}
        <div className="bg-[#111827] border border-gray-800 rounded-2xl p-5 shadow-xl space-y-3">
          <h3 className="text-xs font-bold uppercase tracking-wider text-gray-300">
            Emergency Contacts (ICE) — Tap to Call
          </h3>
          <div className="space-y-2.5">
            {profile.contacts.map((contact, i) => (
              <div
                key={i}
                className="p-3.5 rounded-xl bg-gray-900 border border-gray-800 flex items-center justify-between gap-3"
              >
                <div>
                  <div className="font-bold text-sm text-white">{contact.name}</div>
                  <div className="text-xs text-gray-400">{contact.relation}</div>
                </div>
                <a
                  href={`tel:${contact.phone.replace(/[^0-9+]/g, "")}`}
                  className="px-4 py-2 bg-rose-700 hover:bg-rose-600 text-white font-mono font-bold text-xs rounded-xl shadow-lg transition flex items-center gap-1.5"
                >
                  <PhoneCall className="w-3.5 h-3.5" />
                  <span>Call {contact.phone}</span>
                </a>
              </div>
            ))}
          </div>
        </div>

        {/* Health Insurance & TPA Details */}
        {profile.insurancePolicyNumber && (
          <div className="bg-[#111827] border border-gray-800 rounded-2xl p-5 shadow-xl space-y-2 text-xs">
            <h3 className="font-bold uppercase tracking-wider text-gray-300">
              Health Insurance & Cashless TPA
            </h3>
            <div className="flex items-center justify-between font-mono pt-1 text-gray-200">
              <span>Policy Number:</span>
              <strong className="text-white">{profile.insurancePolicyNumber}</strong>
            </div>
            {profile.insuranceTpaPhone && (
              <div className="flex items-center justify-between font-mono text-gray-200">
                <span>TPA Emergency Desk:</span>
                <a
                  href={`tel:${profile.insuranceTpaPhone.replace(/[^0-9+*#-]/g, "")}`}
                  className="text-rose-400 underline font-bold"
                >
                  {profile.insuranceTpaPhone}
                </a>
              </div>
            )}
          </div>
        )}

        {/* Mandatory Hospital Stabilization Mandate (BNSS 2023) */}
        <div className="p-5 rounded-2xl bg-black/60 border border-gray-800 space-y-3 text-xs leading-relaxed text-gray-300">
          <div className="font-bold text-white flex items-center gap-2 text-sm">
            <Building className="w-4 h-4 text-rose-400" />
            Statutory Hospital Stabilization Mandate (Section 396 BNSS 2023)
          </div>
          <p>
            Under <strong>Section 396 of the Bharatiya Nagarik Suraksha Sanhita (BNSS) 2023</strong>, all private and government hospitals across India are legally obligated to provide immediate free first-aid and medical treatment to victims of accidents or crimes without requiring advance payment, police clearance, or registration formalities.
          </p>
          <div className="pt-2 border-t border-gray-800 text-[11px] text-gray-400">
            <strong>Good Samaritan Protection:</strong> Any bystander assisting this patient is completely shielded from civil liability or police interrogation under Section 134A of the Motor Vehicles Act.
          </div>
        </div>

        {/* Fast Action Dialers */}
        <div className="grid grid-cols-2 gap-3 pt-2">
          <a
            href="tel:108"
            className="p-3 bg-red-700 hover:bg-red-600 text-white rounded-xl text-center font-bold text-xs shadow-lg transition flex items-center justify-center gap-2"
          >
            <Ambulance className="w-4 h-4" />
            <span>Call 108 Ambulance</span>
          </a>
          <a
            href="tel:112"
            className="p-3 bg-gray-800 hover:bg-gray-700 text-white border border-gray-700 rounded-xl text-center font-bold text-xs shadow-lg transition flex items-center justify-center gap-2"
          >
            <PhoneCall className="w-4 h-4 text-rose-400" />
            <span>Call 112 Police</span>
          </a>
        </div>
      </div>
    </div>
  );
}
