import type {
  CityPoliceContact,
  DossierFormErrors,
  TripDossierData,
} from "./types";

export const CITY_POLICE_DIRECTORY: CityPoliceContact[] = [
  {
    city: "Jaipur, Rajasthan",
    stationName: "Kotwali Police Station & Jaipur Women Police Station (North)",
    address: "Badi Chaupar, Walled City, Jaipur, Rajasthan 302002",
    landlinePhone: "0141-2601243",
    womenHelpdeskPhone: "0141-2206606 / 1090",
  },
  {
    city: "New Delhi (Central)",
    stationName: "Connaught Place Police Station & SPUWAC Central Helpdesk",
    address: "Baba Kharak Singh Marg, Connaught Place, New Delhi 110001",
    landlinePhone: "011-23363600",
    womenHelpdeskPhone: "011-23340000 / 1091",
  },
  {
    city: "Mumbai (South)",
    stationName: "Colaba Police Station & South Region Women Assistance Cell",
    address: "Shahid Bhagat Singh Rd, Colaba, Mumbai, Maharashtra 400005",
    landlinePhone: "022-22856817",
    womenHelpdeskPhone: "022-22633333 / 103",
  },
  {
    city: "Bengaluru (Central)",
    stationName: "Cubbon Park Police Station & Ulsoor Gate Women Police Station",
    address: "Kasturba Road, Sampangi Rama Nagar, Bengaluru, Karnataka 560001",
    landlinePhone: "080-22942585",
    womenHelpdeskPhone: "080-22942555 / 112",
  },
  {
    city: "North Goa (Coastal)",
    stationName: "Calangute Police Station & Panaji Women Police Station",
    address: "Naika Vaddo, Calangute, Goa 403516",
    landlinePhone: "0832-2278298",
    womenHelpdeskPhone: "0832-2421212 / 1091",
  },
  {
    city: "Manali, Himachal Pradesh",
    stationName: "Manali Police Station & Kullu District Women Cell",
    address: "Mall Road, Model Town, Manali, Himachal Pradesh 175131",
    landlinePhone: "01902-252326",
    womenHelpdeskPhone: "01902-222775 / 1077",
  },
  {
    city: "Agra, Uttar Pradesh",
    stationName: "Tajganj Tourist Police Station & Women Police Station",
    address: "Near Eastern Gate of Taj Mahal, Tajganj, Agra, UP 282001",
    landlinePhone: "0562-2226444",
    womenHelpdeskPhone: "0562-2421000 / 1090",
  },
  {
    city: "Varanasi, Uttar Pradesh",
    stationName: "Dashashwamedh Police Station & Sigra Women Helpdesk",
    address: "Dashashwamedh Ghat Road, Varanasi, UP 221001",
    landlinePhone: "0542-2451717",
    womenHelpdeskPhone: "0542-2501000 / 1090",
  },
  {
    city: "Kolkata, West Bengal",
    stationName: "Lalbazar Women Police Station & Kolkata Police HQ",
    address: "18 Lalbazar Street, B.B.D. Bagh, Kolkata, West Bengal 700001",
    landlinePhone: "033-22143230",
    womenHelpdeskPhone: "1091 / 100",
  },
];

export const BLOOD_GROUP_OPTIONS = [
  "A+ (Positive)",
  "A- (Negative)",
  "B+ (Positive)",
  "B- (Negative)",
  "AB+ (Positive)",
  "AB- (Negative)",
  "O+ (Positive)",
  "O- (Negative)",
] as const;

