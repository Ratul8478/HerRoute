/**
 * HerRoute — Indian Women's Statutory Legal Protections Database
 * Verified citations under Bharatiya Nagarik Suraksha Sanhita (BNSS) 2023, BNS, and Supreme Court Rulings
 */

import type { StatutoryRight, LegalAuthorityContact } from "./types";

export const STATUTORY_LEGAL_RIGHTS: StatutoryRight[] = [
  {
    id: "zero-fir",
    title: "Right to File a Zero FIR (Any Police Station in India)",
    legalSection: "Section 173(1) BNSS 2023 / Section 154 CrPC & Supreme Court Ruling (Lalita Kumari v. Govt of UP)",
    badge: "SUPREME COURT MANDATE",
    summary:
      "You have the absolute legal right to lodge a FIR at ANY police station in India, regardless of where the incident occurred. The officer cannot dismiss you citing 'jurisdiction'. The station must register a Zero FIR and transfer it to the competent jurisdiction internally.",
    tacticalQuoteToOfficer:
      "Officer, under Section 173(1) BNSS and the Supreme Court mandate in Lalita Kumari, you are legally required to register a Zero FIR for a cognizable offense. Refusal to register is a punishable offense under Section 199 BNS (Section 166A IPC).",
    escalationPath:
      "If the Station House Officer (SHO) refuses, immediately ask for their name and badge number, dial 112 directly from inside the police station, and file a written complaint to the Superintendent of Police (SP) or DCP.",
  },
  {
    id: "sunset-sunrise-arrest",
    title: "Immunity from Night-Time Arrest (Sunset to Sunrise)",
    legalSection: "Section 35(4) BNSS 2023 / Section 46(4) CrPC",
    badge: "STATUTORY PROTECTION",
    summary:
      "No woman can be arrested after sunset (approx 6:00 PM) and before sunrise (approx 6:00 AM). In exceptional circumstances, male police officers cannot arrest a woman; only a female police officer with prior written permission from a Judicial Magistrate First Class can make an arrest.",
    tacticalQuoteToOfficer:
      "Under Section 35(4) BNSS, you cannot detain or arrest me after sunset without prior written permission from a Judicial Magistrate, and only a woman officer may execute it.",
    escalationPath:
      "Refuse to board any police vehicle at night without a woman police officer and magistrate warrant. Dial 112 and contact the National Commission for Women (7827170170).",
  },
  {
    id: "female-officer-presence",
    title: "Mandatory Presence of Woman Police Officer",
    legalSection: "Section 35(3) & 176 BNSS 2023 / Section 160 CrPC & Sheela Barse vs. State of Maharashtra",
    badge: "CONSTITUTIONAL SAFEGUARD",
    summary:
      "A female witness or complainant can only be examined by or in the presence of a woman police officer. Any search of a woman's body or belongings must be conducted strictly by a woman officer with strict regard to decency. For sexual offenses, statements must be recorded at your residence or place of choice.",
    tacticalQuoteToOfficer:
      "I am exercising my statutory right under Section 176 BNSS to have my statement recorded by a woman police officer in a private environment.",
    escalationPath:
      "Demand the duty officer summon a woman sub-inspector from the Women's Help Desk before answering questions.",
  },
  {
    id: "free-medical-treatment",
    title: "Right to Immediate Free Medical Care & Forensic Exam",
    legalSection: "Section 396 BNSS 2023 / Section 357C CrPC",
    badge: "MANDATORY HOSPITAL CARE",
    summary:
      "All hospitals in India — whether central government, state government, municipal, or PRIVATE — are legally obligated to provide immediate, completely free first aid and medical treatment to victims of assault without demanding police clearance or registration fees.",
    tacticalQuoteToOfficer:
      "Under Section 396 BNSS, this hospital is legally mandated to provide immediate free medical care and forensic preservation before any paperwork or police presence.",
    escalationPath:
      "Hospital administrators refusing treatment face imprisonment under Section 198 BNS (Section 166B IPC). Inform hospital security that police 112 is being notified.",
  },
  {
    id: "efir-virtual-complaint",
    title: "Right to Digital / Virtual Complaint (E-FIR)",
    legalSection: "Section 173(1) BNSS 2023 & MHA Guidelines",
    badge: "REMOTE FILING",
    summary:
      "If you cannot physically reach a police station due to fear or travel urgency, you can file your complaint digitally via official state police citizen portals, email, or registered post. You have up to 3 days to physically sign the statement.",
    tacticalQuoteToOfficer:
      "My complaint has been transmitted electronically pursuant to Section 173(1) BNSS. Please provide the digital acknowledgment token number.",
    escalationPath:
      "Submit through the National Cyber Crime Reporting Portal (cybercrime.gov.in) for online harassment, stalking, or morphing, which logs direct audit trails with state police HQ.",
  },
  {
    id: "free-legal-aid",
    title: "Free Legal Aid & Representation by State",
    legalSection: "Article 39A Constitution of India & Legal Services Authorities Act 1987",
    badge: "CONSTITUTIONAL RIGHT",
    summary:
      "Every woman in India is entitled to free legal assistance, representation by a government-appointed advocate, and legal aid in court, regardless of financial capacity or income status.",
    tacticalQuoteToOfficer:
      "I am requesting a free legal aid advocate from the District Legal Services Authority (DLSA) under the Legal Services Authorities Act.",
    escalationPath:
      "Call the National Legal Services Authority (NALSA) 24/7 toll-free helpline at 15100.",
  },
];

export const LEGAL_AUTHORITIES_DIRECTORY: LegalAuthorityContact[] = [
  {
    id: "ncw-national",
    agencyName: "National Commission for Women (NCW)",
    jurisdiction: "All-India Federal Authority",
    tollFreeNumber: "7827170170",
    whatsappNumber: "7290883222",
    website: "https://ncw.nic.in",
    purpose: "Direct statutory complaint registry against police misconduct, inaction, or severe harassment against women anywhere in India.",
  },
  {
    id: "nalsa-legal-aid",
    agencyName: "National Legal Services Authority (NALSA)",
    jurisdiction: "All-India Court & Police Stations",
    tollFreeNumber: "15100",
    website: "https://nalsa.gov.in",
    purpose: "Free legal counsel and advocate assignment for women appearing before police or judicial magistrates.",
  },
  {
    id: "cyber-crime-cell",
    agencyName: "National Cyber Crime Reporting Portal",
    jurisdiction: "Cyber Harassment & Digital Crimes",
    tollFreeNumber: "1930",
    website: "https://cybercrime.gov.in",
    purpose: "Immediate reporting of online harassment, non-consensual photo sharing, stalking, blackmail, or spoofed SIM harassment.",
  },
  {
    id: "railway-rpf-legal",
    agencyName: "Rail Madad & Railway Protection Force",
    jurisdiction: "Indian Railways Trains & Stations",
    tollFreeNumber: "139",
    website: "https://railmadad.indianrailways.gov.in",
    purpose: "On-board crime registration, immediate FIR generation inside moving trains without forcing passenger deboarding.",
  },
];
