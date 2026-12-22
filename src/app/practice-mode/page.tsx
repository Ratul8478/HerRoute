"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ShieldCheck, PhoneCall, MapPin, Users, RotateCcw } from "lucide-react";
import type { PracticeModeFeature } from "@/features/practice-mode/types";
import { useAppLanguage } from "@/lib/i18n/LanguageContext";

const PRACTICE_I18N = {
  bn: {
    title: "অভ্যাস মোড",
    subtitle: "হ 실제 SOS, যাত্রা ট্র্যাকিং এবং প্রমাণ সংগ্রহের অনুশীলন করুন – কোনো নথ Senত वहाँ বা লোকেশন শেয়ারিং ছাড়া।",
    sosTitle: "SOS অনুশীলন",
    sosDesc: "SOS বাটন চাপুন এবং দেখুন কিভাবে এটি আপনার গার্ডিয়ানদের নোটিফিকেশন পাঠায়।",
    sosButton: "SOS অনুশীলন করুন",
    journeyTitle: "যাত্রা অনুশীলন",
    journeyDesc: "একটি যাত্রা শুরু করুন, চেক-ইন করুন এবং নিরাপদ পৌঁছানো নিশ্চিত করুন।",
    journeyButton: "যাত্রা অনুশীলন করুন",
    evidenceTitle: "প্রমাণ সংগ্রহ অনুশীলন",
    evidenceDesc: "নিরাপদ ভল্টে অডিও/ভিডিও/ফটো রেকর্ড করুন এবং সংরক্ষণ করুন।",
    evidenceButton: "প্রমাণ অনুশীলন করুন",
    guardianTitle: "গার্ডিয়ান অনুশীলন",
    guardianDesc: "একজন বিশ্বস্ত গার্ডিয়াকে আমন্ত্রণ জানান এবং লোকেশন শেয়ারিং সেশন শুরু করুন।",
    guardianButton: "গার্ডিয়ান অনুশীলন করুন",
    practiceTitle: "অভ্যাস সেশন",
    practiceDesc: "নিরাপদে অনুশীলন করুন - কোন জরুরি সতর্কতা পাঠানো হবে না।",
    backToHome: "হোমে ফিরুন",
    completed: "সম্পূর্ণ हुआ! আপনি এই ফিচারটি অনুশীলন করেছেন।",
    close: "বন্ধ করুন",
  },
  hi: {
    title: "अभ्यास मोड",
    subtitle: "वास्तविक SOS, यात्रा ट्रैकिंग और सबूत संग्रह का अभ्यास करें - कोई सचेतना या स्थान साझा नहीं।",
    sosTitle: "SOS अभ्यास",
    sosDesc: "SOS बटन दबाएं और देखें कि यह आपके गार्जियन को नोटिफिकेशन कैसे भेजता है।",
    sosButton: "SOS अभ्यास करें",
    journeyTitle: "यात्रा अभ्यास",
    journeyDesc: "एक यात्रा शुरू करें, चेक-इन करें और सुरक्षित पहुंच सुनिश्चित करें।",
    journeyButton: "यात्रा अभ्यास करें",
    evidenceTitle: "सबूत संग्रह अभ्यास",
    evidenceDesc: "सुरक्षित वॉल्ट में ऑडियो/वीडियो/फोटो रिकॉर्ड और संग्रहीत करें।",
    evidenceButton: "सबूत अभ्यास करें",
    guardianTitle: "गार्जियन अभ्यास",
    guardianDesc: "एक विश्वसनीय गार्जियन को आमंत्रित करें और स्थान साझाकरण सत्र शुरू करें।",
    guardianButton: "गार्जियन अभ्यास करें",
    practiceTitle: "अभ्यास सत्र",
    practiceDesc: "सुरक्षित रूप से अभ्यास करें - कोई आपातकालीन सूचना नहीं भेजी जाएगी।",
    backToHome: "होम पर वापस जाएं",
    completed: "पूर्ण हुआ! आपने इस फीचर का अभ्यास कर लिया है।",
    close: "बंद करें",
  },
  en: {
    title: "Practice Mode",
    subtitle: "Practice SOS, journey tracking, and evidence collection safely - no real alerts or location sharing.",
    sosTitle: "Practice SOS",
    sosDesc: "Press the SOS button and see how it notifies your guardians.",
    sosButton: "Practice SOS",
    journeyTitle: "Practice Journey",
    journeyDesc: "Start a journey, check in, and confirm safe arrival.",
    journeyButton: "Practice Journey",
    evidenceTitle: "Practice Evidence Collection",
    evidenceDesc: "Record and store audio/video/photo evidence in the secure vault.",
    evidenceButton: "Practice Evidence",
    guardianTitle: "Practice Guardian",
    guardianDesc: "Invite a trusted guardian and start a location sharing session.",
    guardianButton: "Practice Guardian",
    practiceTitle: "Practice Session",
    practiceDesc: "Practice safely - no real alerts will be sent.",
    backToHome: "Back to Home",
    completed: "Complete! You've practiced this feature.",
    close: "Close",
  },
} as const;

type PracticeLang = "bn" | "hi" | "en";

const FEATURES: Array<{
  key: PracticeModeFeature;
  icon: React.ElementType;
  titleKey: keyof typeof PRACTICE_I18N.en;
  descKey: keyof typeof PRACTICE_I18N.en;
  buttonKey: keyof typeof PRACTICE_I18N.en;
}> = [
  {
    key: "sos",
    icon: PhoneCall,
    titleKey: "sosTitle",
    descKey: "sosDesc",
    buttonKey: "sosButton",
  },
  {
    key: "journey",
    icon: MapPin,
    titleKey: "journeyTitle",
    descKey: "journeyDesc",
    buttonKey: "journeyButton",
  },
  {
    key: "evidence",
    icon: ShieldCheck,
    titleKey: "evidenceTitle",
    descKey: "evidenceDesc",
    buttonKey: "evidenceButton",
  },
  {
    key: "guardian",
    icon: Users,
    titleKey: "guardianTitle",
    descKey: "guardianDesc",
    buttonKey: "guardianButton",
  },
];