export const BNSS_LEGAL_RIGHTS_SUMMARY = `STATUTORY PROTECTIONS FOR WOMEN IN INDIA UNDER BHARATIYA NAGARIK SURAKSHA SANHITA (BNSS) 2023:
• ZERO FIR (Section 173(1) BNSS): A police station MUST register a cognizable offense report regardless of jurisdiction. Refusal is punishable under Section 199 BNS.
• NIGHT ARREST IMMUNITY (Section 35(4) BNSS): No woman shall be arrested after sunset and before sunrise except in extraordinary circumstances with prior written permission of a Judicial Magistrate.
• FEMALE OFFICER MANDATE (Section 35(3) BNSS): Arrest of any female traveler must be executed exclusively by a female police officer.
• FREE EMERGENCY MEDICAL AID (Section 396 BNSS): All private & state hospitals must provide immediate free medical treatment without awaiting police arrival.
HELPLINES: All-in-One 112 | Women Power Line 1090 | National Legal Aid (NALSA) 15100 | NCW 7827170170`;

export const SAMPLE_DOSSIER: TripDossierData = {
  travelerName: "Priya Sharma",
  tripDestination: "Jaipur, Rajasthan",
  tripDates: "Nov 25 – Nov 28, 2026",
  medical: {
    bloodGroup: "O+ (Positive)",
    allergies: "Penicillin, Peanuts",
    preExistingConditions: "Mild Asthma (Carries Inhaler)",
    emergencyMedications: "Salbutamol Inhaler, Cetirizine 10mg",
  },
  contacts: [
    {
      name: "Sunita Sharma",
      relation: "Mother",
      phone: "+91 98765 43210",
      altPhone: "+91 98111 22233",
    },
    {
      name: "Rohit Sharma",
      relation: "Brother",
      phone: "+91 98990 12345",
    },
  ],
  stay: {
    propertyName: "Heritage Haveli Guest House",
    address: "D-14, Subhash Nagar, C-Scheme, Jaipur, Rajasthan",
    landlinePhone: "0141-2374567",
    checkInDate: "25 Nov 2026 (Room 204, 2nd Floor)",
    roomNumber: "Room 204",
  },
  police: CITY_POLICE_DIRECTORY[0],
  legalRightsNotice: BNSS_LEGAL_RIGHTS_SUMMARY,
};

export function createInitialDossierData(): TripDossierData {
  return {
    travelerName: "",
    tripDestination: CITY_POLICE_DIRECTORY[0].city,
    tripDates: "",
    photoDataUrl: undefined,
    medical: {
      bloodGroup: "O+ (Positive)",
      allergies: "",
      preExistingConditions: "",
      emergencyMedications: "",
    },
    contacts: [
      {
        name: "",
        relation: "Family / Guardian",
        phone: "",
      },
    ],
    stay: {
      propertyName: "",
      address: "",
      landlinePhone: "",
      checkInDate: "",
      roomNumber: "",
    },
    police: { ...CITY_POLICE_DIRECTORY[0] },
    legalRightsNotice: BNSS_LEGAL_RIGHTS_SUMMARY,
  };
}

export function validateDossierForm(data: TripDossierData): DossierFormErrors {
  const errors: DossierFormErrors = {};

  if (!data.travelerName.trim()) {
    errors.travelerName = "Enter traveler full name.";
  }
  if (!data.tripDestination.trim()) {
    errors.tripDestination = "Select or enter destination city.";
  }
  if (!data.tripDates.trim()) {
    errors.tripDates = "Enter travel dates.";
  }
  if (!data.medical.bloodGroup.trim()) {
    errors.bloodGroup = "Select blood group.";
  }
  if (!data.stay.propertyName.trim()) {
    errors.stayPropertyName = "Enter hotel or stay name.";
  }
  if (!data.stay.address.trim()) {
    errors.stayAddress = "Enter stay address.";
  }
  if (!data.stay.landlinePhone.trim()) {
    errors.stayLandline = "Enter stay landline or reception phone.";
  }

  const primaryContact = data.contacts[0];
  if (!primaryContact?.name.trim()) {
    errors.primaryContactName = "Enter primary emergency contact name.";
  }
  if (!primaryContact?.phone.trim()) {
    errors.primaryContactPhone = "Enter primary emergency contact phone.";
  }

  if (!data.police.stationName.trim()) {
    errors.policeStationName = "Enter local police station name.";
  }
  if (
    !data.police.womenHelpdeskPhone.trim() &&
    !data.police.landlinePhone.trim()
  ) {
    errors.policeHelpline = "Enter police women helpdesk or station landline.";
  }

  return errors;
}

