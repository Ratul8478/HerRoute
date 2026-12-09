"use client";

import Link from "next/link";
import {
  Clock,
  MapPin,
  PhoneCall,
  CheckCircle2,
  Navigation,
  HeartPulse,
  Train,
  Building2,
  FileText,
  AlertTriangle,
  ArrowRight,
  Compass,
} from "lucide-react";
import { useAppLanguage } from "@/lib/i18n/LanguageContext";
import { EasySafetyPanel } from "./EasySafetyPanel";

const DASHBOARD_COPY = {
  bn: {
    signedIn: "সাইন-ইন:",
    safeZone: "নিরাপদ জোন",
    title: "ভ্রমণ সুরক্ষা ওভারভিউ",
    sosBtn: "১১২ SOS",
    mapBtn: "কলকাতা ম্যাপ",
    checkInBtn: "১-ট্যাপ চেক-ইন",
    guideBtn: "পশ্চিমবঙ্গ গাইড",
    safetyScoreLabel: "সেফটি স্কোর · ৩৬টি রাজ্য গাইড",
    safetyScoreSub: "যাচাইকৃত রুট · আলোকিত করিডোর",
    nextCheckIn: "পরবর্তী চেক-ইন",
    graceWindow: "সঠিক সময়ে · ৩০ মিনিট গ্রেস",
    emergencyLines: "জাতীয় জরুরি নম্বর",
    emergencySub: "২৪/৭ পুলিশ, মহিলা ডেস্ক ও GPS SOS",
    arrivalTitle: "পৌঁছানোর নিশ্চয়তা: কলকাতা করিডোর",
    activeBadge: "সক্রিয়",
    arrivalDesc: "নিচের বাটনে চাপ দিলে আপনার পরিবার ও বিশ্বস্ত পরিচিতিরা নিরাপদ পৌঁছানোর বার্তা পাবেন।",
    confirmSafeBtn: "নিরাপদে পৌঁছেছি",
    utilitiesTitle: "ফিল্ড সেফটি টুলস",
    utilitiesAll: "সব গাইড দেখুন",
    tools: [
      { label: "লাইভ জার্নি গার্ডিয়ান", meta: "ক্যাব ও ট্রেন GPS", href: "/active-journey", icon: Navigation, iconBg: "bg-[#E6F4F4] text-[#0E4D52] border-[#0F6D72]/25" },
      { label: "মেডিকেল ও লকস্ক্রিন QR", meta: "স্বাস্থ্য পাস", href: "/medical-emergency", icon: HeartPulse, iconBg: "bg-[#FDECEC] text-[#B8332A] border-[#B8332A]/25" },
      { label: "ডিজিটাল পকেট কার্ড", meta: "প্রিন্ট / QR", href: "/trip-dossier", icon: FileText, iconBg: "bg-[#F8EAF1] text-[#7C2D56] border-[#7C2D56]/25" },
      { label: "মেট্রো ও রাতের যাত্রা", meta: "মহিলা কোচ ও বুথ", href: "/transit-safety", icon: Train, iconBg: "bg-[#EAEFFA] text-[#2B4C8C] border-[#2B4C8C]/25" },
      { label: "হোটেল ও রুম সুরক্ষা", meta: "চেকলিস্ট", href: "/stay-safety", icon: Building2, iconBg: "bg-[#E7F7EE] text-[#15803D] border-[#15803D]/25" },
      { label: "বিপদ বা নিরাপদ স্থান জানান", meta: "রিপোর্ট করুন", href: "/report-incident", icon: AlertTriangle, iconBg: "bg-[#FEF3DC] text-[#B45309] border-[#D97706]/30" },
    ],
  },
  hi: {
    signedIn: "साइन-इन:",
    safeZone: "सुरक्षित क्षेत्र",
    title: "यात्रा सुरक्षा ओवरव्यू",
    sosBtn: "112 SOS",
    mapBtn: "कोलकाता मैप",
    checkInBtn: "1-टैप चेक-इन",
    guideBtn: "पश्चिम बंगाल गाइड",
    safetyScoreLabel: "सेफ्टी स्कोर · 36 राज्य गाइड",
    safetyScoreSub: "सत्यापित मार्ग · रोशन कॉरिडोर",
    nextCheckIn: "अगला चेक-इन",
    graceWindow: "समय पर · 30 मिनट ग्रेस",
    emergencyLines: "राष्ट्रीय आपातकालीन नंबर",
    emergencySub: "24/7 पुलिस, महिला डेस्क व GPS SOS",
    arrivalTitle: "आगमन पुष्टि: कोलकाता कॉरिडोर",
    activeBadge: "सक्रिय",
    arrivalDesc: "नीचे टैप करने पर आपके भरोसेमंद संपर्कों को सुरक्षित पहुँचने का संदेश मिल जाएगा।",
    confirmSafeBtn: "मैं सुरक्षित हूँ",
    utilitiesTitle: "फ़ील्ड सुरक्षा टूल्स",
    utilitiesAll: "सभी गाइड देखें",
    tools: [
      { label: "लाइव जर्नी गार्जियन", meta: "कैब व ट्रेन GPS", href: "/active-journey", icon: Navigation, iconBg: "bg-[#E6F4F4] text-[#0E4D52] border-[#0F6D72]/25" },
      { label: "मेडिकल व लॉकस्क्रीन QR", meta: "हेल्थ पास", href: "/medical-emergency", icon: HeartPulse, iconBg: "bg-[#FDECEC] text-[#B8332A] border-[#B8332A]/25" },
      { label: "डिजिटल पॉकेट कार्ड", meta: "प्रिंट / QR", href: "/trip-dossier", icon: FileText, iconBg: "bg-[#F8EAF1] text-[#7C2D56] border-[#7C2D56]/25" },
      { label: "मेट्रो व रात्रि यात्रा", meta: "महिला कोच व बूथ", href: "/transit-safety", icon: Train, iconBg: "bg-[#EAEFFA] text-[#2B4C8C] border-[#2B4C8C]/25" },
      { label: "होटल व कमरा सुरक्षा", meta: "चेकलिस्ट", href: "/stay-safety", icon: Building2, iconBg: "bg-[#E7F7EE] text-[#15803D] border-[#15803D]/25" },
      { label: "खतरा या सुरक्षित स्थान बताएँ", meta: "रिपोर्ट करें", href: "/report-incident", icon: AlertTriangle, iconBg: "bg-[#FEF3DC] text-[#B45309] border-[#D97706]/30" },
    ],
  },
  en: {
    signedIn: "Signed in as",
    safeZone: "Safe Zone",
    title: "Travel safety overview",
    sosBtn: "112 SOS",
    mapBtn: "Kolkata Map",
    checkInBtn: "1-Tap Check-In",
    guideBtn: "West Bengal Guide",
    safetyScoreLabel: "Safety Score · 36 State Dossiers",
    safetyScoreSub: "Verified Route · Well-Lit Corridors",
    nextCheckIn: "Next scheduled check-in",
    graceWindow: "On schedule · 30 min grace window",
    emergencyLines: "National emergency lines",
    emergencySub: "24/7 police, women desk & GPS SOS",
    arrivalTitle: "Arrival confirmation: Kolkata corridor",
    activeBadge: "Active",
    arrivalDesc: "Trusted emergency contacts receive a confirmation note when you tap below.",
    confirmSafeBtn: "I am safe",
    utilitiesTitle: "Field safety utilities",
    utilitiesAll: "All guides",
    tools: [
      { label: "Live Journey Guardian", meta: "Cab & transit GPS", href: "/active-journey", icon: Navigation, iconBg: "bg-[#E6F4F4] text-[#0E4D52] border-[#0F6D72]/25" },
      { label: "Emergency Medical & QR", meta: "Vitals pass", href: "/medical-emergency", icon: HeartPulse, iconBg: "bg-[#FDECEC] text-[#B8332A] border-[#B8332A]/25" },
      { label: "Digital Pocket Safety Card", meta: "ID & QR", href: "/trip-dossier", icon: FileText, iconBg: "bg-[#F8EAF1] text-[#7C2D56] border-[#7C2D56]/25" },
      { label: "Metro & Night Transit", meta: "Coaches & booths", href: "/transit-safety", icon: Train, iconBg: "bg-[#EAEFFA] text-[#2B4C8C] border-[#2B4C8C]/25" },
      { label: "Room & Stay Security", meta: "Checklist", href: "/stay-safety", icon: Building2, iconBg: "bg-[#E7F7EE] text-[#15803D] border-[#15803D]/25" },
      { label: "Report Hazard or Safe Haven", meta: "Contribute", href: "/report-incident", icon: AlertTriangle, iconBg: "bg-[#FEF3DC] text-[#B45309] border-[#D97706]/30" },
    ],
  },
} as const;

