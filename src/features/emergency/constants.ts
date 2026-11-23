import type { EmergencyHelpline } from "./types";

/**
 * Official Indian National & State Helplines
 * Verified with official government gazettes and ministry portals.
 */
export const INDIA_EMERGENCY_HELPLINES: EmergencyHelpline[] = [
  {
    id: "helpline-112",
    code: "112",
    number: "112",
    telUri: "tel:112",
    name: "National Emergency (ERSS)",
    subtitle: "Police, Fire, Ambulance & Disaster Response",
    category: "national_emergency",
    isPrimary: true,
    tollFree: true,
    description: "Pan-India single emergency response support system (ERSS) operating 24/7 across all states and union territories.",
    availableHours: "24/7 All Days",
    officialAgency: "Ministry of Home Affairs, Govt. of India",
  },
  {
    id: "helpline-1090",
    code: "1090",
    number: "1090",
    telUri: "tel:1090",
    name: "Women Power Line (WPL)",
    subtitle: "Direct All-Women Distress & Harassment Response",
    category: "women_power_line",
    isPrimary: true,
    tollFree: true,
    description: "Confidential phone assistance for women facing harassment, stalking, obscene communication, or physical intimidation.",
    availableHours: "24/7 All Days",
    officialAgency: "State Police Women Cells & WPL",
  },
  {
    id: "helpline-181",
    code: "181",
    number: "181",
    telUri: "tel:181",
    name: "National Women Helpline",
    subtitle: "Legal, Medical, Shelter & Crisis Counseling",
    category: "women_helpline",
    isPrimary: true,
    tollFree: true,
    description: "24/7 toll-free crisis intervention and referral service for women affected by violence, abuse, or travel emergencies.",
    availableHours: "24/7 All Days",
    officialAgency: "Ministry of Women & Child Development, Govt. of India",
  },
  {
    id: "helpline-139",
    code: "139",
    number: "139",
    telUri: "tel:139",
    name: "Rail Madad & RPF Security",
    subtitle: "Train, Station & On-board Emergency Assistance",
    category: "railway_security",
    isPrimary: false,
    tollFree: true,
    description: "Dedicated security and safety response for solo female train passengers across Indian Railways network.",
    availableHours: "24/7 All Days",
    officialAgency: "Railway Protection Force (RPF), Indian Railways",
  },
  {
    id: "helpline-1091",
    code: "1091",
    number: "1091",
    telUri: "tel:1091",
    name: "Women in Distress Desk",
    subtitle: "Immediate Local Police Intervention",
    category: "women_power_line",
    isPrimary: false,
    tollFree: true,
    description: "Direct connection to the nearest city police department's specialized women safety squad.",
    availableHours: "24/7 All Days",
    officialAgency: "City & District Police Commissionerates",
  },
  {
    id: "helpline-108",
    code: "108",
    number: "108",
    telUri: "tel:108",
    name: "Emergency Medical Ambulance",
    subtitle: "Trauma, Accident & Critical Care Transport",
    category: "medical_ambulance",
    isPrimary: false,
    tollFree: true,
    description: "Toll-free emergency medical transit service dispatching basic and advanced life support ambulances.",
    availableHours: "24/7 All Days",
    officialAgency: "National Health Mission & State Health Departments",
  },
];

/**
 * Standard legal and operational disclaimer
 */
export const EMERGENCY_LEGAL_DISCLAIMER =
  "HerRoute is an informational safety companion and verified directory platform, NOT a government emergency dispatch operator. In any immediate physical danger, medical crisis, or life-threatening situation, always dial 112 directly from any mobile or landline.";