export default function PracticeModePage() {
  const router = useRouter();
  const { lang } = useAppLanguage();
  const t = PRACTICE_I18N[lang as PracticeLang] || PRACTICE_I18N.en;
  const [practicing, setPracticing] = useState<PracticeModeFeature | null>(null);

  const handlePractice = (feature: PracticeModeFeature) => {
    setPracticing(feature);
  };

  const handleClose = () => {
    setPracticing(null);
  };

  if (practicing) {
    const feature = FEATURES.find((f) => f.key === practicing)!;
    return (
      <div className="min-h-screen bg-[#EDF6FA] text-[#0F172A]">
        <header className="sticky top-0 z-20 border-b border-white/60 bg-white/80 backdrop-blur-sm px-4 sm:px-6 py-3.5">
          <div className="max-w-[1200px] mx-auto flex items-center justify-between">
            <button type="button" onClick={handleClose} className="h-9 w-9 rounded-xl border border-slate-200 text-slate-700 flex items-center justify-center hover:bg-slate-50 transition-[background-color] duration-150">
              <RotateCcw className="w-4 h-4 rotate-180" strokeWidth={1.6} />
            </button>
            <span className="font-semibold text-[16px] tracking-tight">{t[feature.titleKey]}</span>
          </div>
        </header>
        <main className="flex-1 overflow-y-auto px-4 sm:px-6 py-6">
          <div className="max-w-[1200px] mx-auto space-y-6">
            <div className="rounded-[18px] bg-[#FFFFFF] border border-[rgba(31,27,22,0.08)] p-5 sm:p-6 shadow-sm">
              <div className="flex items-center gap-3 mb-4">
                <feature.icon className="w-6 h-6 text-[#0E4D52]" strokeWidth={1.6} />
                <h2 className="text-[18px] font-bold text-[#1F1B16]">{t[feature.titleKey]}</h2>
              </div>
              <p className="text-[13px] text-[#5E554A] mb-6">{t[feature.descKey]}</p>
              <div className="bg-[#FDFBF7] border border-[rgba(31,27,22,0.06)] p-5 rounded-[14px]">
                <p className="text-[13px] text-[#1F1B16] font-medium">{t.practiceDesc}</p>
                <p className="text-[12px] text-[#5E554A] mt-2">This is a simulated practice session. No real SOS alerts, journey tracking, or location sharing will occur.</p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setPracticing(null);
                  if (practicing === "sos") router.push("/emergency");
                  else if (practicing === "journey") router.push("/journey/active");
                  else if (practicing === "evidence") router.push("/evidence-vault");
                  else router.push("/guardians");
                }}
                className="w-full h-11 rounded-[10px] bg-[#0E4D52] text-white font-medium text-[13.5px] hover:bg-[#09363A] transition-[background-color] duration-150"
              >
                Go to {practicing === "sos" ? "Emergency SOS" : practicing === "journey" ? "Journey Tracking" : practicing === "evidence" ? "Evidence Vault" : "Guardian Network"}
              </button>
            </div>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#EDF6FA] text-[#0F172A]">
      <header className="sticky top-0 z-20 border-b border-white/60 bg-white/80 backdrop-blur-sm px-4 sm:px-6 py-3.5">
        <div className="max-w-[1200px] mx-auto flex items-center justify-between">
          <button type="button" onClick={() => router.back()} className="h-9 w-9 rounded-xl border border-slate-200 text-slate-700 flex items-center justify-center hover:bg-slate-50 transition-[background-color] duration-150">
            <RotateCcw className="w-4 h-4 rotate-180" strokeWidth={1.6} />
          </button>
          <span className="font-semibold text-[16px] tracking-tight">{t.title}</span>
        </div>
      </header>
      <main className="flex-1 overflow-y-auto px-4 sm:px-6 py-6">
        <div className="max-w-[1200px] mx-auto space-y-6">
          <div className="rounded-[18px] bg-[#FFFFFF] border border-[rgba(31,27,22,0.08)] p-5 sm:p-6 shadow-sm">
            <div className="flex items-center gap-3 mb-4">
              <ShieldCheck className="w-6 h-6 text-[#0E4D52]" strokeWidth={1.6} />
              <h1 className="text-[20px] font-bold text-[#1F1B16]">{t.title}</h1>
            </div>
            <p className="text-[13px] text-[#5E554A] mb-6">{t.subtitle}</p>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {FEATURES.map((f) => (
                <div key={f.key} className="rounded-[14px] bg-[#FFFFFF] border border-[rgba(31,27,22,0.08)] p-5 shadow-sm hover:border-[#0E4D52] transition-[border-color] duration-150">
                  <div className="flex items-center gap-3 mb-4">
                    <f.icon className="w-6 h-6 text-[#0E4D52]" strokeWidth={1.6} />
                    <h3 className="text-[15px] font-bold text-[#1F1B16]">{t[f.titleKey]}</h3>
                  </div>
                  <p className="text-[12px] text-[#5E554A] mb-5">{t[f.descKey]}</p>
                  <button
                    type="button"
                    onClick={() => handlePractice(f.key)}
                    className="w-full h-10 rounded-[10px] bg-[#0E4D52] text-white text-[12.5px] font-medium hover:bg-[#09363A] transition-[background-color] duration-150"
                  >
                    {t[f.buttonKey]}
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