export function DashboardClient({ displayName }: { displayName: string }) {
  const { lang } = useAppLanguage();
  const c = DASHBOARD_COPY[lang];

  return (
    <div className="space-y-6">
      <header className="alpine-glass animate-3d-enter rounded-[28px] p-5 sm:p-7 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <p className="inline-flex items-center gap-2 font-mono text-[12px] text-[#0369A1] bg-white/80 border border-white px-3 py-1 rounded-full mb-2 shadow-sm">
              <span className="w-2 h-2 rounded-full bg-[#10B981]" aria-hidden="true" />
              <span>{c.signedIn} {displayName} · {c.safeZone}</span>
            </p>
            <h1 className="font-display text-[30px] sm:text-[38px] font-normal leading-[1.08] tracking-[-0.025em] text-slate-900">
              {c.title}
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <Link href="/emergency" className="h-10 px-4.5 rounded-full bg-[#DC2626] hover:bg-[#B91C1C] text-white text-[13px] font-semibold inline-flex items-center gap-2 shadow-[0_6px_16px_rgba(220,38,38,0.28)]">
              <PhoneCall className="w-3.5 h-3.5" strokeWidth={1.8} />
              <span>{c.sosBtn}</span>
            </Link>
            <Link href="/explore" className="h-10 px-4.5 rounded-full bg-[#0284C7] hover:bg-[#0369A1] text-white text-[13px] font-medium inline-flex items-center gap-2 shadow-[0_6px_16px_rgba(2,132,199,0.28)]">
              <MapPin className="w-3.5 h-3.5" strokeWidth={1.7} />
              <span>{c.mapBtn}</span>
            </Link>
            <Link href="/check-ins" className="h-10 px-4.5 rounded-full bg-white/85 hover:bg-white border border-white text-slate-800 text-[13px] font-medium inline-flex items-center gap-2 shadow-sm">
              <Clock className="w-3.5 h-3.5 text-[#15803D]" strokeWidth={1.7} />
              <span>{c.checkInBtn}</span>
            </Link>
            <Link href="/destinations/kolkata" className="h-10 px-4.5 rounded-full bg-white/85 hover:bg-white border border-white text-slate-800 text-[13px] font-medium inline-flex items-center gap-2 shadow-sm">
              <Compass className="w-3.5 h-3.5 text-[#0284C7]" strokeWidth={1.7} />
              <span>{c.guideBtn}</span>
            </Link>
          </div>
        </div>

        <EasySafetyPanel />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
          <Link href="/destinations/kolkata" className="lg:col-span-6 alpine-ocean-card rounded-[22px] p-5 sm:p-6 text-white flex items-center justify-between gap-4">
            <div>
              <span className="text-[12px] font-medium text-sky-100/90">{c.safetyScoreLabel}</span>
              <div className="font-mono text-[42px] sm:text-[48px] font-bold leading-none tabular-nums mt-1.5">94%</div>
              <p className="text-[12.5px] text-sky-100 mt-2.5">{c.safetyScoreSub}</p>
            </div>
            <ArrowRight className="w-6 h-6 text-white/80 shrink-0" />
          </Link>

          <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Link href="/check-ins" className="rounded-[20px] bg-white/78 hover:bg-white/95 border border-white p-5 flex flex-col justify-between shadow-sm">
              <span className="text-[13px] font-medium text-slate-600">{c.nextCheckIn}</span>
              <div className="font-mono text-[28px] font-semibold text-slate-900 tabular-nums mt-2">21:30 IST</div>
              <p className="text-[12px] text-[#059669] font-medium mt-1.5">{c.graceWindow}</p>
            </Link>

            <Link href="/emergency" className="rounded-[20px] bg-white/78 hover:bg-white/95 border border-white p-5 flex flex-col justify-between shadow-sm">
              <span className="text-[13px] font-medium text-slate-600">{c.emergencyLines}</span>
              <div className="font-mono text-[28px] font-semibold text-[#DC2626] tabular-nums mt-2">112 · 1091</div>
              <p className="text-[12px] text-slate-600 mt-1.5">{c.emergencySub}</p>
            </Link>
          </div>
        </div>
      </header>

      <section className="alpine-glass rounded-[24px] p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
        <div className="space-y-1.5">
          <span className="inline-flex items-center gap-1.5 text-[11.5px] font-semibold px-2.5 py-0.5 rounded-full bg-[#DCFCE7] text-[#166534]">
            {c.activeBadge}
          </span>
          <h2 className="text-[18px] font-semibold text-slate-900">{c.arrivalTitle}</h2>
          <p className="text-[13.5px] text-slate-600">{c.arrivalDesc}</p>
        </div>
        <Link href="/check-ins" className="h-11 px-6 rounded-full bg-[#15803D] hover:bg-[#166534] text-white text-[14px] font-semibold inline-flex items-center justify-center gap-2 shrink-0">
          <CheckCircle2 className="w-4 h-4" />
          <span>{c.confirmSafeBtn}</span>
        </Link>
      </section>

      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-[16px] font-semibold text-slate-900">{c.utilitiesTitle}</h2>
          <Link href="/destinations" className="text-[13px] font-medium text-[#0284C7] hover:underline">
            {c.utilitiesAll}
          </Link>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {c.tools.map((tool) => {
            const Icon = tool.icon;
            return (
              <Link
                key={tool.href}
                href={tool.href}
                className="card-3d alpine-glass rounded-[18px] p-4 flex items-center gap-3.5 hover:bg-white/90"
              >
                <span className={`w-10 h-10 rounded-xl border flex items-center justify-center shrink-0 ${tool.iconBg}`}>
                  <Icon className="w-5 h-5" strokeWidth={1.6} />
                </span>
                <div className="min-w-0">
                  <div className="text-[14px] font-semibold text-slate-900 truncate">{tool.label}</div>
                  <div className="text-[12px] text-slate-600 truncate">{tool.meta}</div>
                </div>
              </Link>
            );
          })}
        </div>
      </section>
    </div>
  );
}
