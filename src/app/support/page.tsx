"use client";

import React from "react";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  PhoneCall,
  MapPin,
  ShieldAlert,
  Users,
  Building2,
  BookOpen,
  HeartPulse,
  Scale,
  ChevronRight,
  RefreshCw,
  Clock,
} from "lucide-react";
import { getCurrentUserAction } from "@/features/auth/actions";
import { useAppLanguage } from "@/lib/i18n/LanguageContext";

const SUPPORT_I18N = {
  bn: {
    title: "ঘটনার পর সহায়তা",
    subtitle: "বিপদের পরেও নিরাপদ থাকার জন্য যাচাইকৃত সংস্থা ও সেবা",
    noUser: "অ্যাকাউন্ট না থাকলেও সেবাগুলো উপলব্ধ",
    womensSupport: "মহিলা সহায়তা সংগঠন",
    legalAid: "আইনি সহায়তা",
    medicalAssistance: "চিকিৎসা সহায়তা",
    ngos: "যাচাইকৃত এনজিও ও সহায়তা কেন্দ্র",
    emergencyContacts: "জরুরি সম্পर्क",
    viewDetails: "বিস্তারিত দেখুন",
    callNow: "এখন ডায়াল করুন",
    website: "वेबसाइट",
    address: "ঠিকানা",
    hours: "সময়",
    verified: "যাচাইকৃত",
    notVerified: "যাচাইকৃত নয়",
    description: "বিবরণ",
    services: "সেবা",
    contact: "যোগাযোগ",
    location: "অবস্থান",
    servesWestBengal: "পশ্চিমবঙ্গে উপলব্ধ",
    disclaimerTitle: "গুরুত্বপূর্ণ सूचना",
    disclaimer:
      "HerRoute একটি স্বেচ্ছাসেবক ও যাচাইকৃত তথ্যভাণ্ডার — এটি কোনো সরকারি এজেন্সি বা জরুরি সেবা প্রদানকারী সংস্থা নয়। যেকোনো জরুরি পরিস্থিতিতে সবসময় 112 নম্বরে সরাসরি ডাকা উচিত। সহায়তা এবং অন্যান্য সেবার জন্য নিচের সংস্থাগুলোর সাথে যোগাযোগ করতে পারেন।",
    offlineNote: "নেটওয়ার্ক না থাকলে ফোন কলে যোগাযোগ করুন।",
    backToHome: "হোমে ফিরুন",
  },
  hi: {
    title: "घटना के बाद सहायता",
    subtitle: "आपात स्थिति के बाद भी सुरक्षित रहने के लिए सत्यापित संगठन और सेवाएं",
    noUser: "खाता न होने पर भी सेवाएं उपलब्ध",
    womensSupport: "महिला सहायता संगठन",
    legalAid: "कानूनी सहायता",
    medicalAssistance: "चिकित्सा सहायता",
    ngos: "सत्यापित एनजीओ और सहायता केंद्र",
    emergencyContacts: "आपातकालीन संपर्क",
    viewDetails: "विवरण देखें",
    callNow: "अभी कॉल करें",
    website: "वेबसाइट",
    address: "पता",
    hours: "समय",
    verified: "सत्यापित",
    notVerified: "सत्यापित नहीं",
    description: "विवरण",
    services: "सेवाएं",
    contact: "संपर्क",
    location: "स्थान",
    servesWestBengal: "पश्चिम बंगाल में उपलब्ध",
    disclaimerTitle: "महत्वपूर्ण सूचना",
    disclaimer:
      "HerRoute एक स्वयंसेवी और सत्यापित जानकारी भंडार है, कोई सरकारी एजेंसी नहीं है। किसी भी आपात स्थिति में, कृपया नीचे दी गई संस्थाओं से संपर्क करें।",
    offlineNote: "नेटवर्क न होने पर फोन कॉल से संपर्क करें।",
    backToHome: "होम पर वापस जाएं",
  },
  en: {
    title: "Post-Incident Assistance",
    subtitle: "Verified organizations and services for support after an incident",
    noUser: "Services available even without an account",
    womensSupport: "Women's Support Organizations",
    legalAid: "Legal Aid",
    medicalAssistance: "Medical Assistance",
    ngos: "Verified NGOs & Support Centers",
    emergencyContacts: "Emergency Contacts",
    viewDetails: "View Details",
    callNow: "Call Now",
    website: "Website",
    address: "Address",
    hours: "Hours",
    verified: "Verified",
    notVerified: "Not Verified",
    description: "Description",
    services: "Services",
    contact: "Contact",
    location: "Location",
    servesWestBengal: "Available in West Bengal",
    disclaimerTitle: "Important Notice",
    disclaimer:
      "HerRoute is a volunteer-run, verified information repository — NOT a government agency or emergency dispatch service. In any emergency, always dial 112 directly. Contact the organizations below for support and assistance.",
    offlineNote: "Without network, use phone calls to contact services.",
    backToHome: "Back to Home",
  },
} as const;

