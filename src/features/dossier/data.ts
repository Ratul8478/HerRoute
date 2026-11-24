import type { CityPoliceContact, TripDossierData } from "./types";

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
];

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
