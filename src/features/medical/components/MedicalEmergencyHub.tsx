"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  HeartPulse,
  QrCode,
  PhoneCall,
  User,
  Printer,
  Copy,
  CheckCircle2,
  AlertTriangle,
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

  const handleCopyShareLink = async () => {
    const url = `${typeof window !== "undefined" ? window.location.origin : ""}/share/medical/${profile.shareToken}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2500);
    } catch {
      // Clipboard blocked
    }
  };

  const handlePrint = () => {
    if (typeof window !== "undefined") {
      window.print();
    }
  };

  const publicUrl = `/share/medical/${profile.shareToken}`;

  return (
    <div className="space-y-6">
      {/* Controls & Tab Switcher */}
      <div className="print:hidden bg-[#FFFFFF] border border-[rgba(31,27,22,0.1)] border-t-[3px] border-t-[#B8332A] rounded-[14px] p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4 shadow-[0_2px_6px_rgba(14,77,82,0.05)]">
        <div className="flex items-start gap-2.5">
          <span className="w-8 h-8 rounded-[8px] bg-[#FDECEC] border border-[#B8332A]/25 text-[#B8332A] flex items-center justify-center shrink-0 mt-0.5">
            <HeartPulse className="w-4 h-4" strokeWidth={1.6} />
          </span>
          <div>
            <h2 className="text-base font-medium text-[#1F1B16]">
              Medical emergency &amp; QR lockscreen studio
            </h2>
            <p className="text-xs text-[#6E655A] mt-0.5 leading-relaxed">
              Configure blood group, allergies, and ICE numbers. First responders scan the unauthenticated QR pass without needing your PIN.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <div className="flex items-center bg-[#F5EFE6] border border-[rgba(31,27,22,0.1)] rounded-[10px] p-1 text-xs">
            <button
              type="button"
              onClick={() => setActiveTab("card")}
              className={`px-3.5 py-2.5 rounded-[7px] font-medium transition-colors cursor-pointer flex items-center gap-1.5 ${
                activeTab === "card"
                  ? "bg-[#B8332A] text-[#FFFFFF]"
                  : "text-[#5E554A] hover:text-[#1F1B16]"
              }`}
            >
              <QrCode className="w-3.5 h-3.5" strokeWidth={1.6} />
              <span>Lockscreen pass</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("form")}
              className={`px-3.5 py-2.5 rounded-[7px] font-medium transition-colors cursor-pointer flex items-center gap-1.5 ${
                activeTab === "form"
                  ? "bg-[#0E4D52] text-[#FFFFFF]"
                  : "text-[#5E554A] hover:text-[#1F1B16]"
              }`}
            >
              <User className="w-3.5 h-3.5" strokeWidth={1.6} />
              <span>Edit vitals</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("legal")}
              className={`px-3.5 py-2.5 rounded-[7px] font-medium transition-colors cursor-pointer flex items-center gap-1.5 ${
                activeTab === "legal"
                  ? "bg-[#7C2D56] text-[#FFFFFF]"
                  : "text-[#5E554A] hover:text-[#1F1B16]"
              }`}
            >
              <ShieldCheck className="w-3.5 h-3.5" strokeWidth={1.6} />
              <span>Good Samaritan Law</span>
            </button>
          </div>

          <button
            type="button"
            onClick={handlePrint}
            className="inline-flex items-center gap-1.5 px-3.5 min-h-[44px] bg-[#0E4D52] hover:bg-[#09363A] text-[#FFFFFF] font-medium text-xs rounded-[8px] transition-colors cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5" strokeWidth={1.6} />
            <span>Print pass</span>
          </button>
        </div>
      </div>

      {/* Tab 1: Lockscreen Pass Preview */}
      {activeTab === "card" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-7 flex flex-col items-center">
            <div className="w-full max-w-sm rounded-[28px] bg-[#1F1B16] p-4 border border-[rgba(31,27,22,0.25)] shadow-[0_24px_48px_-16px_rgba(31,27,22,0.28)] relative overflow-hidden print:border-none print:shadow-none print:p-0 print:max-w-none print:bg-white">
              <div className="w-24 h-3.5 bg-[#2E2821] rounded-b-[10px] mx-auto mb-3 flex items-center justify-center print:hidden">
                <div className="w-2 h-2 rounded-full bg-[#4A4136]" />
              </div>

              {/* Emergency Header */}
              <div className="bg-[#B8332A] rounded-[14px] p-4 text-[#FDFBF7] space-y-2.5">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="bg-[#1F1B16]/25 px-2 py-0.5 rounded-[4px] font-medium inline-flex items-center gap-1">
                    <HeartPulse className="w-3.5 h-3.5" strokeWidth={1.5} />
                    Emergency Medical ID
                  </span>
                  <span className="text-[#FDFBF7]/80 font-mono text-[10px]">
                    HerRoute &middot; IN
                  </span>
                </div>

                <div className="flex items-center justify-between gap-3 pt-0.5">
                  <div className="min-w-0">
                    <h3 className="text-lg font-medium tracking-tight truncate">
                      {profile.fullName}
                    </h3>
                    <div className="text-xs text-[#FDFBF7]/85 mt-0.5">
                      {profile.organDonor ? "Registered organ donor" : "Emergency traveler"}
                    </div>
                  </div>

                  <div className="bg-[#FDFBF7] text-[#99261E] px-3 py-1.5 rounded-[10px] text-center shrink-0">
                    <div className="text-[10px] font-medium text-[#6E655A]">Blood</div>
                    <div className="text-xl font-mono tabular-nums font-semibold leading-none mt-0.5">
                      {profile.bloodGroup}
                    </div>
                  </div>
                </div>
              </div>

              {/* Vitals Body */}
              <div className="bg-[#FDFBF7] text-[#1F1B16] rounded-[14px] p-4 mt-3 space-y-3 text-xs border border-[rgba(31,27,22,0.08)]">
                <div>
                  <div className="text-[11px] font-medium text-[#99261E] flex items-center gap-1 mb-1.5">
                    <AlertTriangle className="w-3.5 h-3.5" strokeWidth={1.5} />
                    <span>Critical allergies</span>
                  </div>
                  {profile.allergies.length > 0 ? (
                    <div className="flex flex-wrap gap-1.5">
                      {profile.allergies.map((a) => (
                        <span
                          key={a}
                          className="px-2 py-0.5 bg-[#B8332A]/[0.08] border border-[#B8332A]/20 text-[#99261E] rounded-[5px] text-[11px] font-medium"
                        >
                          {a}
                        </span>
                      ))}
                    </div>
                  ) : (
                    <div className="text-[#6E655A] text-[11px]">No known drug allergies</div>
                  )}
                </div>

                <div className="pt-2 border-t border-[rgba(31,27,22,0.08)]">
                  <div className="text-[11px] font-medium text-[#5E554A] mb-0.5">
                    Pre-existing conditions
                  </div>
                  <div className="text-[#1F1B16] text-xs leading-relaxed">
                    {profile.conditions.join(", ") || "None declared"}
                  </div>
                </div>

                {profile.rescueInstructions && (
                  <div className="p-2.5 rounded-[8px] bg-[#EFE9DF]/70 border border-[rgba(31,27,22,0.08)] text-[11px] text-[#1F1B16] leading-snug">
                    <span className="font-medium text-[#99261E]">Rescue note: </span>
                    {profile.rescueInstructions}
                  </div>
                )}

                <div className="pt-2 border-t border-[rgba(31,27,22,0.08)]">
                  <div className="text-[11px] font-medium text-[#5E554A] mb-1.5">
                    In case of emergency (ICE)
                  </div>
                  <div className="space-y-1">
                    {profile.contacts.map((c, i) => (
                      <div key={i} className="flex items-center justify-between text-[11px]">
                        <span className="text-[#5E554A]">
                          {c.name} ({c.relation})
                        </span>
                        <a
                          href={`tel:${c.phone}`}
                          className="inline-flex items-center min-h-[36px] px-1 -mx-1 font-mono tabular-nums font-medium text-[#99261E] underline"
                        >
                          {c.phone}
                        </a>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* QR Footer */}
              <div className="mt-3 p-3.5 rounded-[14px] bg-[#EFE9DF] text-[#1F1B16] flex items-center gap-3">
                <div className="w-14 h-14 bg-[#1F1B16] rounded-[8px] p-1.5 shrink-0 flex items-center justify-center">
                  <div className="grid grid-cols-4 gap-0.5 w-full h-full p-0.5 bg-[#FDFBF7]">
                    <div className="bg-[#1F1B16] col-span-2 row-span-2" />
                    <div className="bg-[#1F1B16]" />
                    <div className="bg-[#1F1B16]" />
                    <div className="bg-[#1F1B16]" />
                    <div className="bg-[#1F1B16]" />
                    <div className="bg-[#1F1B16] col-span-2 row-span-2" />
                    <div className="bg-[#1F1B16]" />
                    <div className="bg-[#1F1B16]" />
                  </div>
                </div>

                <div className="min-w-0 text-left">
                  <div className="text-[11px] font-medium text-[#99261E] flex items-center gap-1">
                    <QrCode className="w-3.5 h-3.5" strokeWidth={1.5} />
                    <span>Scan for full medical pass</span>
                  </div>
                  <p className="text-[11px] text-[#5E554A] leading-tight mt-0.5">
                    First responders: scan to view insurance, history &amp; Sec 396 BNSS mandate.
                  </p>
                </div>
              </div>

              <div className="w-24 h-1 bg-[#4A4136] rounded-full mx-auto mt-3.5 print:hidden" />
            </div>

            <div className="print:hidden mt-4 flex flex-wrap items-center justify-center gap-2.5">
              <button
                type="button"
                onClick={handleCopyShareLink}
                className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#EFE9DF] hover:bg-[#E7E0D3] text-[#1F1B16] border border-[rgba(31,27,22,0.1)] rounded-[8px] text-xs font-medium transition-colors cursor-pointer"
              >
                {copiedLink ? (
                  <CheckCircle2 className="w-4 h-4 text-[#15803D]" strokeWidth={1.5} />
                ) : (
                  <Copy className="w-4 h-4 text-[#5E554A]" strokeWidth={1.5} />
                )}
                <span>{copiedLink ? "Link copied" : "Copy public QR link"}</span>
              </button>

              <Link
                href={publicUrl}
                target="_blank"
                className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#B8332A] hover:bg-[#9B271F] text-[#FDFBF7] rounded-[8px] text-xs font-medium transition-colors"
              >
                <span>Preview public page</span>
                <ExternalLink className="w-3.5 h-3.5" strokeWidth={1.5} />
              </Link>
            </div>
          </div>

          {/* Right Column */}
          <div className="lg:col-span-5 space-y-4">
            <div className="bg-[#FFFFFF] border border-[rgba(31,27,22,0.1)] border-t-[3px] border-t-[#B8332A] rounded-[14px] p-5 space-y-3.5 shadow-[0_2px_6px_rgba(14,77,82,0.05)]">
              <h3 className="text-sm font-medium text-[#1F1B16] flex items-center gap-2">
                <span className="w-7 h-7 rounded-[7px] bg-[#FDECEC] text-[#B8332A] flex items-center justify-center">
                  <Ambulance className="w-4 h-4" strokeWidth={1.6} />
                </span>
                <span>Indian medical helplines</span>
              </h3>
              <p className="text-xs text-[#6E655A] leading-relaxed">
                Direct dialers for government trauma dispatch, roadside resuscitation, and maternity transport.
              </p>

              <div className="space-y-2 pt-1">
                <a
                  href="tel:108"
                  className="w-full p-3 rounded-[10px] bg-[#FDECEC] hover:bg-[#FADADA] border border-[#B8332A]/25 text-[#1F1B16] text-xs font-medium transition-colors flex items-center justify-between"
                >
                  <span className="flex items-center gap-2">
                    <Ambulance className="w-4 h-4 text-[#B8332A]" strokeWidth={1.6} />
                    <span>National Emergency Ambulance</span>
                  </span>
                  <span className="font-mono tabular-nums text-sm font-semibold text-[#FFFFFF] bg-[#B8332A] px-2.5 py-0.5 rounded-[6px]">
                    108
                  </span>
                </a>

                <a
                  href="tel:112"
                  className="w-full p-3 rounded-[10px] bg-[#EAEFFA] hover:bg-[#DCE5F7] border border-[#2B4C8C]/25 text-[#1F1B16] text-xs font-medium transition-colors flex items-center justify-between"
                >
                  <span className="flex items-center gap-2">
                    <PhoneCall className="w-4 h-4 text-[#2B4C8C]" strokeWidth={1.6} />
                    <span>All-in-One National SOS</span>
                  </span>
                  <span className="font-mono tabular-nums text-sm font-semibold text-[#FFFFFF] bg-[#2B4C8C] px-2.5 py-0.5 rounded-[6px]">
                    112
                  </span>
                </a>

                <a
                  href="tel:102"
                  className="w-full p-3 rounded-[10px] bg-[#E7F7EE] hover:bg-[#D5F0E1] border border-[#15803D]/25 text-[#14532D] text-xs font-medium transition-colors flex items-center justify-between"
                >
                  <span>Women &amp; Maternity Ambulance</span>
                  <span className="font-mono tabular-nums text-xs font-semibold text-[#FFFFFF] bg-[#15803D] px-2.5 py-0.5 rounded-[6px]">
                    102
                  </span>
                </a>
              </div>
            </div>

            <div className="bg-[#FFFFFF] border border-[rgba(31,27,22,0.1)] border-t-[3px] border-t-[#15803D] rounded-[14px] p-5 space-y-2.5 shadow-[0_2px_6px_rgba(14,77,82,0.05)]">
              <h4 className="text-sm font-medium text-[#1F1B16] flex items-center gap-2">
                <span className="w-7 h-7 rounded-[7px] bg-[#E7F7EE] text-[#15803D] flex items-center justify-center">
                  <ShieldCheck className="w-4 h-4" strokeWidth={1.6} />
                </span>
                <span>Why keep a lockscreen pass?</span>
              </h4>
              <p className="text-xs text-[#5E554A] leading-relaxed">
                Smartphones lock immediately during severe collisions or fainting. Saving a screenshot of this pass as your lockscreen wallpaper puts your blood group, drug allergies, and ICE contacts on-screen in under five seconds without unlocking the phone.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Tab 2: Edit Vitals Form */}
      {activeTab === "form" && (
        <div className="bg-[#FDFBF7] border border-[rgba(31,27,22,0.08)] rounded-[14px] p-6 space-y-6">
          <div className="pb-4 border-b border-[rgba(31,27,22,0.08)]">
            <h3 className="text-base font-medium text-[#1F1B16] flex items-center gap-2">
              <User className="w-4 h-4 text-[#99261E]" strokeWidth={1.5} />
              <span>Update medical &amp; emergency profile</span>
            </h3>
            <p className="text-xs text-[#6E655A] mt-0.5">
              Accurate vitals prevent adverse reactions such as penicillin anaphylaxis or mismatched blood transfusions.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-xs">
            <div className="space-y-1.5">
              <label className="block font-medium text-[#1F1B16]">Full legal name</label>
              <input
                type="text"
                value={profile.fullName}
                onChange={(e) => setProfile({ ...profile, fullName: e.target.value })}
                className="w-full px-3 py-2.5 bg-[#EFE9DF]/70 border border-[rgba(31,27,22,0.14)] rounded-[8px] text-[#1F1B16] focus:outline-none focus:border-[#B8332A] focus:bg-[#FDFBF7] transition-colors"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block font-medium text-[#1F1B16]">Blood group (Rh factor)</label>
              <select
                value={profile.bloodGroup}
                onChange={(e) => setProfile({ ...profile, bloodGroup: e.target.value as BloodGroup })}
                className="w-full px-3 py-2.5 bg-[#EFE9DF]/70 border border-[rgba(31,27,22,0.14)] rounded-[8px] text-[#1F1B16] focus:outline-none focus:border-[#B8332A] focus:bg-[#FDFBF7] transition-colors"
              >
                <option value="A+">A+ (A Positive)</option>
                <option value="A-">A- (A Negative)</option>
                <option value="B+">B+ (B Positive)</option>
                <option value="B-">B- (B Negative)</option>
                <option value="AB+">AB+ (AB Positive)</option>
                <option value="AB-">AB- (AB Negative)</option>
                <option value="O+">O+ (O Positive)</option>
                <option value="O-">O- (O Negative)</option>
                <option value="Unknown">Unknown / Need test</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="block font-medium text-[#1F1B16]">Organ donor status</label>
              <select
                value={profile.organDonor ? "yes" : "no"}
                onChange={(e) => setProfile({ ...profile, organDonor: e.target.value === "yes" })}
                className="w-full px-3 py-2.5 bg-[#EFE9DF]/70 border border-[rgba(31,27,22,0.14)] rounded-[8px] text-[#1F1B16] focus:outline-none focus:border-[#B8332A] focus:bg-[#FDFBF7] transition-colors"
              >
                <option value="yes">Yes, registered organ donor</option>
                <option value="no">No / Undecided</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="block font-medium text-[#1F1B16]">Health insurance / Mediclaim policy</label>
              <input
                type="text"
                value={profile.insurancePolicyNumber || ""}
                onChange={(e) => setProfile({ ...profile, insurancePolicyNumber: e.target.value })}
                placeholder="Policy number or PM-JAY Ayushman card"
                className="w-full px-3 py-2.5 bg-[#EFE9DF]/70 border border-[rgba(31,27,22,0.14)] rounded-[8px] text-[#1F1B16] font-mono placeholder:font-sans placeholder:text-[#6E655A] focus:outline-none focus:border-[#B8332A] focus:bg-[#FDFBF7] transition-colors"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block font-medium text-[#1F1B16]">Insurance TPA emergency phone</label>
              <input
                type="text"
                value={profile.insuranceTpaPhone || ""}
                onChange={(e) => setProfile({ ...profile, insuranceTpaPhone: e.target.value })}
                placeholder="24/7 toll-free TPA desk"
                className="w-full px-3 py-2.5 bg-[#EFE9DF]/70 border border-[rgba(31,27,22,0.14)] rounded-[8px] text-[#1F1B16] font-mono placeholder:font-sans placeholder:text-[#6E655A] focus:outline-none focus:border-[#B8332A] focus:bg-[#FDFBF7] transition-colors"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block font-medium text-[#1F1B16]">Daily medications</label>
              <input
                type="text"
                value={profile.medications}
                onChange={(e) => setProfile({ ...profile, medications: e.target.value })}
                placeholder="e.g. Thyroid, Insulin, Inhaler"
                className="w-full px-3 py-2.5 bg-[#EFE9DF]/70 border border-[rgba(31,27,22,0.14)] rounded-[8px] text-[#1F1B16] placeholder:text-[#6E655A] focus:outline-none focus:border-[#B8332A] focus:bg-[#FDFBF7] transition-colors"
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="block font-medium text-[#1F1B16] text-xs">
              Documented drug &amp; environmental allergies
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {COMMON_ALLERGIES.map((allergy) => {
                const isChecked = profile.allergies.includes(allergy);
                return (
                  <button
                    key={allergy}
                    type="button"
                    onClick={() => toggleAllergy(allergy)}
                    className={`p-2.5 rounded-[8px] border text-left text-xs transition-colors cursor-pointer flex items-center justify-between gap-2 ${
                      isChecked
                        ? "bg-[#B8332A]/[0.08] border-[#B8332A]/35 text-[#99261E] font-medium"
                        : "bg-[#EFE9DF]/55 border-[rgba(31,27,22,0.08)] text-[#5E554A] hover:text-[#1F1B16]"
                    }`}
                  >
                    <span className="truncate">{allergy}</span>
                    {isChecked && (
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#99261E] shrink-0" strokeWidth={1.5} />
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-2">
            <label className="block font-medium text-[#1F1B16] text-xs">
              Pre-existing chronic conditions
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {COMMON_CONDITIONS.map((cond) => {
                const isChecked = profile.conditions.includes(cond);
                return (
                  <button
                    key={cond}
                    type="button"
                    onClick={() => toggleCondition(cond)}
                    className={`p-2.5 rounded-[8px] border text-left text-xs transition-colors cursor-pointer flex items-center justify-between gap-2 ${
                      isChecked
                        ? "bg-[#B45309]/[0.09] border-[#B45309]/35 text-[#92400E] font-medium"
                        : "bg-[#EFE9DF]/55 border-[rgba(31,27,22,0.08)] text-[#5E554A] hover:text-[#1F1B16]"
                    }`}
                  >
                    <span className="truncate">{cond}</span>
                    {isChecked && (
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#B45309] shrink-0" strokeWidth={1.5} />
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="block font-medium text-[#1F1B16] text-xs">
              Immediate rescue directive for paramedics
            </label>
            <textarea
              rows={2}
              value={profile.rescueInstructions}
              onChange={(e) => setProfile({ ...profile, rescueInstructions: e.target.value })}
              placeholder="e.g. Asthma inhaler in left handbag pouch. In case of seizure, protect head and keep airway clear."
              className="w-full px-3.5 py-2.5 bg-[#EFE9DF]/70 border border-[rgba(31,27,22,0.14)] rounded-[8px] text-xs text-[#1F1B16] placeholder:text-[#6E655A] focus:outline-none focus:border-[#B8332A] focus:bg-[#FDFBF7] transition-colors"
            />
          </div>
        </div>
      )}

      {/* Tab 3: Good Samaritan Law */}
      {activeTab === "legal" && (
        <div className="bg-[#FDFBF7] border border-[rgba(31,27,22,0.08)] rounded-[14px] p-6 space-y-5">
          <div className="flex items-start gap-3 pb-4 border-b border-[rgba(31,27,22,0.08)]">
            <span className="w-9 h-9 rounded-[8px] bg-[#15803D]/[0.08] border border-[#15803D]/20 flex items-center justify-center text-[#15803D] shrink-0">
              <ShieldCheck className="w-5 h-5" strokeWidth={1.5} />
            </span>
            <div>
              <h3 className="text-base font-medium text-[#1F1B16]">
                {GOOD_SAMARITAN_LAW.title}
              </h3>
              <p className="text-xs text-[#6E655A] mt-0.5 font-mono">
                {GOOD_SAMARITAN_LAW.statute}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-4 rounded-[12px] bg-[#EFE9DF]/65 border border-[rgba(31,27,22,0.08)] space-y-1.5 text-xs text-[#5E554A] leading-relaxed">
              <h4 className="font-medium text-[#1F1B16] text-sm">
                Bystander legal immunity
              </h4>
              <p>{GOOD_SAMARITAN_LAW.protectionSummary}</p>
            </div>

            <div className="p-4 rounded-[12px] bg-[#B8332A]/[0.06] border border-[#B8332A]/20 space-y-1.5 text-xs text-[#5E554A] leading-relaxed">
              <h4 className="font-medium text-[#99261E] text-sm">
                Mandatory hospital stabilization
              </h4>
              <p>{GOOD_SAMARITAN_LAW.hospitalMandate}</p>
            </div>
          </div>

          <div className="p-4 rounded-[12px] bg-[#F2ECE1]/80 border border-[rgba(31,27,22,0.08)] text-xs space-y-2.5">
            <div className="font-medium text-[#1F1B16]">
              Bystander notice (Hindi &amp; English)
            </div>
            <p className="text-[#5E554A] leading-relaxed">
              &ldquo;सड़क दुर्घटना या आपातकाल में किसी महिला यात्री की मदद करने वाले नागरिक को पुलिस द्वारा किसी भी पूछताछ या कानूनी परेशानी का सामना नहीं करना पड़ेगा (धारा 134A मोटर वाहन अधिनियम)।&rdquo;
            </p>
            <p className="text-[#6E655A] leading-relaxed">
              &ldquo;Any citizen assisting an injured traveler is shielded from civil liability and police detention. Hospitals cannot refuse stabilization care or demand upfront fee deposits.&rdquo;
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