type SupportLang = "bn" | "hi" | "en";

interface SupportOrganization {
  id: string;
  name: string;
  type: "womens_support" | "legal_aid" | "medical" | "ngo" | "emergency";
  description: string;
  services: string[];
  phone: string;
  email?: string;
  website?: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
  verified: boolean;
  hours: string;
  servesWestBengal: boolean;
  servesAllIndia: boolean;
}

const SUPPORT_ORGANIZATIONS: SupportOrganization[] = [
  // Women's Support
  {
    id: "org-wb-women-commission",
    name: "West Bengal Commission for Women",
    type: "womens_support",
    description: "State commission addressing women's rights, harassment, and safety issues across West Bengal.",
    services: ["Complaint registration", "Counseling", "Legal referral", "Shelter referral"],
    phone: "033-2248-5522",
    email: "wbwomen@wcb.wb.gov.in",
    website: "https://wcb.wb.gov.in",
    address: "3, Gariahat Road, Kolkata",
    city: "Kolkata",
    state: "West Bengal",
    pincode: "700029",
    verified: true,
    hours: "10:00 AM - 5:30 PM (Mon-Fri)",
    servesWestBengal: true,
    servesAllIndia: false,
  },
  {
    id: "org-ncw-india",
    name: "National Commission for Women (NCW)",
    type: "womens_support",
    description: "National-level commission for women's rights protection across India.",
    services: ["Online complaint", "Investigation", "Legal aid referral", "Policy advocacy"],
    phone: "011-26944705",
    email: "ncw@nic.in",
    website: "https://ncw.nic.in",
    address: "Plot No. 21, Qutab Institutional Area, New Delhi",
    city: "New Delhi",
    state: "Delhi",
    pincode: "110016",
    verified: true,
    hours: "10:00 AM - 5:30 PM (Mon-Fri)",
    servesWestBengal: true,
    servesAllIndia: true,
  },
  // Legal Aid
  {
    id: "org-dlsa-kolkata",
    name: "District Legal Services Authority (DLSA), Kolkata",
    type: "legal_aid",
    description: "Free legal aid and representation for women and marginalized persons in Kolkata district.",
    services: ["Free legal advice", "Court representation", "Legal awareness", "Mediation"],
    phone: "033-2252-1234",
    email: "dlsakolkata@wb.nic.in",
    website: "https://slsa.wb.gov.in",
    address: "City Civil Court Building, Kolkata",
    city: "Kolkata",
    state: "West Bengal",
    pincode: "700001",
    verified: true,
    hours: "10:30 AM - 5:00 PM (Mon-Sat)",
    servesWestBengal: true,
    servesAllIndia: false,
  },
  {
    id: "org-nalsa-india",
    name: "National Legal Services Authority (NALSA)",
    type: "legal_aid",
    description: "Free legal aid for eligible persons across India under the Legal Services Authorities Act.",
    services: ["Free legal aid", "Legal literacy", "Lok Adalat", "Compensation schemes"],
    phone: "011-26499309",
    email: "nalsa@nic.in",
    website: "https://nalsa.gov.in",
    address: "12/11, Jam Nagar House, New Delhi",
    city: "New Delhi",
    state: "Delhi",
    pincode: "110011",
    verified: true,
    hours: "10:00 AM - 5:30 PM (Mon-Fri)",
    servesWestBengal: true,
    servesAllIndia: true,
  },
  // Medical
  {
    id: "org-sskm-kolkata",
    name: "SSKM Hospital (IPGMER), Kolkata",
    type: "medical",
    description: "24/7 emergency trauma and medical care hospital in Kolkata.",
    services: ["Emergency trauma care", "24/7 ambulance", "Women's ward", "Forensic medicine"],
    phone: "033-22041100",
    email: "sskm@ipgmer.edu.in",
    website: "https://ipgmer.gov.in",
    address: "244 AJC Bose Road, Kolkata",
    city: "Kolkata",
    state: "West Bengal",
    pincode: "700020",
    verified: true,
    hours: "24/7",
    servesWestBengal: true,
    servesAllIndia: false,
  },
  {
    id: "org-nims-delhi",
    name: "National Institute of Mental Health & Neuro Sciences (NIMHANS)",
    type: "medical",
    description: "Mental health support and counseling services across India.",
    services: ["Mental health counseling", "Trauma counseling", "Psychiatric care", "Helpline"],
    phone: "080-26995000",
    email: "nimhans@nimhans.ac.in",
    website: "https://nimhans.ac.in",
    address: "Hosur Road, Bengaluru",
    city: "Bengaluru",
    state: "Karnataka",
    pincode: "560029",
    verified: true,
    hours: "24/7 helpline",
    servesWestBengal: true,
    servesAllIndia: true,
  },
  // NGOs
  {
    id: "org-sneha-mumbai",
    name: "SNEHA (Society for Nutrition, Education & Health Action)",
    type: "ngo",
    description: "NGO working on women's health, safety, and violence prevention in urban areas.",
    services: ["Crisis intervention", "Counseling", "Health services", "Community outreach"],
    phone: "022-2437-8787",
    email: "info@snehamumbai.org",
    website: "https://snehamumbai.org",
    address: "Mumbai, Maharashtra",
    city: "Mumbai",
    state: "Maharashtra",
    pincode: "400016",
    verified: true,
    hours: "10:00 AM - 6:00 PM (Mon-Sat)",
    servesWestBengal: false,
    servesAllIndia: true,
  },
  {
    id: "org-sakhi-wb",
    name: "Sakhi One Stop Centre, Kolkata",
    type: "ngo",
    description: "One Stop Centre providing integrated support to women affected by violence — medical, legal, and counseling under one roof.",
    services: ["Emergency response", "Medical aid", "Legal aid", "Counseling", "Shelter"],
    phone: "181",
    email: "sakhiwb@wb.gov.in",
    website: "https://wcd.wb.gov.in",
    address: "Kolkata, West Bengal",
    city: "Kolkata",
    state: "West Bengal",
    pincode: "700001",
    verified: true,
    hours: "24/7",
    servesWestBengal: true,
    servesAllIndia: false,
  },
  // Emergency
  {
    id: "org-112-india",
    name: "National Emergency Response System (112)",
    type: "emergency",
    description: "Pan-India single emergency number for police, fire, and ambulance services.",
    services: ["Police dispatch", "Fire services", "Ambulance", "Disaster response"],
    phone: "112",
    website: "https://erss.mha.gov.in",
    address: "New Delhi, India",
    city: "New Delhi",
    state: "Delhi",
    pincode: "110001",
    verified: true,
    hours: "24/7",
    servesWestBengal: true,
    servesAllIndia: true,
  },
  {
    id: "org-1091-women",
    name: "Women in Distress Desk (1091)",
    type: "emergency",
    description: "Specialized women's distress helpline for immediate police intervention.",
    services: ["Women's distress response", "Harassment complaints", "Immediate police dispatch"],
    phone: "1091",
    address: "Kolkata Police Commissionerate, West Bengal",
    city: "Kolkata",
    state: "West Bengal",
    pincode: "700001",
    verified: true,
    hours: "24/7",
    servesWestBengal: true,
    servesAllIndia: true,
  },
  // Additional All-India emergency helplines
  {
    id: "org-1090-wpl",
    name: "Women Power Line (1090)",
    type: "emergency",
    description: "All-women distress and harassment response helpline operating across West Bengal and India.",
    services: ["Harassment complaints", "Stalking support", "Obscene communication support", "Confidential counselling"],
    phone: "1090",
    address: "West Bengal Police Women Cell, Kolkata",
    city: "Kolkata",
    state: "West Bengal",
    pincode: "700001",
    verified: true,
    hours: "24/7",
    servesWestBengal: true,
    servesAllIndia: true,
  },
  {
    id: "org-181-women",
    name: "National Women Helpline (181)",
    type: "emergency",
    description: "24/7 toll-free crisis intervention, legal, medical, shelter, and counseling referral for women affected by violence.",
    services: ["Crisis intervention", "Legal referral", "Medical referral", "Shelter referral", "Counseling"],
    phone: "181",
    address: "Ministry of Women & Child Development, New Delhi",
    city: "New Delhi",
    state: "Delhi",
    pincode: "110001",
    verified: true,
    hours: "24/7",
    servesWestBengal: true,
    servesAllIndia: true,
  },
  {
    id: "org-139-rail",
    name: "Rail Madad & RPF Security (139)",
    type: "emergency",
    description: "Dedicated security and safety response for solo female train passengers across the Indian Railways network.",
    services: ["Train security", "On-board emergency", "Station assistance", "Women's safety"],
    phone: "139",
    address: "Railway Protection Force, New Delhi",
    city: "New Delhi",
    state: "Delhi",
    pincode: "110001",
    verified: true,
    hours: "24/7",
    servesWestBengal: true,
    servesAllIndia: true,
  },
  {
    id: "org-108-ambulance",
    name: "Emergency Medical Ambulance (108)",
    type: "emergency",
    description: "Toll-free emergency medical transit service dispatching basic and advanced life support ambulances.",
    services: ["Ambulance dispatch", "Trauma care transport", "Critical care transport", "Medical emergency"],
    phone: "108",
    address: "National Health Mission, New Delhi",
    city: "New Delhi",
    state: "Delhi",
    pincode: "110001",
    verified: true,
    hours: "24/7",
    servesWestBengal: true,
    servesAllIndia: true,
  },
  // West Bengal-focused emergency resource
  {
    id: "org-lalbazar-kolkata",
    name: "Kolkata Police Lalbazar Control Room",
    type: "emergency",
    description: "Kolkata Police headquarters control room for immediate police dispatch within Kolkata city.",
    services: ["Police dispatch", "Emergency response", "Complaint registration"],
    phone: "033-22143230",
    address: "Lalbazar, Kolkata Police HQ, West Bengal",
    city: "Kolkata",
    state: "West Bengal",
    pincode: "700001",
    verified: true,
    hours: "24/7",
    servesWestBengal: true,
    servesAllIndia: false,
  },
];