export function deriveSafetyCardId(data: TripDossierData): string {
  const input = `${data.travelerName.trim()}|${data.tripDestination.trim()}|${data.tripDates.trim()}`;
  let hash = 2166136261;
  for (let i = 0; i < input.length; i += 1) {
    hash = ((hash * 16777619) ^ input.charCodeAt(i)) >>> 0;
  }
  const code = (hash % 900000) + 100000;
  return `SH-IN-${code}`;
}

function truncateText(value: string, maxLength: number): string {
  const normalized = value.trim().replace(/\s+/g, " ");
  if (normalized.length <= maxLength) {
    return normalized;
  }
  const budget = Math.max(0, maxLength - 3);
  let out = "";
  for (const ch of normalized) {
    if (out.length + ch.length > budget) {
      break;
    }
    out += ch;
  }
  return `${out.trimEnd()}...`;
}

export function buildDossierQrPayload(data: TripDossierData): string {
  const cardId = deriveSafetyCardId(data);
  const traveler = truncateText(data.travelerName, 34) || "Traveler";
  const dest = truncateText(data.tripDestination, 28) || "India";
  const dates = truncateText(data.tripDates, 26) || "Unspecified";
  const bloodGroup = truncateText(data.medical.bloodGroup, 16) || "Unknown";

  const allergiesText = truncateText(data.medical.allergies, 34) || "None";

  const medParts = [
    data.medical.preExistingConditions.trim(),
    data.medical.emergencyMedications.trim(),
  ].filter(Boolean);
  const medText =
    medParts.length > 0 ? truncateText(medParts.join("; "), 38) : "None";

  const stayName = truncateText(data.stay.propertyName, 30) || "Unspecified";
  const stayAddress = truncateText(data.stay.address, 36) || "Unspecified";
  const room = data.stay.roomNumber?.trim()
    ? ` [${truncateText(data.stay.roomNumber, 12)}]`
    : "";
  const stayPhone = truncateText(data.stay.landlinePhone, 18) || "N/A";

  const activeContacts = data.contacts
    .filter((c) => c.name.trim() || c.phone.trim())
    .slice(0, 2)
    .map((c) => {
      const name = truncateText(c.name, 22) || "Contact";
      const relation = truncateText(c.relation, 14);
      const phone = truncateText(c.phone, 18) || "N/A";
      return relation ? `${name} (${relation}): ${phone}` : `${name}: ${phone}`;
    });
  const iceLine = activeContacts.length > 0 ? activeContacts.join("; ") : "None";

  const station = truncateText(data.police.stationName, 34) || "Local Police";
  const policeTel = truncateText(data.police.landlinePhone, 18) || "N/A";
  const policeHelp =
    truncateText(data.police.womenHelpdeskPhone, 22) || "1090";

  const lines = [
    "SAFEHER DIGITAL TRAVEL SAFETY CARD (NOT A PAN CARD)",
    `ID: ${cardId}`,
    `Traveler: ${traveler}`,
    `Dest: ${dest} | Dates: ${dates}`,
    `Blood: ${bloodGroup} | Allergies: ${allergiesText}`,
    `Med: ${medText}`,
    `Stay: ${stayName}, ${stayAddress}${room} Tel:${stayPhone}`,
    `ICE: ${iceLine}`,
    `Police: ${station} | Tel:${policeTel} | Help:${policeHelp}`,
    "SOS: 112 | Women: 1090",
  ];

  const payload = lines.join("\n");
  if (payload.length <= 550) {
    return payload;
  }
  let out = "";
  for (const ch of payload) {
    if (out.length + ch.length > 547) {
      break;
    }
    out += ch;
  }
  return `${out}...`;
}
