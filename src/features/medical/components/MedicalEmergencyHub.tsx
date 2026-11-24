"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  HeartPulse,
  QrCode,
  ShieldAlert,
  PhoneCall,
  User,
  Sparkles,
  Printer,
  Copy,
  CheckCircle2,
  AlertTriangle,
  FileText,
  Ambulance,
  ExternalLink,
  ShieldCheck,
} from "lucide-react";
import {
  SAMPLE_MEDICAL_PROFILE,
  COMMON_ALLERGIES,
  COMMON_CONDITIONS,
  GOOD_SAMARITAN_LAW,
  saveMedicalProfile,
} from "../data";
import type { EmergencyMedicalProfile, BloodGroup } from "../types";

export function MedicalEmergencyHub() {
  const [profile, setProfile] = useState<EmergencyMedicalProfile>(SAMPLE_MEDICAL_PROFILE);
  const [copiedLink, setCopiedLink] = useState(false);
  const [activeTab, setActiveTab] = useState<"card" | "form" | "legal">("card");

  const toggleAllergy = (allergy: string) => {
    setProfile((prev) => {
      const exists = prev.allergies.includes(allergy);
      const updated = exists
        ? prev.allergies.filter((a) => a !== allergy)
        : [...prev.allergies, allergy];
      const next = { ...prev, allergies: updated };
      saveMedicalProfile(next);
      return next;
    });
  };

  const toggleCondition = (cond: string) => {
    setProfile((prev) => {
      const exists = prev.conditions.includes(cond);
      const updated = exists
        ? prev.conditions.filter((c) => c !== cond)
        : [...prev.conditions, cond];
      const next = { ...prev, conditions: updated };
      saveMedicalProfile(next);
      return next;
    });
  };

  const handleCopyShareLink = () => {
    const url = `${typeof window !== "undefined" ? window.location.origin : ""}/share/medical/${profile.shareToken}`;
    navigator.clipboard.writeText(url);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2500);
  };

  const handlePrint = () => {
    if (typeof window !== "undefined") {
      window.print();
    }
  };

  const publicUrl = `/share/medical/${profile.shareToken}`;

  return (
    <div className="space-y-8">
      {/* 1. Top Controls & Tab Switcher (Hidden during print) */}
      <div className="print:hidden bg-[#111827] border border-gray-800 rounded-2xl p-5 shadow-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-base font-bold text-white flex items-center gap-2">
            <HeartPulse className="w-5 h-5 text-red-500" />
            First-Responder Medical Emergency & QR Lockscreen Studio
          </h2>
          <p className="text-xs text-gray-400 mt-0.5">
            Configure your critical allergies, blood group, and emergency contacts. First responders and doctors scan the QR code during accidents or medical trauma.
          </p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <div className="flex items-center bg-gray-900 border border-gray-800 rounded-xl p-1 text-xs">
            <button
              type="button"
              onClick={() => setActiveTab("card")}
              className={`px-3 py-1.5 rounded-lg font-bold transition cursor-pointer flex items-center gap-1.5 ${
                activeTab === "card"
                  ? "bg-red-700 text-white shadow-md"
                  : "text-gray-400 hover:text-white"
              }`}
            >
              <QrCode className="w-3.5 h-3.5" />
              <span>Lockscreen Card & QR</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("form")}
              className={`px-3 py-1.5 rounded-lg font-bold transition cursor-pointer flex items-center gap-1.5 ${
                activeTab === "form"
                  ? "bg-red-700 text-white shadow-md"
                  : "text-gray-400 hover:text-white"
              }`}
            >
              <User className="w-3.5 h-3.5" />
              <span>Edit Vitals</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("legal")}
              className={`px-3 py-1.5 rounded-lg font-bold transition cursor-pointer flex items-center gap-1.5 ${
                activeTab === "legal"
                  ? "bg-red-700 text-white shadow-md"
                  : "text-gray-400 hover:text-white"
              }`}
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Good Samaritan Law</span>
            </button>
          </div>

          <button
            type="button"
            onClick={handlePrint}
            className="flex items-center gap-1.5 px-3.5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl shadow-lg transition cursor-pointer"
          >
            <Printer className="w-4 h-4" />
            <span>Print Pass</span>
          </button>
        </div>
      </div>

      {/* 2. TAB 1: LOCKSCREEN CARD & QR DISPLAY */}
      {activeTab === "card" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Column: Lockscreen Mockup Container */}
          <div className="lg:col-span-7 flex flex-col items-center">
            {/* Phone Lockscreen Mockup */}
            <div className="w-full max-w-sm rounded-[2.5rem] bg-black p-4 border-4 border-gray-800 shadow-2xl relative overflow-hidden print:border-none print:shadow-none print:p-0 print:max-w-none">
              {/* Simulated Phone Notch */}
              <div className="w-32 h-4 bg-gray-900 rounded-b-xl mx-auto mb-3 flex items-center justify-center print:hidden">
                <div className="w-2.5 h-2.5 rounded-full bg-gray-800" />
              </div>

              {/* High-Contrast Red Emergency Header */}
              <div className="bg-gradient-to-r from-red-700 to-rose-700 rounded-2xl p-4 text-white shadow-lg space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-black uppercase tracking-wider bg-black/40 px-2 py-0.5 rounded flex items-center gap-1">
                    <HeartPulse className="w-3.5 h-3.5 text-white animate-pulse" />
                    EMERGENCY MEDICAL ID
                  </span>
                  <span className="text-[10px] font-bold text-rose-200">HerRoute · India</span>
                </div>

                <div className="flex items-center justify-between pt-1">
                  <div>
                    <h3 className="text-xl font-black tracking-tight">{profile.fullName}</h3>
                    <div className="text-[11px] text-rose-100 mt-0.5">
                      {profile.organDonor ? "✓ Organ Donor" : "Emergency Patient"}
                    </div>
                  </div>

                  {/* Prominent Blood Group Badge */}
                  <div className="bg-white text-red-700 px-3 py-1.5 rounded-xl text-center shadow-md">
                    <div className="text-[9px] uppercase font-bold text-gray-500">BLOOD</div>
                    <div className="text-xl font-black leading-none">{profile.bloodGroup}</div>
                  </div>
                </div>
              </div>

              {/* Critical Allergies & Conditions Body */}
              <div className="bg-gray-900/90 border border-gray-800 rounded-2xl p-4 mt-3 space-y-3 text-xs">
                {/* Allergies Alert */}
                <div>
                  <div className="text-[10px] font-bold uppercase tracking-wider text-rose-400 flex items-center gap-1 mb-1">
                    <AlertTriangle className="w-3 h-3 text-rose-400" /> Critical Allergies
                  </div>
                  {profile.allergies.length > 0 ? (
                    <div className="flex flex-wrap gap-1">
                      {profile.allergies.map((a) => (
                        <span
                          key={a}
                          className="px-2 py-0.5 bg-rose-950/80 border border-rose-800 text-rose-200 rounded text-[10px] font-semibold"
                        >
                          {a}
                        </span>
                      ))}
                    </div>
                  ) : (
                    <div className="text-gray-400 text-[11px]">No known drug allergies</div>
                  )}
                </div>

                {/* Conditions */}
                <div>
                  <div className="text-[10px] font-bold uppercase tracking-wider text-amber-400 mb-1">
                    Pre-Existing Medical Conditions
                  </div>
                  <div className="text-gray-200 text-[11px] font-medium leading-relaxed">
                    {profile.conditions.join(", ") || "None declared"}
                  </div>
                </div>

                {/* Rescue Directives */}
                {profile.rescueInstructions && (
                  <div className="p-2.5 rounded-xl bg-black/60 border border-red-900/40 text-[11px] text-red-200 leading-snug">
                    <strong className="text-white">Immediate Rescue Step: </strong>
                    {profile.rescueInstructions}
                  </div>
                )}

                {/* ICE Contacts */}
                <div className="pt-2 border-t border-gray-800">
                  <div className="text-[10px] font-bold uppercase tracking-wider text-gray-400 mb-1.5">
                    In Case of Emergency (ICE)
                  </div>
                  <div className="space-y-1">
                    {profile.contacts.map((c, i) => (
                      <div key={i} className="flex items-center justify-between font-mono text-[11px]">
                        <span className="text-gray-300 font-sans">{c.name} ({c.relation}):</span>
                        <a href={`tel:${c.phone}`} className="font-bold text-red-400 underline">
                          {c.phone}
                        </a>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Dynamic QR Code & Scanner Instructions */}
              <div className="mt-3 p-3.5 rounded-2xl bg-white text-black flex items-center gap-3 shadow-lg">
                <div className="w-16 h-16 bg-black rounded-lg p-1 shrink-0 flex items-center justify-center">
                  {/* High contrast QR representation */}
                  <div className="grid grid-cols-4 gap-0.5 w-full h-full p-1 bg-white">
                    <div className="bg-black col-span-2 row-span-2" />
                    <div className="bg-black" />
                    <div className="bg-black" />
                    <div className="bg-black" />
                    <div className="bg-black" />
                    <div className="bg-black col-span-2 row-span-2" />
                    <div className="bg-black" />
                    <div className="bg-black" />
                  </div>
                </div>

                <div className="min-w-0 text-left">
                  <div className="text-[10px] font-extrabold uppercase tracking-wider text-red-700 flex items-center gap-1">
                    <QrCode className="w-3 h-3" /> Scan for Complete Medical Pass
                  </div>
                  <div className="text-[10px] text-gray-700 leading-tight mt-0.5">
                    First Responders: Point camera to access hospital insurance, medical history & Section 396 BNSS mandate.
                  </div>
                </div>
              </div>

              {/* Simulated Home Indicator */}
              <div className="w-28 h-1 bg-gray-700 rounded-full mx-auto mt-4 print:hidden" />
            </div>

            <div className="print:hidden mt-4 flex items-center gap-3">
              <button
                type="button"
                onClick={handleCopyShareLink}
                className="flex items-center gap-1.5 px-4 py-2 bg-gray-800 hover:bg-gray-700 text-gray-200 border border-gray-700 rounded-xl text-xs font-bold transition cursor-pointer"
              >
                {copiedLink ? <CheckCircle2 className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                <span>{copiedLink ? "Link Copied!" : "Copy Public QR Link"}</span>
              </button>

              <Link
                href={publicUrl}
                target="_blank"
                className="flex items-center gap-1.5 px-4 py-2 bg-red-700 hover:bg-red-600 text-white rounded-xl text-xs font-bold transition cursor-pointer shadow-md"
              >
                <span>Preview Public Page</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>

          {/* Right Column: Tactical Medical Guidelines for Women in India */}
          <div className="lg:col-span-5 space-y-4">
            <div className="bg-[#111827] border border-gray-800 rounded-2xl p-5 shadow-xl space-y-3">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <Ambulance className="w-4 h-4 text-red-400" />
                Indian Medical Emergency Helplines
              </h3>
              <p className="text-xs text-gray-400">
                Direct dialers for immediate accident resuscitation, government ambulances, and trauma assistance.
              </p>

              <div className="space-y-2 pt-1">
                <a
                  href="tel:108"
                  className="w-full p-2.5 rounded-xl bg-red-950/60 hover:bg-red-900/60 border border-red-800 text-white text-xs font-bold transition flex items-center justify-between"
                >
                  <span className="flex items-center gap-2">
                    <Ambulance className="w-4 h-4 text-red-400" />
                    <span>National Emergency Ambulance</span>
                  </span>
                  <span className="font-mono text-sm bg-red-900 px-2 py-0.5 rounded">108</span>
                </a>

                <a
                  href="tel:112"
                  className="w-full p-2.5 rounded-xl bg-gray-900 hover:bg-gray-800 border border-gray-700 text-white text-xs font-bold transition flex items-center justify-between"
                >
                  <span className="flex items-center gap-2">
                    <PhoneCall className="w-4 h-4 text-rose-400" />
                    <span>All-in-One National SOS</span>
                  </span>
                  <span className="font-mono text-sm bg-gray-800 px-2 py-0.5 rounded text-rose-300">112</span>
                </a>

                <a
                  href="tel:102"
                  className="w-full p-2.5 rounded-xl bg-gray-900 hover:bg-gray-800 border border-gray-700 text-gray-300 text-xs font-semibold transition flex items-center justify-between"
                >
                  <span>Women & Maternity Ambulance</span>
                  <span className="font-mono text-xs bg-gray-800 px-2 py-0.5 rounded text-gray-200">102</span>
                </a>
              </div>
            </div>

            {/* Why Set a Lockscreen Medical Pass? */}
            <div className="bg-[#111827] border border-gray-800 rounded-2xl p-5 shadow-xl space-y-3">
              <h4 className="text-xs font-bold text-gray-200 uppercase tracking-wider flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
                Why Set a Lockscreen Medical Pass?
              </h4>
              <p className="text-xs text-gray-400 leading-relaxed">
                Modern phones stay locked with FaceID or passcodes during severe trauma, car crashes, or fainting. A screenshot of this card set as your phone lockscreen wallpaper gives paramedic crews your blood group, life-threatening drug allergies, and family phone numbers in under 5 seconds.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* 3. TAB 2: EDIT MEDICAL VITALS FORM */}
      {activeTab === "form" && (
        <div className="bg-[#111827] border border-gray-800 rounded-2xl p-6 shadow-xl space-y-6">
          <div className="pb-3 border-b border-gray-800">
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <User className="w-5 h-5 text-red-500" />
              Update Traveler Medical & Emergency Profile
            </h3>
            <p className="text-xs text-gray-400 mt-0.5">
              Accurate details prevent adverse drug reactions (e.g. penicillin anaphylaxis) and mismatched transfusions.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 text-xs">
            {/* Full Name */}
            <div className="space-y-1">
              <label className="font-bold text-gray-300">Full Legal Name</label>
              <input
                type="text"
                value={profile.fullName}
                onChange={(e) => setProfile({ ...profile, fullName: e.target.value })}
                className="w-full px-3 py-2 bg-gray-900 border border-gray-800 rounded-xl text-white focus:outline-none focus:border-red-500"
              />
            </div>

            {/* Blood Group */}
            <div className="space-y-1">
              <label className="font-bold text-gray-300">Blood Group (Rh Factor)</label>
              <select
                value={profile.bloodGroup}
                onChange={(e) => setProfile({ ...profile, bloodGroup: e.target.value as BloodGroup })}
                className="w-full px-3 py-2 bg-gray-900 border border-gray-800 rounded-xl text-white focus:outline-none focus:border-red-500"
              >
                <option value="A+">A+ (A Positive)</option>
                <option value="A-">A- (A Negative)</option>
                <option value="B+">B+ (B Positive)</option>
                <option value="B-">B- (B Negative)</option>
                <option value="AB+">AB+ (AB Positive)</option>
                <option value="AB-">AB- (AB Negative)</option>
                <option value="O+">O+ (O Positive - Universal Red Cell Donor)</option>
                <option value="O-">O- (O Negative)</option>
                <option value="Unknown">Unknown / Need Test</option>
              </select>
            </div>

            {/* Organ Donor */}
            <div className="space-y-1">
              <label className="font-bold text-gray-300">Organ Donor Willingness</label>
              <select
                value={profile.organDonor ? "yes" : "no"}
                onChange={(e) => setProfile({ ...profile, organDonor: e.target.value === "yes" })}
                className="w-full px-3 py-2 bg-gray-900 border border-gray-800 rounded-xl text-white focus:outline-none focus:border-red-500"
              >
                <option value="yes">Yes · Registered Organ Donor</option>
                <option value="no">No / Undecided</option>
              </select>
            </div>

            {/* Insurance Policy */}
            <div className="space-y-1">
              <label className="font-bold text-gray-300">Health Insurance / Mediclaim Policy</label>
              <input
                type="text"
                value={profile.insurancePolicyNumber || ""}
                onChange={(e) => setProfile({ ...profile, insurancePolicyNumber: e.target.value })}
                placeholder="Policy # / PM-JAY Ayushman Card"
                className="w-full px-3 py-2 bg-gray-900 border border-gray-800 rounded-xl text-white focus:outline-none focus:border-red-500"
              />
            </div>

            {/* TPA Cashless Helpline */}
            <div className="space-y-1">
              <label className="font-bold text-gray-300">Insurance TPA Emergency Phone</label>
              <input
                type="text"
                value={profile.insuranceTpaPhone || ""}
                onChange={(e) => setProfile({ ...profile, insuranceTpaPhone: e.target.value })}
                placeholder="TPA 24/7 Toll-Free number"
                className="w-full px-3 py-2 bg-gray-900 border border-gray-800 rounded-xl text-white focus:outline-none focus:border-red-500"
              />
            </div>

            {/* Current Medications */}
            <div className="space-y-1">
              <label className="font-bold text-gray-300">Daily Medications</label>
              <input
                type="text"
                value={profile.medications}
                onChange={(e) => setProfile({ ...profile, medications: e.target.value })}
                placeholder="e.g. Thyroid, Insulin, Inhaler"
                className="w-full px-3 py-2 bg-gray-900 border border-gray-800 rounded-xl text-white focus:outline-none focus:border-red-500"
              />
            </div>
          </div>

          {/* Critical Allergies Multi-Selector */}
          <div className="space-y-2">
            <label className="font-bold text-gray-300 text-xs uppercase tracking-wider">
              Select Documented Drug & Environmental Allergies
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {COMMON_ALLERGIES.map((allergy) => {
                const isChecked = profile.allergies.includes(allergy);
                return (
                  <button
                    key={allergy}
                    type="button"
                    onClick={() => toggleAllergy(allergy)}
                    className={`p-2.5 rounded-xl border text-left text-xs transition cursor-pointer flex items-center justify-between ${
                      isChecked
                        ? "bg-red-950/60 border-red-700 text-red-200 font-bold"
                        : "bg-gray-900/60 border-gray-800 text-gray-400 hover:text-white"
                    }`}
                  >
                    <span>{allergy}</span>
                    {isChecked && <CheckCircle2 className="w-3.5 h-3.5 text-red-400 shrink-0" />}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Pre-Existing Medical Conditions Multi-Selector */}
          <div className="space-y-2">
            <label className="font-bold text-gray-300 text-xs uppercase tracking-wider">
              Select Pre-Existing Chronic Conditions
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {COMMON_CONDITIONS.map((cond) => {
                const isChecked = profile.conditions.includes(cond);
                return (
                  <button
                    key={cond}
                    type="button"
                    onClick={() => toggleCondition(cond)}
                    className={`p-2.5 rounded-xl border text-left text-xs transition cursor-pointer flex items-center justify-between ${
                      isChecked
                        ? "bg-amber-950/60 border-amber-700 text-amber-200 font-bold"
                        : "bg-gray-900/60 border-gray-800 text-gray-400 hover:text-white"
                    }`}
                  >
                    <span>{cond}</span>
                    {isChecked && <CheckCircle2 className="w-3.5 h-3.5 text-amber-400 shrink-0" />}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Immediate Rescue Directive */}
          <div className="space-y-1">
            <label className="font-bold text-gray-300 text-xs">
              Immediate Rescue Directive for Paramedics (Where medicine is kept)
            </label>
            <textarea
              rows={2}
              value={profile.rescueInstructions}
              onChange={(e) => setProfile({ ...profile, rescueInstructions: e.target.value })}
              placeholder="e.g. Asthma inhaler in left handbag pouch. In case of seizure, protect head and do not put objects in mouth."
              className="w-full px-3 py-2 bg-gray-900 border border-gray-800 rounded-xl text-xs text-white focus:outline-none focus:border-red-500"
            />
          </div>
        </div>
      )}

      {/* 4. TAB 3: GOOD SAMARITAN LAW & HOSPITAL ADMISSION MANDATE */}
      {activeTab === "legal" && (
        <div className="bg-[#111827] border border-gray-800 rounded-2xl p-6 shadow-xl space-y-6">
          <div className="flex items-center gap-2 pb-3 border-b border-gray-800">
            <ShieldCheck className="w-6 h-6 text-emerald-400" />
            <div>
              <h3 className="text-base font-bold text-white">
                {GOOD_SAMARITAN_LAW.title}
              </h3>
              <p className="text-xs text-gray-400">
                {GOOD_SAMARITAN_LAW.statute}
              </p>
            </div>
          </div>

          <div className="p-4 rounded-xl bg-gray-900/80 border border-gray-800 space-y-2 text-xs text-gray-300 leading-relaxed">
            <h4 className="font-bold text-white text-sm">100% Legal Immunity for Bystanders:</h4>
            <p>{GOOD_SAMARITAN_LAW.protectionSummary}</p>
          </div>

          <div className="p-4 rounded-xl bg-red-950/30 border border-red-900/40 space-y-2 text-xs text-red-200 leading-relaxed">
            <h4 className="font-bold text-white text-sm">Mandatory Emergency Hospital Stabilization:</h4>
            <p>{GOOD_SAMARITAN_LAW.hospitalMandate}</p>
          </div>

          {/* Bilingual Samaritan Notice */}
          <div className="p-4 rounded-xl bg-black/60 border border-gray-800 text-xs space-y-3">
            <div className="font-bold text-amber-400 uppercase tracking-wider text-[11px]">
              Bystander Notice (Hindi & English):
            </div>
            <div className="text-gray-300 italic">
              &ldquo;सड़क दुर्घटना या आपातकाल में किसी महिला यात्री की मदद करने वाले नागरिक को पुलिस द्वारा किसी भी पूछताछ या कानूनी परेशानी का सामना नहीं करना पड़ेगा (धारा 134A मोटर वाहन अधिनियम)।&rdquo;
            </div>
            <div className="text-gray-400 italic">
              &ldquo;Any citizen assisting an injured female traveler is protected by law. Private and government hospitals cannot refuse admission or demand immediate fee deposits.&rdquo;
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