export default function PostIncidentSupportPage() {
  const router = useRouter();
  const { lang } = useAppLanguage();
  const t = SUPPORT_I18N[lang as SupportLang] || SUPPORT_I18N.en;

  const [user, setUser] = useState<{ id: string; displayName: string } | null>(null);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<"all" | "womens_support" | "legal_aid" | "medical" | "ngo" | "emergency">("all");

  useEffect(() => {
    let mounted = true;
    (async () => {
      const u = await getCurrentUserAction();
      if (!u.success || !mounted) {
        // Not authenticated — still show public support info
        setLoading(false);
        return;
      }
      setUser({ id: u.data.id, displayName: u.data.displayName || "Traveler" });
      setLoading(false);
    })();
    return () => {
      mounted = false;
    };
  }, []);

  const filteredOrgs = SUPPORT_ORGANIZATIONS.filter((o) => {
    if (filter === "all") return true;
    return o.type === filter;
  });

  const FILTER_LABELS: Record<string, string> = {
    all: "All",
    womens_support: t.womensSupport,
    legal_aid: t.legalAid,
    medical: t.medicalAssistance,
    ngo: t.ngos,
    emergency: t.emergencyContacts,
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#EDF6FA]">
        <div className="flex flex-col items-center gap-3">
          <RefreshCw className="w-8 h-8 animate-spin text-[#0E4D52]" strokeWidth={1.5} />
          <p className="text-[13px] text-slate-600">Loading support directory...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#EDF6FA] text-[#0F172A]">
      <header className="sticky top-0 z-20 border-b border-white/60 bg-white/80 backdrop-blur-sm px-4 sm:px-6 py-3.5">
        <div className="max-w-[1200px] mx-auto flex items-center justify-between">
          <button
            type="button"
            onClick={() => router.back()}
            className="h-9 w-9 rounded-xl border border-slate-200 text-slate-700 flex items-center justify-center hover:bg-slate-50 transition-[background-color] duration-150"
          >
            <ChevronRight className="w-4 h-4 rotate-180" strokeWidth={1.6} />
          </button>
          <div className="flex items-center gap-2">
            <span className="w-7 h-7 rounded-lg bg-[#0E4D52] flex items-center justify-center text-white shrink-0">
              <ShieldAlert className="w-3.5 h-3.5" strokeWidth={1.6} />
            </span>
            <span className="font-semibold text-[16px] tracking-tight">{t.title}</span>
          </div>
          <a
            href="tel:112"
            className="h-9 px-3.5 rounded-[8px] bg-[#DC2626] text-white text-[12px] font-medium font-mono tabular-nums hover:bg-[#B91C1C] transition-[background-color] duration-150"
          >
            <PhoneCall className="w-3.5 h-3.5" strokeWidth={1.6} />
            <span>112</span>
          </a>
        </div>
      </header>

      <main className="flex-1 overflow-y-auto px-4 sm:px-6 py-6">
        <div className="max-w-[1200px] mx-auto space-y-6">

          <div className="rounded-[18px] bg-[#FFFFFF] border border-[rgba(31,27,22,0.08)] p-5 sm:p-6 shadow-sm">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
              <div>
                <p className="text-[12px] font-semibold text-slate-500 tracking-wider uppercase">{t.subtitle}</p>
                <h1 className="text-[20px] font-bold text-[#1F1B16]">{t.title}</h1>
              </div>
              {user && (
                <a
                  href="/emergency"
                  className="h-10 px-4 rounded-[10px] bg-[#DC2626] text-white font-medium text-[13px] inline-flex items-center gap-2 hover:bg-[#B91C1C] transition-[background-color] duration-150"
                >
                  <PhoneCall className="w-4 h-4" strokeWidth={1.6} />
                  <span>Emergency 112</span>
                </a>
              )}
            </div>
            <div className="rounded-[12px] bg-[#FDFBF7] border border-[rgba(31,27,22,0.06)] p-4">
              <p className="text-[13px] text-slate-600 leading-[1.6]">
                <strong className="text-[#1F1B16]">{t.disclaimerTitle}:</strong> {t.disclaimer}
              </p>
            </div>
          </div>

          {/* Filter tabs */}
          <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
            {(["all", "womens_support", "legal_aid", "medical", "ngo", "emergency"] as const).map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => setFilter(f)}
                className={`whitespace-nowrap px-4 py-2 rounded-full text-[12px] font-medium transition-[background-color,color] duration-150 ${
                  filter === f
                    ? "bg-[#0E4D52] text-white"
                    : "bg-[#FFFFFF] border border-slate-200 text-slate-600 hover:bg-slate-50"
                }`}
              >
                {FILTER_LABELS[f]}
              </button>
            ))}
          </div>

          {!user && (
            <div className="rounded-[12px] bg-[#FDFBF7] border border-[rgba(31,27,22,0.06)] p-4">
              <p className="text-[13px] text-slate-600">{t.noUser}</p>
            </div>
          )}

          {/* Organizations grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredOrgs.map((org) => (
              <div
                key={org.id}
                className="rounded-[14px] bg-[#FFFFFF] border border-[rgba(31,27,22,0.08)] p-5 shadow-sm hover:shadow-[0_4px_12px_rgba(15,23,42,0.08)] transition-[shadow] duration-150"
              >
                <div className="flex items-start justify-between gap-3 mb-3">
                  <div>
                    <h3 className="text-[15px] font-bold text-[#1F1B16]">{org.name}</h3>
                    <p className="text-[11px] text-slate-500 font-mono">{org.city}, {org.state}</p>
                  </div>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                      org.verified
                        ? "bg-[#E7F7EE] text-[#15803D]"
                        : "bg-[#FEF3EC] text-[#D97706]"
                    }`}
                  >
                    {org.verified ? t.verified : t.notVerified}
                  </span>
                  {org.servesWestBengal && (
                    <span
                      className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#E6F4F4] text-[#0F6D72] border border-[#0F6D72]/30"
                    >
                      <MapPin className="w-3 h-3 shrink-0 mt-0.5" strokeWidth={1.4} />
                      {t.servesWestBengal}
                    </span>
                  )}
                </div>

                <p className="text-[12.5px] text-slate-600 leading-[1.55] mb-3">{org.description}</p>

                <div className="space-y-2 mb-3">
                  <div className="flex items-start gap-2 text-[12px] text-slate-500">
                    <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" strokeWidth={1.5} />
                    <div>
                      <p className="text-[#1F1B16] font-medium">{org.address}</p>
                      <p className="text-[11px] font-mono">{org.pincode}</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-2 text-[12px] text-slate-500">
                    <Clock className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" strokeWidth={1.5} />
                    <span>{org.hours}</span>
                  </div>
                </div>

                <div className="mb-3">
                  <p className="text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1">{t.services}</p>
                  <div className="flex flex-wrap gap-1.5">
                    {org.services.map((s) => (
                      <span key={s} className="px-2 py-0.5 rounded-[6px] bg-[#F2F2F2] text-[11px] text-slate-600">
                        {s}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="space-y-2">
                  <a
                    href={`tel:${org.phone}`}
                    className="flex items-center justify-between p-3 rounded-[10px] bg-[#FAF7F2] border border-[rgba(31,27,22,0.06)] hover:bg-[#FFF1F2] transition-[background-color] duration-150"
                  >
                    <div className="flex items-center gap-2">
                      <PhoneCall className="w-4 h-4 text-[#DC2626]" strokeWidth={1.6} />
                      <span className="font-medium text-[#1F1B16]">{t.callNow}</span>
                    </div>
                    <span className="font-mono text-[12px] font-bold text-[#DC2626]">{org.phone}</span>
                  </a>
                  {org.website && (
                    <a
                      href={org.website}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-between p-3 rounded-[10px] bg-[#FAF7F2] border border-[rgba(31,27,22,0.06)] hover:bg-[#E6F4F4] transition-[background-color] duration-150"
                    >
                      <div className="flex items-center gap-2">
                        <BookOpen className="w-4 h-4 text-[#0F6D72]" strokeWidth={1.6} />
                        <span className="font-medium text-[#1F1B16]">{t.website}</span>
                      </div>
                      <span className="text-[11px] text-slate-500">Open</span>
                    </a>
                  )}
                </div>
              </div>
            ))}
          </div>

          {/* Emergency contacts quick dial */}
          <section className="rounded-[16px] border-2 border-[#DC2626]/20 bg-[#FDECEC] p-5 sm:p-6 shadow-sm">
            <div className="flex items-center gap-3 mb-4">
              <PhoneCall className="w-5 h-5 text-[#DC2626]" strokeWidth={1.6} />
              <h2 className="text-[15px] font-bold text-[#1F1B16]">{t.emergencyContacts}</h2>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {SUPPORT_ORGANIZATIONS.filter((o) => o.type === "emergency").map((org) => (
                <a
                  key={org.id}
                  href={`tel:${org.phone}`}
                  className="flex items-center gap-3 p-4 rounded-[12px] bg-[#FFFFFF] border border-[rgba(31,27,22,0.08)] shadow-sm"
                >
                  <div className="w-10 h-10 rounded-[10px] bg-[#DC2626] text-white flex items-center justify-center shrink-0 shadow-[0_4px_12px_rgba(220,38,38,0.2)]">
                    <PhoneCall className="w-5 h-5" strokeWidth={1.6} />
                  </div>
                  <div>
                    <p className="text-[13px] font-bold text-[#1F1B16]">{org.name}</p>
                    <p className="text-[11px] text-slate-500 font-mono">{org.phone}</p>
                  </div>
                </a>
              ))}
            </div>
          </section>

          <div className="text-center py-6">
            <p className="text-[12px] text-slate-500">{t.offlineNote}</p>
            <button
              type="button"
              onClick={() => router.push("/home")}
              className="mt-4 h-11 px-6 rounded-[10px] bg-[#0E4D52] text-white font-medium text-[13.5px] hover:bg-[#09363A] transition-[background-color] duration-150"
            >
              {t.backToHome}
            </button>
          </div>

        </div>
      </main>
    </div>
  );
}
