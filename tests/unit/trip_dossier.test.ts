import React from "react";
import { describe, it, expect, afterEach, vi } from "vitest";
import "@testing-library/jest-dom/vitest";
import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import {
  CITY_POLICE_DIRECTORY,
  BNSS_LEGAL_RIGHTS_SUMMARY,
  SAMPLE_DOSSIER,
  BLOOD_GROUP_OPTIONS,
  createInitialDossierData,
  validateDossierForm,
  deriveSafetyCardId,
  buildDossierQrPayload,
} from "@/features/dossier/data";
import { TripDossierHub } from "@/features/dossier/components/TripDossierHub";
import { PocketSafetyCard } from "@/features/dossier/components/PocketSafetyCard";
import { QrCodeMatrix } from "@/features/dossier/components/QrCodeMatrix";
import type { TripDossierData } from "@/features/dossier/types";

describe("Phase 21: Offline Pocket Emergency Safety Card & Printable Dossier Tests", () => {
  describe("1. City Police Station & Women Helpdesk Directory Invariants", () => {
    it("ensures major Indian solo travel destinations are indexed with complete station data", () => {
      expect(CITY_POLICE_DIRECTORY.length).toBeGreaterThanOrEqual(8);

      const cities = CITY_POLICE_DIRECTORY.map((c) => c.city);
      expect(cities.some((c) => c.includes("Jaipur"))).toBe(true);
      expect(cities.some((c) => c.includes("New Delhi"))).toBe(true);
      expect(cities.some((c) => c.includes("Mumbai"))).toBe(true);
      expect(cities.some((c) => c.includes("Bengaluru"))).toBe(true);
      expect(cities.some((c) => c.includes("Goa"))).toBe(true);
      expect(cities.some((c) => c.includes("Manali"))).toBe(true);
      expect(cities.some((c) => c.includes("Agra"))).toBe(true);
      expect(cities.some((c) => c.includes("Varanasi"))).toBe(true);
    });

    it("verifies every police station entry provides working landlines and women helpdesks", () => {
      CITY_POLICE_DIRECTORY.forEach((p) => {
        expect(p.stationName.length).toBeGreaterThan(10);
        expect(p.address.length).toBeGreaterThan(15);
        expect(p.landlinePhone.length).toBeGreaterThan(8);
        expect(p.womenHelpdeskPhone.length).toBeGreaterThan(2);
      });
    });

    it("verifies Jaipur police entry specifies Kotwali and Women Police Station North", () => {
      const jaipur = CITY_POLICE_DIRECTORY.find((p) => p.city.includes("Jaipur"));
      expect(jaipur).toBeDefined();
      if (!jaipur) return;

      expect(jaipur.stationName).toContain("Kotwali Police Station");
      expect(jaipur.landlinePhone).toBe("0141-2601243");
      expect(jaipur.womenHelpdeskPhone).toContain("1090");
    });
  });

  describe("2. BNSS 2023 Statutory Protection Notice Invariants", () => {
    it("verifies the printed legal notice cites Bharatiya Nagarik Suraksha Sanhita (BNSS) 2023", () => {
      expect(BNSS_LEGAL_RIGHTS_SUMMARY).toContain("BHARATIYA NAGARIK SURAKSHA SANHITA (BNSS) 2023");
    });

    it("verifies Zero FIR Section 173(1) and Section 199 BNS penalty citation", () => {
      expect(BNSS_LEGAL_RIGHTS_SUMMARY).toContain("ZERO FIR");
      expect(BNSS_LEGAL_RIGHTS_SUMMARY).toContain("Section 173(1) BNSS");
      expect(BNSS_LEGAL_RIGHTS_SUMMARY).toContain("Section 199 BNS");
    });

    it("verifies sunset-to-sunrise night arrest immunity for women under Section 35(4)", () => {
      expect(BNSS_LEGAL_RIGHTS_SUMMARY).toContain("NIGHT ARREST IMMUNITY");
      expect(BNSS_LEGAL_RIGHTS_SUMMARY).toContain("Section 35(4) BNSS");
      expect(BNSS_LEGAL_RIGHTS_SUMMARY).toContain("sunset and before sunrise");
    });

    it("verifies female police officer arrest mandate under Section 35(3)", () => {
      expect(BNSS_LEGAL_RIGHTS_SUMMARY).toContain("FEMALE OFFICER MANDATE");
      expect(BNSS_LEGAL_RIGHTS_SUMMARY).toContain("Section 35(3) BNSS");
    });

    it("verifies free emergency medical aid in all hospitals under Section 396", () => {
      expect(BNSS_LEGAL_RIGHTS_SUMMARY).toContain("FREE EMERGENCY MEDICAL AID");
      expect(BNSS_LEGAL_RIGHTS_SUMMARY).toContain("Section 396 BNSS");
    });

    it("verifies statutory helplines: NALSA 15100, NCW 7827170170, and Police 112", () => {
      expect(BNSS_LEGAL_RIGHTS_SUMMARY).toContain("15100");
      expect(BNSS_LEGAL_RIGHTS_SUMMARY).toContain("7827170170");
      expect(BNSS_LEGAL_RIGHTS_SUMMARY).toContain("112");
    });
  });

  describe("3. Trip Dossier & Wallet Card Model Invariants", () => {
    it("ensures sample dossier contains complete medical vitals, stay, and trusted contacts", () => {
      const dossier: TripDossierData = SAMPLE_DOSSIER;

      expect(dossier.travelerName.length).toBeGreaterThan(0);
      expect(dossier.medical.bloodGroup).toMatch(/^[ABO][+-]|\bAB[+-]/);
      expect(dossier.medical.allergies.length).toBeGreaterThan(0);
      expect(dossier.contacts.length).toBeGreaterThanOrEqual(1);

      dossier.contacts.forEach((contact) => {
        expect(contact.name.length).toBeGreaterThan(0);
        expect(contact.phone).toMatch(/^\+91/);
        expect(contact.relation.length).toBeGreaterThan(0);
      });

      expect(dossier.stay.propertyName.length).toBeGreaterThan(0);
      expect(dossier.stay.address.length).toBeGreaterThan(0);
      expect(dossier.stay.landlinePhone.length).toBeGreaterThan(0);
      expect(dossier.police.stationName.length).toBeGreaterThan(0);
    });
  });

  describe("4. Dossier Pure Helpers, Validation, Card ID & QR Payload Bounds", () => {
    it("includes Kolkata, West Bengal in CITY_POLICE_DIRECTORY and initializes blank form defaults", () => {
      const kolkata = CITY_POLICE_DIRECTORY.find((c) =>
        c.city.includes("Kolkata"),
      );
      expect(kolkata).toBeDefined();
      expect(kolkata?.stationName).toContain("Lalbazar");
      expect(kolkata?.womenHelpdeskPhone).toContain("1091");

      const initial = createInitialDossierData();
      expect(initial.travelerName).toBe("");
      expect(initial.tripDates).toBe("");
      expect(initial.photoDataUrl).toBeUndefined();
      expect(initial.tripDestination).toBe(CITY_POLICE_DIRECTORY[0].city);
      expect(BLOOD_GROUP_OPTIONS).toContain(initial.medical.bloodGroup);
    });

    it("validateDossierForm flags all missing required fields and accepts optional blanks", () => {
      const blank = createInitialDossierData();
      const blankErrors = validateDossierForm(blank);

      expect(blankErrors.travelerName).toBeDefined();
      expect(blankErrors.tripDates).toBeDefined();
      expect(blankErrors.stayPropertyName).toBeDefined();
      expect(blankErrors.stayAddress).toBeDefined();
      expect(blankErrors.stayLandline).toBeDefined();
      expect(blankErrors.primaryContactName).toBeDefined();
      expect(blankErrors.primaryContactPhone).toBeDefined();
      expect(blankErrors.tripDestination).toBeUndefined();
      expect(blankErrors.bloodGroup).toBeUndefined();
      expect(blankErrors.policeStationName).toBeUndefined();
      expect(blankErrors.policeHelpline).toBeUndefined();

      const missingPoliceAndMeta: TripDossierData = {
        ...SAMPLE_DOSSIER,
        tripDestination: "   ",
        medical: { ...SAMPLE_DOSSIER.medical, bloodGroup: "" },
        police: {
          ...SAMPLE_DOSSIER.police,
          stationName: "  ",
          landlinePhone: "",
          womenHelpdeskPhone: "",
        },
      };
      const policeErrors = validateDossierForm(missingPoliceAndMeta);
      expect(policeErrors.tripDestination).toBeDefined();
      expect(policeErrors.bloodGroup).toBeDefined();
      expect(policeErrors.policeStationName).toBeDefined();
      expect(policeErrors.policeHelpline).toBeDefined();

      expect(validateDossierForm(SAMPLE_DOSSIER)).toEqual({});

      const minimalValid: TripDossierData = {
        ...SAMPLE_DOSSIER,
        photoDataUrl: undefined,
        medical: {
          bloodGroup: "B+ (Positive)",
          allergies: "",
          preExistingConditions: "",
          emergencyMedications: "",
        },
        stay: {
          propertyName: "Park Street Residency",
          address: "12 Park Street, Kolkata",
          landlinePhone: "033-22291234",
          checkInDate: "",
          roomNumber: "",
        },
        contacts: [{ name: "Meera Sen", relation: "", phone: "+91 98300 11122" }],
      };
      expect(validateDossierForm(minimalValid)).toEqual({});
    });

    it("deriveSafetyCardId is deterministic, handles Unicode/empty inputs, and avoids PAN format", () => {
      const idA1 = deriveSafetyCardId(SAMPLE_DOSSIER);
      const idA2 = deriveSafetyCardId({ ...SAMPLE_DOSSIER });
      const idB = deriveSafetyCardId({
        ...SAMPLE_DOSSIER,
        travelerName: "Ananya Sen",
      });

      expect(idA1).toBe(idA2);
      expect(idA1).not.toBe(idB);
      expect(idA1).toMatch(/^SH-IN-\d{6}$/);
      expect(idA1).not.toMatch(/^[A-Z]{5}[0-9]{4}[A-Z]$/);

      const emptyId = deriveSafetyCardId(createInitialDossierData());
      const unicodeId = deriveSafetyCardId({
        ...SAMPLE_DOSSIER,
        travelerName: "অন্যন্যা সেন",
        tripDestination: "কলকাতা",
      });
      expect(emptyId).toMatch(/^SH-IN-\d{6}$/);
      expect(unicodeId).toMatch(/^SH-IN-\d{6}$/);
    });

    it("buildDossierQrPayload stays <= 550 chars, excludes photoDataUrl, and filters empty contacts/relations", () => {
      const payload = buildDossierQrPayload({
        ...SAMPLE_DOSSIER,
        photoDataUrl: "data:image/png;base64,UNIQUE_PHOTO_BASE64_DO_NOT_ENCODE",
        contacts: [
          { name: "Sunita Sharma", relation: "", phone: "+91 98765 43210" },
          { name: "   ", relation: "   ", phone: "  " },
        ],
      });

      expect(payload).toContain("SAFEHER DIGITAL TRAVEL SAFETY CARD (NOT A PAN CARD)");
      expect(payload).toContain(deriveSafetyCardId(SAMPLE_DOSSIER));
      expect(payload).toContain("Sunita Sharma: +91 98765 43210");
      expect(payload).not.toContain("Sunita Sharma ()");
      expect(payload).not.toContain("UNIQUE_PHOTO_BASE64_DO_NOT_ENCODE");
      expect(payload.length).toBeLessThanOrEqual(550);

      const verboseDossier: TripDossierData = {
        ...SAMPLE_DOSSIER,
        travelerName: "A".repeat(120),
        tripDestination: "B".repeat(120),
        tripDates: "C".repeat(120),
        photoDataUrl: "data:image/jpeg;base64," + "Z".repeat(5000),
        medical: {
          bloodGroup: "AB+ (Positive)",
          allergies: "Allergy ".repeat(30),
          preExistingConditions: "Condition ".repeat(30),
          emergencyMedications: "Medication ".repeat(30),
        },
        stay: {
          propertyName: "Hotel ".repeat(30),
          address: "Address ".repeat(30),
          landlinePhone: "033-12345678901234567890",
          checkInDate: "2026-12-01",
          roomNumber: "PenthouseSuite999999",
        },
        contacts: [
          { name: "ContactOne ".repeat(10), relation: "Relation ".repeat(10), phone: "+91 9876543210123456" },
          { name: "ContactTwo ".repeat(10), relation: "Relation ".repeat(10), phone: "+91 9876543210654321" },
        ],
        police: {
          city: "Kolkata",
          stationName: "PoliceStation ".repeat(20),
          address: "PoliceAddr ".repeat(20),
          landlinePhone: "033-221432300000000",
          womenHelpdeskPhone: "1091 / 100 / 112 / 181",
        },
      };
      const verbosePayload = buildDossierQrPayload(verboseDossier);
      expect(verbosePayload.length).toBeLessThanOrEqual(550);
      expect(verbosePayload).not.toContain("ZZZZ");
    });
  });

  describe("5. QrCodeMatrix Component Invariants", () => {
    afterEach(() => {
      cleanup();
    });

    it("renders a scannable SVG QR matrix for a valid payload", () => {
      const payload = buildDossierQrPayload(SAMPLE_DOSSIER);
      render(
        React.createElement(QrCodeMatrix, {
          value: payload,
          size: 96,
          label: "Test safety QR",
        }),
      );

      const svg = screen.getByRole("img", { name: "Test safety QR" });
      expect(svg.tagName.toLowerCase()).toBe("svg");
      expect(svg.querySelector("rect")).not.toBeNull();
      const path = svg.querySelector("path");
      expect(path).not.toBeNull();
      expect(path?.getAttribute("d")?.length).toBeGreaterThan(20);
    });

    it("renders a safe QR unavailable fallback when value is empty or whitespace", () => {
      render(React.createElement(QrCodeMatrix, { value: "   " }));
      const fallback = screen.getByRole("img", { name: "QR unavailable" });
      expect(fallback).toHaveTextContent("QR unavailable");
    });
  });

  describe("6. /trip-dossier Form -> Card Ready -> Edit & Print Flow", () => {
    afterEach(() => {
      cleanup();
      vi.restoreAllMocks();
    });

    it("starts on Step 1 form, validates empty required fields, and stays on form", () => {
      render(React.createElement(TripDossierHub));

      expect(screen.getByText(/Step 1/i)).toBeInTheDocument();
      expect(screen.queryByText(/Card Ready/i)).not.toBeInTheDocument();

      fireEvent.click(
        screen.getByRole("button", { name: /Generate Safety Card/i }),
      );

      expect(screen.getByText("Enter traveler full name.")).toBeInTheDocument();
      expect(screen.getByText("Enter travel dates.")).toBeInTheDocument();
      expect(screen.getByText("Enter hotel or stay name.")).toBeInTheDocument();
      expect(screen.getByText("Enter stay address.")).toBeInTheDocument();
      expect(
        screen.getByText("Enter stay landline or reception phone."),
      ).toBeInTheDocument();
      expect(
        screen.getByText("Enter primary emergency contact name."),
      ).toBeInTheDocument();
      expect(
        screen.getByText("Enter primary emergency contact phone."),
      ).toBeInTheDocument();
      expect(screen.queryByText(/Card Ready/i)).not.toBeInTheDocument();
    });

    it("rejects image/svg+xml photo uploads and clears photo via Remove photo", async () => {
      vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(null);
      render(React.createElement(TripDossierHub));

      const fileInput = screen.getByLabelText(
        /Optional traveler photo/i,
      ) as HTMLInputElement;

      const svgFile = new File(["<svg></svg>"], "avatar.svg", {
        type: "image/svg+xml",
      });
      fireEvent.change(fileInput, { target: { files: [svgFile] } });

      expect(
        screen.getByText("Please upload a PNG, JPEG, or WebP image."),
      ).toBeInTheDocument();
      expect(
        screen.queryByAltText("Traveler photo preview"),
      ).not.toBeInTheDocument();

      const validPng = new File(["fake-png-bytes"], "traveler.png", {
        type: "image/png",
      });
      fireEvent.change(fileInput, { target: { files: [validPng] } });

      await waitFor(() => {
        expect(
          screen.getByAltText("Traveler photo preview"),
        ).toBeInTheDocument();
      });

      fireEvent.click(screen.getByRole("button", { name: /Remove photo/i }));
      expect(
        screen.queryByAltText("Traveler photo preview"),
      ).not.toBeInTheDocument();
    });

    it("fills form + uploads photo, transitions to Card Ready with non-PAN SafeHer card and QR SVG, and keeps session-only storage", async () => {
      vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(null);
      const localSetSpy = vi.spyOn(Storage.prototype, "setItem");

      render(React.createElement(TripDossierHub));

      fireEvent.change(screen.getByLabelText(/Traveler full name/i), {
        target: { value: "Ananya Sen" },
      });
      const kolkataIdx = CITY_POLICE_DIRECTORY.findIndex((c) =>
        c.city.includes("Kolkata"),
      );
      fireEvent.change(screen.getByLabelText(/Destination city \/ region/i), {
        target: { value: String(kolkataIdx) },
      });
      fireEvent.change(screen.getByLabelText(/Travel dates/i), {
        target: { value: "Dec 12 - Dec 16, 2026" },
      });
      fireEvent.change(screen.getByLabelText(/Blood group/i), {
        target: { value: "AB+ (Positive)" },
      });
      fireEvent.change(screen.getByLabelText(/Allergies/i), {
        target: { value: "Sulfa drugs" },
      });
      fireEvent.change(screen.getByLabelText(/Pre-existing conditions/i), {
        target: { value: "Migraine" },
      });
      fireEvent.change(screen.getByLabelText(/Hotel \/ stay name/i), {
        target: { value: "Park Street Residency" },
      });
      fireEvent.change(screen.getByLabelText(/Stay address/i), {
        target: { value: "14 Park Street, Kolkata 700016" },
      });
      fireEvent.change(screen.getByLabelText(/Stay landline \/ reception/i), {
        target: { value: "033-22298800" },
      });
      fireEvent.change(screen.getByLabelText(/Room number/i), {
        target: { value: "305" },
      });
      fireEvent.change(screen.getByLabelText(/Primary contact name/i), {
        target: { value: "Rituparna Sen" },
      });
      fireEvent.change(screen.getByLabelText(/Primary contact relation/i), {
        target: { value: "Mother" },
      });
      fireEvent.change(screen.getByLabelText(/Primary contact phone/i), {
        target: { value: "+91 98300 44556" },
      });

      const fileInput = screen.getByLabelText(/Optional traveler photo/i);
      const validJpg = new File(["fake-jpg-bytes"], "ananya.jpg", {
        type: "image/jpeg",
      });
      fireEvent.change(fileInput, { target: { files: [validJpg] } });

      await waitFor(() => {
        expect(
          screen.getByAltText("Traveler photo preview"),
        ).toBeInTheDocument();
      });

      fireEvent.click(
        screen.getByRole("button", { name: /Generate Safety Card/i }),
      );

      expect(screen.getByText(/Card Ready/i)).toBeInTheDocument();
      const card = screen.getByRole("article", {
        name: "SafeHer Digital Travel Safety Card",
      });

      expect(card).toHaveTextContent("SafeHer");
      expect(card).toHaveTextContent("Not a PAN / Govt Card");
      expect(card).toHaveTextContent("NOT A PAN CARD");
      expect(card).toHaveTextContent(/SH-IN-\d{6}/);
      expect(card).toHaveTextContent("Ananya Sen");
      expect(card).toHaveTextContent("Kolkata, West Bengal");
      expect(card).toHaveTextContent("Dec 12 - Dec 16, 2026");
      expect(card).toHaveTextContent("AB+ (Positive)");
      expect(card).toHaveTextContent("Sulfa drugs");
      expect(card).toHaveTextContent("Migraine");
      expect(card).toHaveTextContent("Park Street Residency");
      expect(card).toHaveTextContent("14 Park Street, Kolkata 700016");
      expect(card).toHaveTextContent("Room: 305");
      expect(card).toHaveTextContent("033-22298800");
      expect(card).toHaveTextContent("Rituparna Sen (Mother)");
      expect(card).toHaveTextContent("+91 98300 44556");
      expect(card).toHaveTextContent("Lalbazar Women Police Station");

      const portrait = within(card).getByAltText("Ananya Sen portrait");
      expect(portrait.tagName.toLowerCase()).toBe("img");

      const qrSvg = within(card).getByRole("img", {
        name: /Safety card QR code for Ananya Sen/i,
      });
      expect(qrSvg.tagName.toLowerCase()).toBe("svg");
      expect(qrSvg.querySelector("path")).not.toBeNull();

      expect(localSetSpy).not.toHaveBeenCalled();
    });

    it("supports Edit details round-trip preserving session values and photo, and updates card on resubmit", async () => {
      vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(null);
      render(React.createElement(TripDossierHub));

      fireEvent.click(
        screen.getByRole("button", { name: /Fill sample demo/i }),
      );

      const fileInput = screen.getByLabelText(/Optional traveler photo/i);
      const validPng = new File(["fake-png-bytes"], "priya.png", {
        type: "image/png",
      });
      fireEvent.change(fileInput, { target: { files: [validPng] } });

      await waitFor(() => {
        expect(
          screen.getByAltText("Traveler photo preview"),
        ).toBeInTheDocument();
      });

      fireEvent.click(
        screen.getByRole("button", { name: /Generate Safety Card/i }),
      );
      expect(screen.getByText(/Card Ready/i)).toBeInTheDocument();

      fireEvent.click(screen.getByRole("button", { name: /Edit details/i }));
      expect(screen.getByText(/Step 1/i)).toBeInTheDocument();

      const nameInput = screen.getByLabelText(
        /Traveler full name/i,
      ) as HTMLInputElement;
      expect(nameInput.value).toBe(SAMPLE_DOSSIER.travelerName);
      expect(
        screen.getByAltText("Traveler photo preview"),
      ).toBeInTheDocument();

      fireEvent.change(nameInput, { target: { value: "Priya Verma" } });
      fireEvent.change(screen.getByLabelText(/Room number/i), {
        target: { value: "Room 412" },
      });

      fireEvent.click(
        screen.getByRole("button", { name: /Generate Safety Card/i }),
      );

      const updatedCard = screen.getByRole("article", {
        name: "SafeHer Digital Travel Safety Card",
      });
      expect(updatedCard).toHaveTextContent("Priya Verma");
      expect(updatedCard).toHaveTextContent("Room: Room 412");
      expect(
        within(updatedCard).getByAltText("Priya Verma portrait"),
      ).toBeInTheDocument();
    });

    it("switches to Full A4 dossier without dangling optional labels, renders BNSS 2023 notice, and triggers window.print", () => {
      const printSpy = vi.spyOn(window, "print").mockImplementation(() => {});

      render(React.createElement(TripDossierHub));

      fireEvent.change(screen.getByLabelText(/Traveler full name/i), {
        target: { value: "Kavita Rao" },
      });
      fireEvent.change(screen.getByLabelText(/Travel dates/i), {
        target: { value: "Jan 5 - Jan 8, 2027" },
      });
      fireEvent.change(screen.getByLabelText(/Hotel \/ stay name/i), {
        target: { value: "Jaipur Courtyard" },
      });
      fireEvent.change(screen.getByLabelText(/Stay address/i), {
        target: { value: "MI Road, Jaipur" },
      });
      fireEvent.change(screen.getByLabelText(/Stay landline \/ reception/i), {
        target: { value: "0141-2360000" },
      });
      fireEvent.change(screen.getByLabelText(/Primary contact name/i), {
        target: { value: "Ramesh Rao" },
      });
      fireEvent.change(screen.getByLabelText(/Primary contact relation/i), {
        target: { value: "" },
      });
      fireEvent.change(screen.getByLabelText(/Primary contact phone/i), {
        target: { value: "+91 98290 12345" },
      });

      fireEvent.click(
        screen.getByRole("button", { name: /Generate Safety Card/i }),
      );

      const card = screen.getByRole("article", {
        name: "SafeHer Digital Travel Safety Card",
      });
      expect(
        within(card).getByLabelText("No traveler photo provided"),
      ).toBeInTheDocument();
      expect(card).not.toHaveTextContent("Room:");
      expect(card).not.toHaveTextContent("Check-In:");
      expect(card).not.toHaveTextContent("Ramesh Rao ()");

      fireEvent.click(
        screen.getByRole("tab", { name: /Full A4 dossier/i }),
      );

      expect(
        screen.getByText("Official Solo Trip Safety Sheet"),
      ).toBeInTheDocument();
      expect(
        screen.getByText(/BHARATIYA NAGARIK SURAKSHA SANHITA \(BNSS\) 2023/i),
      ).toBeInTheDocument();
      expect(
        screen.getByRole("img", { name: "Full A4 dossier QR code" }),
      ).toBeInTheDocument();
      expect(screen.queryByText(/Room:/i)).not.toBeInTheDocument();
      expect(screen.queryByText(/Check-In:/i)).not.toBeInTheDocument();
      expect(screen.queryByText(/Ramesh Rao \(\)/i)).not.toBeInTheDocument();

      fireEvent.click(
        screen.getByRole("button", { name: /Print \/ Save PDF/i }),
      );
      expect(printSpy).toHaveBeenCalledTimes(1);
    });

    it("renders PocketSafetyCard directly with fallback initials when photo is omitted", () => {
      render(
        React.createElement(PocketSafetyCard, {
          dossier: { ...SAMPLE_DOSSIER, photoDataUrl: undefined },
        }),
      );
      const card = screen.getByRole("article", {
        name: "SafeHer Digital Travel Safety Card",
      });
      expect(card).toHaveTextContent("PS");
      expect(card).toHaveTextContent(SAMPLE_DOSSIER.travelerName);
    });
  });

  describe("7. Gate 2 Regression Invariants (Surrogate Pairs, Whitespace Police Landline & Nameless Contacts)", () => {
    afterEach(() => {
      cleanup();
    });

    it("buildDossierQrPayload avoids lone UTF-16 surrogates on emoji truncation boundaries and renders valid QR SVG", () => {
      const samplePayload = buildDossierQrPayload(SAMPLE_DOSSIER);
      expect(samplePayload.length).toBeLessThanOrEqual(550);
      expect(samplePayload).toContain("SOS: 112");

      const emojiDossier: TripDossierData = {
        ...SAMPLE_DOSSIER,
        travelerName: "Priya " + "🚨".repeat(20),
        tripDestination: "Kolkata " + "🛡️".repeat(15),
        medical: {
          bloodGroup: "O+ (Positive)",
          allergies: "Emergency " + "🚨".repeat(20),
          preExistingConditions: "Alert " + "⚠️".repeat(20),
          emergencyMedications: "Inhaler " + "💊".repeat(20),
        },
        stay: {
          ...SAMPLE_DOSSIER.stay,
          propertyName: "Stay " + "🏨".repeat(20),
          address: "Road " + "📍".repeat(25),
        },
      };

      const payload = buildDossierQrPayload(emojiDossier);
      expect(payload.length).toBeLessThanOrEqual(550);

      // Verify zero lone high or low UTF-16 surrogates
      for (let i = 0; i < payload.length; i += 1) {
        const code = payload.charCodeAt(i);
        if (code >= 0xd800 && code <= 0xdbff) {
          const next = payload.charCodeAt(i + 1);
          expect(next).toBeGreaterThanOrEqual(0xdc00);
          expect(next).toBeLessThanOrEqual(0xdfff);
          i += 1;
        } else {
          expect(code < 0xdc00 || code > 0xdfff).toBe(true);
        }
      }

      render(
        React.createElement(QrCodeMatrix, {
          value: payload,
          label: "Emoji boundary QR",
        }),
      );
      const svg = screen.getByRole("img", { name: "Emoji boundary QR" });
      expect(svg.tagName.toLowerCase()).toBe("svg");
      expect(screen.queryByRole("img", { name: "QR unavailable" })).not.toBeInTheDocument();
      expect(svg.querySelector("path")?.getAttribute("d")?.length).toBeGreaterThan(20);
    });

    it("PocketSafetyCard and Full A4 dossier omit dangling Tel/Station/middot when police.landlinePhone is whitespace-only", () => {
      const whitespacePoliceDossier: TripDossierData = {
        ...SAMPLE_DOSSIER,
        police: {
          ...SAMPLE_DOSSIER.police,
          landlinePhone: "   ",
          womenHelpdeskPhone: "1090",
        },
      };

      render(
        React.createElement(PocketSafetyCard, {
          dossier: whitespacePoliceDossier,
        }),
      );

      const card = screen.getByRole("article", {
        name: "SafeHer Digital Travel Safety Card",
      });
      expect(card).toHaveTextContent("Help: 1090");
      expect(card).not.toHaveTextContent(/Local Police[\s\S]*Tel:/i);
      expect(card).not.toHaveTextContent(/·\s*Help: 1090/);
    });

    it("PocketSafetyCard and Full A4 dossier render 'Contact (Friend)' cleanly when contact name is empty", () => {
      const namelessContactDossier: TripDossierData = {
        ...SAMPLE_DOSSIER,
        contacts: [
          SAMPLE_DOSSIER.contacts[0],
          { name: "", relation: "Friend", phone: "+91 99999 00000" },
        ],
      };

      render(
        React.createElement(PocketSafetyCard, {
          dossier: namelessContactDossier,
        }),
      );

      const card = screen.getByRole("article", {
        name: "SafeHer Digital Travel Safety Card",
      });
      expect(within(card).getByText("Contact (Friend)")).toBeInTheDocument();
      expect(card).toHaveTextContent("+91 99999 00000");
      expect(
        within(card).queryByText(/^\s*\(Friend\)/),
      ).not.toBeInTheDocument();
    });

    it("Full A4 dossier omits whitespace-only police landline and renders 'Contact (Friend)' cleanly", () => {
      render(React.createElement(TripDossierHub));

      fireEvent.click(
        screen.getByRole("button", { name: /Fill sample demo/i }),
      );
      fireEvent.change(screen.getByLabelText(/Police station landline/i), {
        target: { value: "   " },
      });
      fireEvent.change(screen.getByLabelText(/Women helpdesk helpline/i), {
        target: { value: "1090" },
      });
      fireEvent.change(screen.getByLabelText(/Secondary contact name/i), {
        target: { value: "" },
      });
      fireEvent.change(screen.getByLabelText(/Secondary contact relation/i), {
        target: { value: "Friend" },
      });
      fireEvent.change(screen.getByLabelText(/Secondary contact phone/i), {
        target: { value: "+91 99999 00000" },
      });

      fireEvent.click(
        screen.getByRole("button", { name: /Generate Safety Card/i }),
      );
      fireEvent.click(
        screen.getByRole("tab", { name: /Full A4 dossier/i }),
      );

      expect(screen.getByText("Contact (Friend)")).toBeInTheDocument();
      expect(screen.getByText("Women Desk: 1090")).toBeInTheDocument();
      expect(screen.queryByText(/Station:/i)).not.toBeInTheDocument();
      expect(document.body.textContent).not.toMatch(/·\s*Women Desk: 1090/);
    });
  });
});
