"use client";

import React, { useRef, useState } from "react";
import {
  Camera,
  CheckCircle2,
  CreditCard,
  Edit3,
  FileText,
  Printer,
  SlidersHorizontal,
  Sparkles,
  Trash2,
} from "lucide-react";
import {
  BLOOD_GROUP_OPTIONS,
  CITY_POLICE_DIRECTORY,
  SAMPLE_DOSSIER,
  buildDossierQrPayload,
  createInitialDossierData,
  deriveSafetyCardId,
  validateDossierForm,
} from "../data";
import type {
  DossierFormErrors,
  DossierReadyView,
  DossierStep,
  TripDossierData,
  TrustedContactSummary,
} from "../types";
import { PocketSafetyCard } from "./PocketSafetyCard";
import { QrCodeMatrix } from "./QrCodeMatrix";

const ALLOWED_PHOTO_MIME_TYPES = new Set([
  "image/png",
  "image/jpeg",
  "image/webp",
]);
const MAX_PHOTO_BYTES = 5 * 1024 * 1024;
const MAX_PHOTO_DIMENSION = 320;

export function TripDossierHub() {
  const [step, setStep] = useState<DossierStep>("form");
  const [activeView, setActiveView] = useState<DossierReadyView>("pocket_card");
  const [dossier, setDossier] = useState<TripDossierData>(() =>
    createInitialDossierData(),
  );
  const [selectedCityIndex, setSelectedCityIndex] = useState(0);
  const [errors, setErrors] = useState<DossierFormErrors>({});
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const clearError = (field: keyof DossierFormErrors) => {
    setErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
  };

  const handleCitySelect = (index: number) => {
    const selectedPolice = CITY_POLICE_DIRECTORY[index];
    if (!selectedPolice) return;
    setSelectedCityIndex(index);
    clearError("tripDestination");
    clearError("policeStationName");
    clearError("policeHelpline");
    setDossier((prev) => ({
      ...prev,
      tripDestination: selectedPolice.city,
      police: { ...selectedPolice },
    }));
  };

  const updateContact = (
    index: number,
    patch: Partial<TrustedContactSummary>,
  ) => {
    setDossier((prev) => {
      const nextContacts = [...prev.contacts];
      const existing = nextContacts[index] ?? {
        name: "",
        relation: "",
        phone: "",
      };
      nextContacts[index] = { ...existing, ...patch };
      return { ...prev, contacts: nextContacts };
    });
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!ALLOWED_PHOTO_MIME_TYPES.has(file.type)) {
      setErrors((prev) => ({
        ...prev,
        photo: "Please upload a PNG, JPEG, or WebP image.",
      }));
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
      return;
    }

    if (file.size > MAX_PHOTO_BYTES) {
      setErrors((prev) => ({
        ...prev,
        photo: "Photo must be 5 MB or smaller.",
      }));
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
      return;
    }

    const reader = new FileReader();
    reader.onerror = () => {
      setErrors((prev) => ({
        ...prev,
        photo: "Unable to read the selected image file.",
      }));
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    };

    reader.onload = () => {
      const rawDataUrl = reader.result;
      if (typeof rawDataUrl !== "string") {
        setErrors((prev) => ({
          ...prev,
          photo: "Unable to process the selected image file.",
        }));
        return;
      }

      const canvas = document.createElement("canvas");
      const ctx = canvas.getContext("2d");

      if (!ctx || typeof Image === "undefined") {
        clearError("photo");
        setDossier((prev) => ({ ...prev, photoDataUrl: rawDataUrl }));
        return;
      }

      const img = new Image();
      img.onerror = () => {
        setErrors((prev) => ({
          ...prev,
          photo: "Selected file could not be decoded as a valid image.",
        }));
        if (fileInputRef.current) {
          fileInputRef.current.value = "";
        }
      };
      img.onload = () => {
        const longestSide = Math.max(img.width, img.height, 1);
        const scale = Math.min(1, MAX_PHOTO_DIMENSION / longestSide);
        const targetWidth = Math.max(1, Math.round(img.width * scale));
        const targetHeight = Math.max(1, Math.round(img.height * scale));

        canvas.width = targetWidth;
        canvas.height = targetHeight;
        ctx.fillStyle = "#FFFFFF";
        ctx.fillRect(0, 0, targetWidth, targetHeight);
        ctx.drawImage(img, 0, 0, targetWidth, targetHeight);

        try {
          const compressed = canvas.toDataURL("image/jpeg", 0.85);
          clearError("photo");
          setDossier((prev) => ({ ...prev, photoDataUrl: compressed }));
        } catch {
          clearError("photo");
          setDossier((prev) => ({ ...prev, photoDataUrl: rawDataUrl }));
        }
      };
      img.src = rawDataUrl;
    };

    reader.readAsDataURL(file);
  };

  const handleRemovePhoto = () => {
    clearError("photo");
    setDossier((prev) => ({ ...prev, photoDataUrl: undefined }));
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleFillSampleDemo = () => {
    setDossier({
      ...SAMPLE_DOSSIER,
      photoDataUrl: undefined,
      medical: { ...SAMPLE_DOSSIER.medical },
      contacts: SAMPLE_DOSSIER.contacts.map((c) => ({ ...c })),
      stay: { ...SAMPLE_DOSSIER.stay },
      police: { ...SAMPLE_DOSSIER.police },
    });
    setSelectedCityIndex(0);
    setErrors({});
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleGenerateCard = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const validationErrors = validateDossierForm(dossier);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }
    setErrors({});
    setActiveView("pocket_card");
    setStep("ready");
  };

  const handleEditDetails = () => {
    setStep("form");
  };

  const handlePrint = () => {
    if (typeof window !== "undefined") {
      window.print();
    }
  };

  const secondaryContact = dossier.contacts[1] ?? {
    name: "",
    relation: "",
    phone: "",
  };
  const activeContacts = dossier.contacts.filter(
    (c) => c.name.trim() || c.phone.trim(),
  );
  const qrPayload = buildDossierQrPayload(dossier);
  const cardId = deriveSafetyCardId(dossier);

  return (
    <div className="space-y-6">
      {step === "form" && (
        <form
          onSubmit={handleGenerateCard}
          noValidate
          className="print:hidden bg-[#FFFFFF] border border-[rgba(31,27,22,0.1)] border-t-[3px] border-t-[#7C2D56] rounded-[14px] p-5 sm:p-6 space-y-6 shadow-[0_2px_6px_rgba(14,77,82,0.05)]"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[rgba(31,27,22,0.08)]">
            <div className="flex items-start gap-2.5">
              <span className="w-8 h-8 rounded-[8px] bg-[#F8EAF1] text-[#7C2D56] flex items-center justify-center shrink-0 mt-0.5">
                <SlidersHorizontal className="w-4 h-4" strokeWidth={1.6} />
              </span>
              <div>
                <h2 className="text-base font-medium text-[#1F1B16]">
                  Step 1 &middot; Enter your travel safety card details
                </h2>
                <p className="text-xs text-[#6E655A] mt-0.5">
                  Session-only form: data stays in memory and is never saved to browser storage.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleFillSampleDemo}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-[#F5EFE6] hover:bg-[#E7E0D3] text-[#1F1B16] border border-[rgba(31,27,22,0.14)] font-medium text-xs rounded-[8px] transition-colors cursor-pointer shrink-0 self-start sm:self-auto"
            >
              <Sparkles className="w-3.5 h-3.5 text-[#7C2D56]" strokeWidth={1.6} />
              <span>Fill sample demo</span>
            </button>
          </div>

          {/* Section 1: Traveler & Trip */}
          <section className="space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[#0E4D52]">
              Traveler &amp; Itinerary
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-xs">
              <div className="space-y-1.5">
                <label
                  htmlFor="traveler-name"
                  className="block font-medium text-[#1F1B16]"
                >
                  Traveler full name *
                </label>
                <input
                  id="traveler-name"
                  type="text"
                  value={dossier.travelerName}
                  onChange={(e) => {
                    clearError("travelerName");
                    setDossier({ ...dossier, travelerName: e.target.value });
                  }}
                  placeholder="e.g. Priya Sharma"
                  aria-invalid={Boolean(errors.travelerName)}
                  className="w-full px-3 py-2.5 bg-[#EFE9DF]/70 border border-[rgba(31,27,22,0.14)] rounded-[8px] text-[#1F1B16] focus:outline-none focus:border-[#B8332A] focus:bg-[#FDFBF7] transition-colors"
                />
                {errors.travelerName && (
                  <p role="alert" className="text-[11px] text-[#B8332A]">
                    {errors.travelerName}
                  </p>
                )}
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="destination-city"
                  className="block font-medium text-[#1F1B16]"
                >
                  Destination city / region *
                </label>
                <select
                  id="destination-city"
                  value={selectedCityIndex}
                  onChange={(e) => handleCitySelect(Number(e.target.value))}
                  aria-invalid={Boolean(errors.tripDestination)}
                  className="w-full px-3 py-2.5 bg-[#EFE9DF]/70 border border-[rgba(31,27,22,0.14)] rounded-[8px] text-[#1F1B16] focus:outline-none focus:border-[#B8332A] focus:bg-[#FDFBF7] transition-colors"
                >
                  {CITY_POLICE_DIRECTORY.map((police, idx) => (
                    <option key={police.city} value={idx}>
                      {police.city}
                    </option>
                  ))}
                </select>
                {errors.tripDestination && (
                  <p role="alert" className="text-[11px] text-[#B8332A]">
                    {errors.tripDestination}
                  </p>
                )}
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="travel-dates"
                  className="block font-medium text-[#1F1B16]"
                >
                  Travel dates *
                </label>
                <input
                  id="travel-dates"
                  type="text"
                  value={dossier.tripDates}
                  onChange={(e) => {
                    clearError("tripDates");
                    setDossier({ ...dossier, tripDates: e.target.value });
                  }}
                  placeholder="e.g. Nov 25 – Nov 28, 2026"
                  aria-invalid={Boolean(errors.tripDates)}
                  className="w-full px-3 py-2.5 bg-[#EFE9DF]/70 border border-[rgba(31,27,22,0.14)] rounded-[8px] text-[#1F1B16] font-mono focus:outline-none focus:border-[#B8332A] focus:bg-[#FDFBF7] transition-colors"
                />
                {errors.tripDates && (
                  <p role="alert" className="text-[11px] text-[#B8332A]">
                    {errors.tripDates}
                  </p>
                )}
              </div>
            </div>

            {/* Optional Traveler Photo */}
            <div className="p-3.5 rounded-[10px] bg-[#F7F4EE]/70 border border-[rgba(31,27,22,0.12)] flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
              <div className="flex items-center gap-3">
                <div className="w-12 h-14 rounded-[8px] border border-[rgba(31,27,22,0.16)] bg-white flex items-center justify-center shrink-0">
                  {dossier.photoDataUrl ? (
                    /* eslint-disable-next-line @next/next/no-img-element -- traveler photo is a user-provided data URL; next/image cannot optimize it */
                    <img
                      src={dossier.photoDataUrl}
                      alt="Traveler photo preview"
                      className="w-full h-full object-cover rounded-[7px]"
                    />
                  ) : (
                    <Camera className="w-4 h-4 text-[#6E655A]" strokeWidth={1.6} />
                  )}
                </div>
                <div className="space-y-1">
                  <label
                    htmlFor="traveler-photo"
                    className="block font-medium text-[#1F1B16]"
                  >
                    Optional traveler photo (PNG, JPEG, or WebP, max 5 MB)
                  </label>
                  <input
                    ref={fileInputRef}
                    id="traveler-photo"
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    onChange={handlePhotoUpload}
                    className="block w-full text-[11px] text-[#5E554A] file:mr-3 file:py-1.5 file:px-3 file:rounded-[6px] file:border file:border-[rgba(31,27,22,0.16)] file:text-xs file:font-medium file:bg-white file:text-[#1F1B16] hover:file:bg-[#EFE9DF] cursor-pointer"
                  />
                  {errors.photo && (
                    <p role="alert" className="text-[11px] text-[#B8332A]">
                      {errors.photo}
                    </p>
                  )}
                </div>
              </div>

              {dossier.photoDataUrl && (
                <button
                  type="button"
                  onClick={handleRemovePhoto}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white hover:bg-[#FDECEC] text-[#99261E] border border-[#B8332A]/30 rounded-[7px] text-xs font-medium cursor-pointer self-start sm:self-center shrink-0"
                >
                  <Trash2 className="w-3.5 h-3.5" strokeWidth={1.6} />
                  <span>Remove photo</span>
                </button>
              )}
            </div>
          </section>

          {/* Section 2: Medical Vitals */}
          <section className="space-y-3 pt-2 border-t border-[rgba(31,27,22,0.08)]">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[#0E4D52]">
              Medical Emergency Vitals
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
              <div className="space-y-1.5">
                <label
                  htmlFor="blood-group"
                  className="block font-medium text-[#1F1B16]"
                >
                  Blood group *
                </label>
                <select
                  id="blood-group"
                  value={dossier.medical.bloodGroup}
                  onChange={(e) => {
                    clearError("bloodGroup");
                    setDossier({
                      ...dossier,
                      medical: { ...dossier.medical, bloodGroup: e.target.value },
                    });
                  }}
                  aria-invalid={Boolean(errors.bloodGroup)}
                  className="w-full px-3 py-2.5 bg-[#EFE9DF]/70 border border-[rgba(31,27,22,0.14)] rounded-[8px] text-[#1F1B16] focus:outline-none focus:border-[#B8332A] focus:bg-[#FDFBF7] transition-colors"
                >
                  {BLOOD_GROUP_OPTIONS.map((group) => (
                    <option key={group} value={group}>
                      {group}
                    </option>
                  ))}
                </select>
                {errors.bloodGroup && (
                  <p role="alert" className="text-[11px] text-[#B8332A]">
                    {errors.bloodGroup}
                  </p>
                )}
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="allergies"
                  className="block font-medium text-[#1F1B16]"
                >
                  Allergies
                </label>
                <input
                  id="allergies"
                  type="text"
                  value={dossier.medical.allergies}
                  onChange={(e) =>
                    setDossier({
                      ...dossier,
                      medical: { ...dossier.medical, allergies: e.target.value },
                    })
                  }
                  placeholder="e.g. Penicillin, Peanuts"
                  className="w-full px-3 py-2.5 bg-[#EFE9DF]/70 border border-[rgba(31,27,22,0.14)] rounded-[8px] text-[#1F1B16] placeholder:text-[#6E655A] focus:outline-none focus:border-[#B8332A] focus:bg-[#FDFBF7] transition-colors"
                />
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="medical-conditions"
                  className="block font-medium text-[#1F1B16]"
                >
                  Pre-existing conditions
                </label>
                <input
                  id="medical-conditions"
                  type="text"
                  value={dossier.medical.preExistingConditions}
                  onChange={(e) =>
                    setDossier({
                      ...dossier,
                      medical: {
                        ...dossier.medical,
                        preExistingConditions: e.target.value,
                      },
                    })
                  }
                  placeholder="e.g. Mild Asthma"
                  className="w-full px-3 py-2.5 bg-[#EFE9DF]/70 border border-[rgba(31,27,22,0.14)] rounded-[8px] text-[#1F1B16] placeholder:text-[#6E655A] focus:outline-none focus:border-[#B8332A] focus:bg-[#FDFBF7] transition-colors"
                />
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="emergency-medications"
                  className="block font-medium text-[#1F1B16]"
                >
                  Emergency medications
                </label>
                <input
                  id="emergency-medications"
                  type="text"
                  value={dossier.medical.emergencyMedications}
                  onChange={(e) =>
                    setDossier({
                      ...dossier,
                      medical: {
                        ...dossier.medical,
                        emergencyMedications: e.target.value,
                      },
                    })
                  }
                  placeholder="e.g. Salbutamol Inhaler"
                  className="w-full px-3 py-2.5 bg-[#EFE9DF]/70 border border-[rgba(31,27,22,0.14)] rounded-[8px] text-[#1F1B16] placeholder:text-[#6E655A] focus:outline-none focus:border-[#B8332A] focus:bg-[#FDFBF7] transition-colors"
                />
              </div>
            </div>
          </section>

          {/* Section 3: Hotel / Stay */}
          <section className="space-y-3 pt-2 border-t border-[rgba(31,27,22,0.08)]">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[#0E4D52]">
              Hotel / Stay Details
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-xs">
              <div className="space-y-1.5">
                <label
                  htmlFor="stay-property"
                  className="block font-medium text-[#1F1B16]"
                >
                  Hotel / stay name *
                </label>
                <input
                  id="stay-property"
                  type="text"
                  value={dossier.stay.propertyName}
                  onChange={(e) => {
                    clearError("stayPropertyName");
                    setDossier({
                      ...dossier,
                      stay: { ...dossier.stay, propertyName: e.target.value },
                    });
                  }}
                  placeholder="e.g. Heritage Haveli Guest House"
                  aria-invalid={Boolean(errors.stayPropertyName)}
                  className="w-full px-3 py-2.5 bg-[#EFE9DF]/70 border border-[rgba(31,27,22,0.14)] rounded-[8px] text-[#1F1B16] focus:outline-none focus:border-[#B8332A] focus:bg-[#FDFBF7] transition-colors"
                />
                {errors.stayPropertyName && (
                  <p role="alert" className="text-[11px] text-[#B8332A]">
                    {errors.stayPropertyName}
                  </p>
                )}
              </div>

              <div className="space-y-1.5 sm:col-span-2 lg:col-span-2">
                <label
                  htmlFor="stay-address"
                  className="block font-medium text-[#1F1B16]"
                >
                  Stay address *
                </label>
                <input
                  id="stay-address"
                  type="text"
                  value={dossier.stay.address}
                  onChange={(e) => {
                    clearError("stayAddress");
                    setDossier({
                      ...dossier,
                      stay: { ...dossier.stay, address: e.target.value },
                    });
                  }}
                  placeholder="e.g. D-14, Subhash Nagar, C-Scheme, Jaipur"
                  aria-invalid={Boolean(errors.stayAddress)}
                  className="w-full px-3 py-2.5 bg-[#EFE9DF]/70 border border-[rgba(31,27,22,0.14)] rounded-[8px] text-[#1F1B16] focus:outline-none focus:border-[#B8332A] focus:bg-[#FDFBF7] transition-colors"
                />
                {errors.stayAddress && (
                  <p role="alert" className="text-[11px] text-[#B8332A]">
                    {errors.stayAddress}
                  </p>
                )}
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="stay-landline"
                  className="block font-medium text-[#1F1B16]"
                >
                  Stay landline / reception *
                </label>
                <input
                  id="stay-landline"
                  type="text"
                  value={dossier.stay.landlinePhone}
                  onChange={(e) => {
                    clearError("stayLandline");
                    setDossier({
                      ...dossier,
                      stay: { ...dossier.stay, landlinePhone: e.target.value },
                    });
                  }}
                  placeholder="e.g. 0141-2374567"
                  aria-invalid={Boolean(errors.stayLandline)}
                  className="w-full px-3 py-2.5 bg-[#EFE9DF]/70 border border-[rgba(31,27,22,0.14)] rounded-[8px] text-[#1F1B16] font-mono focus:outline-none focus:border-[#B8332A] focus:bg-[#FDFBF7] transition-colors"
                />
                {errors.stayLandline && (
                  <p role="alert" className="text-[11px] text-[#B8332A]">
                    {errors.stayLandline}
                  </p>
                )}
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="stay-room"
                  className="block font-medium text-[#1F1B16]"
                >
                  Room number (optional)
                </label>
                <input
                  id="stay-room"
                  type="text"
                  value={dossier.stay.roomNumber ?? ""}
                  onChange={(e) =>
                    setDossier({
                      ...dossier,
                      stay: { ...dossier.stay, roomNumber: e.target.value },
                    })
                  }
                  placeholder="e.g. Room 204"
                  className="w-full px-3 py-2.5 bg-[#EFE9DF]/70 border border-[rgba(31,27,22,0.14)] rounded-[8px] text-[#1F1B16] focus:outline-none focus:border-[#B8332A] focus:bg-[#FDFBF7] transition-colors"
                />
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="stay-checkin"
                  className="block font-medium text-[#1F1B16]"
                >
                  Check-in date / note (optional)
                </label>
                <input
                  id="stay-checkin"
                  type="text"
                  value={dossier.stay.checkInDate}
                  onChange={(e) =>
                    setDossier({
                      ...dossier,
                      stay: { ...dossier.stay, checkInDate: e.target.value },
                    })
                  }
                  placeholder="e.g. 25 Nov 2026"
                  className="w-full px-3 py-2.5 bg-[#EFE9DF]/70 border border-[rgba(31,27,22,0.14)] rounded-[8px] text-[#1F1B16] focus:outline-none focus:border-[#B8332A] focus:bg-[#FDFBF7] transition-colors"
                />
              </div>
            </div>
          </section>

          {/* Section 4: Emergency Contacts */}
          <section className="space-y-3 pt-2 border-t border-[rgba(31,27,22,0.08)]">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[#0E4D52]">
              Emergency Contacts
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
              <div className="space-y-1.5">
                <label
                  htmlFor="primary-contact-name"
                  className="block font-medium text-[#1F1B16]"
                >
                  Primary contact name *
                </label>
                <input
                  id="primary-contact-name"
                  type="text"
                  value={dossier.contacts[0]?.name ?? ""}
                  onChange={(e) => {
                    clearError("primaryContactName");
                    updateContact(0, { name: e.target.value });
                  }}
                  placeholder="e.g. Sunita Sharma"
                  aria-invalid={Boolean(errors.primaryContactName)}
                  className="w-full px-3 py-2.5 bg-[#EFE9DF]/70 border border-[rgba(31,27,22,0.14)] rounded-[8px] text-[#1F1B16] focus:outline-none focus:border-[#B8332A] focus:bg-[#FDFBF7] transition-colors"
                />
                {errors.primaryContactName && (
                  <p role="alert" className="text-[11px] text-[#B8332A]">
                    {errors.primaryContactName}
                  </p>
                )}
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="primary-contact-relation"
                  className="block font-medium text-[#1F1B16]"
                >
                  Primary contact relation
                </label>
                <input
                  id="primary-contact-relation"
                  type="text"
                  value={dossier.contacts[0]?.relation ?? ""}
                  onChange={(e) => updateContact(0, { relation: e.target.value })}
                  placeholder="e.g. Mother"
                  className="w-full px-3 py-2.5 bg-[#EFE9DF]/70 border border-[rgba(31,27,22,0.14)] rounded-[8px] text-[#1F1B16] focus:outline-none focus:border-[#B8332A] focus:bg-[#FDFBF7] transition-colors"
                />
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="primary-contact-phone"
                  className="block font-medium text-[#1F1B16]"
                >
                  Primary contact phone *
                </label>
                <input
                  id="primary-contact-phone"
                  type="text"
                  value={dossier.contacts[0]?.phone ?? ""}
                  onChange={(e) => {
                    clearError("primaryContactPhone");
                    updateContact(0, { phone: e.target.value });
                  }}
                  placeholder="e.g. +91 98765 43210"
                  aria-invalid={Boolean(errors.primaryContactPhone)}
                  className="w-full px-3 py-2.5 bg-[#EFE9DF]/70 border border-[rgba(31,27,22,0.14)] rounded-[8px] text-[#1F1B16] font-mono focus:outline-none focus:border-[#B8332A] focus:bg-[#FDFBF7] transition-colors"
                />
                {errors.primaryContactPhone && (
                  <p role="alert" className="text-[11px] text-[#B8332A]">
                    {errors.primaryContactPhone}
                  </p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
              <div className="space-y-1.5">
                <label
                  htmlFor="secondary-contact-name"
                  className="block font-medium text-[#1F1B16]"
                >
                  Secondary contact name (optional)
                </label>
                <input
                  id="secondary-contact-name"
                  type="text"
                  value={secondaryContact.name}
                  onChange={(e) => updateContact(1, { name: e.target.value })}
                  placeholder="e.g. Rohit Sharma"
                  className="w-full px-3 py-2.5 bg-[#EFE9DF]/70 border border-[rgba(31,27,22,0.14)] rounded-[8px] text-[#1F1B16] focus:outline-none focus:border-[#B8332A] focus:bg-[#FDFBF7] transition-colors"
                />
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="secondary-contact-relation"
                  className="block font-medium text-[#1F1B16]"
                >
                  Secondary contact relation
                </label>
                <input
                  id="secondary-contact-relation"
                  type="text"
                  value={secondaryContact.relation}
                  onChange={(e) => updateContact(1, { relation: e.target.value })}
                  placeholder="e.g. Brother"
                  className="w-full px-3 py-2.5 bg-[#EFE9DF]/70 border border-[rgba(31,27,22,0.14)] rounded-[8px] text-[#1F1B16] focus:outline-none focus:border-[#B8332A] focus:bg-[#FDFBF7] transition-colors"
                />
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="secondary-contact-phone"
                  className="block font-medium text-[#1F1B16]"
                >
                  Secondary contact phone
                </label>
                <input
                  id="secondary-contact-phone"
                  type="text"
                  value={secondaryContact.phone}
                  onChange={(e) => updateContact(1, { phone: e.target.value })}
                  placeholder="e.g. +91 98990 12345"
                  className="w-full px-3 py-2.5 bg-[#EFE9DF]/70 border border-[rgba(31,27,22,0.14)] rounded-[8px] text-[#1F1B16] font-mono focus:outline-none focus:border-[#B8332A] focus:bg-[#FDFBF7] transition-colors"
                />
              </div>
            </div>
          </section>

          {/* Section 5: Local Police Jurisdiction */}
          <section className="space-y-3 pt-2 border-t border-[rgba(31,27,22,0.08)]">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[#0E4D52]">
              Local Police &amp; Women Helpdesk
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
              <div className="space-y-1.5">
                <label
                  htmlFor="police-station"
                  className="block font-medium text-[#1F1B16]"
                >
                  Local police station *
                </label>
                <input
                  id="police-station"
                  type="text"
                  value={dossier.police.stationName}
                  onChange={(e) => {
                    clearError("policeStationName");
                    setDossier({
                      ...dossier,
                      police: { ...dossier.police, stationName: e.target.value },
                    });
                  }}
                  aria-invalid={Boolean(errors.policeStationName)}
                  className="w-full px-3 py-2.5 bg-[#EFE9DF]/70 border border-[rgba(31,27,22,0.14)] rounded-[8px] text-[#1F1B16] focus:outline-none focus:border-[#B8332A] focus:bg-[#FDFBF7] transition-colors"
                />
                {errors.policeStationName && (
                  <p role="alert" className="text-[11px] text-[#B8332A]">
                    {errors.policeStationName}
                  </p>
                )}
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="police-landline"
                  className="block font-medium text-[#1F1B16]"
                >
                  Police station landline
                </label>
                <input
                  id="police-landline"
                  type="text"
                  value={dossier.police.landlinePhone}
                  onChange={(e) => {
                    clearError("policeHelpline");
                    setDossier({
                      ...dossier,
                      police: { ...dossier.police, landlinePhone: e.target.value },
                    });
                  }}
                  className="w-full px-3 py-2.5 bg-[#EFE9DF]/70 border border-[rgba(31,27,22,0.14)] rounded-[8px] text-[#1F1B16] font-mono focus:outline-none focus:border-[#B8332A] focus:bg-[#FDFBF7] transition-colors"
                />
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="police-helpline"
                  className="block font-medium text-[#1F1B16]"
                >
                  Women helpdesk helpline *
                </label>
                <input
                  id="police-helpline"
                  type="text"
                  value={dossier.police.womenHelpdeskPhone}
                  onChange={(e) => {
                    clearError("policeHelpline");
                    setDossier({
                      ...dossier,
                      police: {
                        ...dossier.police,
                        womenHelpdeskPhone: e.target.value,
                      },
                    });
                  }}
                  aria-invalid={Boolean(errors.policeHelpline)}
                  className="w-full px-3 py-2.5 bg-[#EFE9DF]/70 border border-[rgba(31,27,22,0.14)] rounded-[8px] text-[#1F1B16] font-mono focus:outline-none focus:border-[#B8332A] focus:bg-[#FDFBF7] transition-colors"
                />
                {errors.policeHelpline && (
                  <p role="alert" className="text-[11px] text-[#B8332A]">
                    {errors.policeHelpline}
                  </p>
                )}
              </div>
            </div>
          </section>

          {/* Submit */}
          <div className="pt-3 border-t border-[rgba(31,27,22,0.08)] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <p className="text-[11px] text-[#6E655A]">
              Required fields marked with *. Your card includes a scannable offline QR code.
            </p>
            <button
              type="submit"
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-[#0E4D52] hover:bg-[#09363A] text-[#FFFFFF] font-medium text-xs rounded-[8px] transition-colors cursor-pointer shrink-0"
            >
              <CreditCard className="w-4 h-4" strokeWidth={1.6} />
              <span>Generate Safety Card</span>
            </button>
          </div>
        </form>
      )}

      {step === "ready" && (
        <div className="space-y-5">
          {/* Card Ready Toolbar */}
          <div className="print:hidden bg-[#FFFFFF] border border-[rgba(31,27,22,0.1)] border-t-[3px] border-t-[#0E4D52] rounded-[14px] p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4 shadow-[0_2px_6px_rgba(14,77,82,0.05)]">
            <div className="flex items-start gap-2.5">
              <span className="w-8 h-8 rounded-[8px] bg-[#E7F7EE] border border-[#15803D]/25 text-[#15803D] flex items-center justify-center shrink-0 mt-0.5">
                <CheckCircle2 className="w-4 h-4" strokeWidth={1.7} />
              </span>
              <div>
                <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#15803D]">
                  <span>Card Ready &middot; Session Only</span>
                </div>
                <p className="text-xs text-[#6E655A] mt-0.5">
                  Display this digital card on screen, switch to the full A4 dossier, or print / save as PDF.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              <div
                role="tablist"
                aria-label="Safety card view mode"
                className="flex items-center bg-[#F5EFE6] border border-[rgba(31,27,22,0.1)] rounded-[10px] p-1 text-xs"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeView === "pocket_card"}
                  onClick={() => setActiveView("pocket_card")}
                  className={`px-3 py-1.5 rounded-[7px] font-medium transition-colors cursor-pointer flex items-center gap-1.5 ${
                    activeView === "pocket_card"
                      ? "bg-[#0E4D52] text-[#FFFFFF]"
                      : "text-[#5E554A] hover:text-[#1F1B16]"
                  }`}
                >
                  <CreditCard className="w-3.5 h-3.5" strokeWidth={1.6} />
                  <span>Pocket card</span>
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeView === "full_dossier"}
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
                onClick={handleEditDetails}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-[#F5EFE6] hover:bg-[#E7E0D3] text-[#1F1B16] border border-[rgba(31,27,22,0.14)] font-medium text-xs rounded-[8px] transition-colors cursor-pointer"
              >
                <Edit3 className="w-3.5 h-3.5" strokeWidth={1.6} />
                <span>Edit details</span>
              </button>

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

          {/* Pocket Card View */}
          {activeView === "pocket_card" && (
            <div className="space-y-3">
              <PocketSafetyCard dossier={dossier} />
              <p className="print:hidden text-center text-xs text-[#6E655A]">
                Show this screen or print at 100% scale
              </p>
            </div>
          )}

          {/* Full A4 Dossier View */}
          {activeView === "full_dossier" && (
            <div className="bg-white text-[#1F1B16] p-5 sm:p-8 rounded-[14px] border border-[rgba(31,27,22,0.16)] max-w-3xl mx-auto shadow-[0_12px_32px_-16px_rgba(31,27,22,0.16)] print:max-w-none print:p-0 print:border-none print:shadow-none space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-start justify-between border-b border-[#1F1B16] pb-4 gap-4">
                <div>
                  <div className="text-xs font-medium text-[#99261E]">
                    HerRoute Safety Dossier &middot; {cardId}
                  </div>
                  <h2 className="font-display text-2xl font-normal text-[#1F1B16]">
                    Official Solo Trip Safety Sheet
                  </h2>
                  <p className="text-xs text-[#5E554A] mt-0.5">
                    Printed verification sheet prepared for solo travel across India.
                  </p>
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  <div className="text-left sm:text-right font-mono tabular-nums text-xs space-y-0.5">
                    <div className="font-semibold text-[#1F1B16]">SOS: 112</div>
                    <div className="text-[#5E554A]">Women Power: 1090</div>
                    <div className="text-[#5E554A]">Railway: 139</div>
                  </div>
                  <div className="p-1 border border-[rgba(31,27,22,0.18)] rounded-[6px] bg-white print:border-black">
                    <QrCodeMatrix
                      value={qrPayload}
                      size={72}
                      label="Full A4 dossier QR code"
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 bg-[#F7F4EE]/60 p-4 rounded-[10px] border border-[rgba(31,27,22,0.12)] print:bg-white print:border-black">
                <div className="flex items-start gap-3 min-w-0 break-words">
                  {dossier.photoDataUrl && (
                    /* eslint-disable-next-line @next/next/no-img-element -- traveler photo is a user-provided data URL; next/image cannot optimize it */
                    <img
                      src={dossier.photoDataUrl}
                      alt={`${dossier.travelerName.trim() || "Traveler"} portrait`}
                      className="w-14 h-16 object-cover rounded-[6px] border border-[rgba(31,27,22,0.2)] shrink-0 print:border-black"
                    />
                  )}
                  <div className="min-w-0 break-words">
                    <div className="text-[11px] font-medium text-[#6E655A]">
                      Traveler identity
                    </div>
                    <div className="text-base font-medium text-[#1F1B16] mt-0.5 break-words">
                      {dossier.travelerName}
                    </div>
                    <div className="text-xs text-[#5E554A] mt-1 break-words">
                      Destination:{" "}
                      <strong className="font-medium text-[#1F1B16]">
                        {dossier.tripDestination}
                      </strong>
                    </div>
                    <div className="text-xs text-[#5E554A] break-words">
                      Dates:{" "}
                      <strong className="font-mono font-medium text-[#1F1B16]">
                        {dossier.tripDates}
                      </strong>
                    </div>
                  </div>
                </div>

                <div className="min-w-0 break-words">
                  <div className="text-[11px] font-medium text-[#6E655A]">
                    Medical emergency summary
                  </div>
                  <div className="text-sm font-mono font-medium text-[#99261E] mt-0.5 print:text-[#1F1B16]">
                    Blood Group: {dossier.medical.bloodGroup}
                  </div>
                  <div className="text-xs text-[#5E554A] mt-1 break-words">
                    Allergies: {dossier.medical.allergies.trim() || "None declared"}
                  </div>
                  <div className="text-xs text-[#5E554A] break-words">
                    Conditions:{" "}
                    {dossier.medical.preExistingConditions.trim() || "None"}
                  </div>
                  <div className="text-xs text-[#5E554A] break-words">
                    Medications:{" "}
                    {dossier.medical.emergencyMedications.trim() || "None"}
                  </div>
                </div>
              </div>

              <div>
                <h3 className="text-xs font-medium text-[#1F1B16] border-b border-[rgba(31,27,22,0.15)] pb-1.5 mb-2.5">
                  Primary trusted contacts
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  {activeContacts.map((c, i) => {
                    const contactName = c.name.trim() || "Contact";
                    const contactRelation = c.relation.trim();
                    return (
                      <div
                        key={i}
                        className="p-3 rounded-[8px] border border-[rgba(31,27,22,0.15)] bg-[#F7F4EE]/40 print:bg-white print:border-black min-w-0 break-words"
                      >
                        <div className="font-medium text-xs text-[#1F1B16] break-words">
                          {contactRelation
                            ? `${contactName} (${contactRelation})`
                            : contactName}
                        </div>
                        <div className="font-mono tabular-nums text-sm font-medium text-[#99261E] mt-0.5 print:text-[#1F1B16]">
                          {c.phone.trim()}
                        </div>
                        {c.altPhone?.trim() && (
                          <div className="font-mono tabular-nums text-xs text-[#6E655A]">
                            Alt: {c.altPhone.trim()}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              <div>
                <h3 className="text-xs font-medium text-[#1F1B16] border-b border-[rgba(31,27,22,0.15)] pb-1.5 mb-2.5">
                  Accommodation details
                </h3>
                <div className="p-3.5 rounded-[8px] border border-[rgba(31,27,22,0.15)] bg-[#F7F4EE]/40 print:bg-white print:border-black text-xs space-y-1 min-w-0 break-words">
                  <div className="font-medium text-sm text-[#1F1B16] break-words">
                    {dossier.stay.propertyName}
                  </div>
                  <div className="text-[#5E554A] break-words">
                    {dossier.stay.address}
                  </div>
                  <div className="font-mono tabular-nums text-[#1F1B16] flex flex-wrap gap-x-3 gap-y-0.5">
                    <span>Desk Landline: {dossier.stay.landlinePhone}</span>
                    {dossier.stay.roomNumber?.trim() && (
                      <span>Room: {dossier.stay.roomNumber.trim()}</span>
                    )}
                    {dossier.stay.checkInDate.trim() && (
                      <span>Check-In: {dossier.stay.checkInDate.trim()}</span>
                    )}
                  </div>
                </div>
              </div>

              <div>
                <h3 className="text-xs font-medium text-[#1F1B16] border-b border-[rgba(31,27,22,0.15)] pb-1.5 mb-2.5">
                  Local police desk &amp; statutory notice (BNSS 2023)
                </h3>
                <div className="p-3.5 rounded-[8px] border border-[rgba(31,27,22,0.15)] bg-[#F7F4EE]/40 print:bg-white print:border-black text-xs space-y-2.5 min-w-0 break-words">
                  <div>
                    <div className="font-medium text-[#1F1B16] break-words">
                      {dossier.police.stationName}
                    </div>
                    <div className="text-[#5E554A] break-words">
                      {dossier.police.address}
                    </div>
                    <div className="font-mono tabular-nums text-[#1F1B16] mt-0.5">
                      {dossier.police.landlinePhone.trim() && (
                        <span>
                          Station: {dossier.police.landlinePhone.trim()}
                        </span>
                      )}
                      {dossier.police.landlinePhone.trim() &&
                        dossier.police.womenHelpdeskPhone.trim() && (
                          <span> &middot; </span>
                        )}
                      {dossier.police.womenHelpdeskPhone.trim() && (
                        <span>
                          Women Desk: {dossier.police.womenHelpdeskPhone.trim()}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="p-3 rounded-[8px] bg-[#EFE9DF]/70 border border-[rgba(31,27,22,0.12)] text-[11px] leading-relaxed text-[#1F1B16] print:bg-white print:border-black">
                    <div className="font-medium mb-1">
                      Notice to law enforcement:
                    </div>
                    <pre className="whitespace-pre-wrap font-sans break-words">
                      {dossier.legalRightsNotice}
                    </pre>
                  </div>
                </div>
              </div>

              <div className="text-center text-[11px] text-[#6E655A] pt-3 border-t border-[rgba(31,27,22,0.12)]">
                Generated via HerRoute &middot; Safety reference for solo women traveling in India.
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
