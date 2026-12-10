"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { PhoneCall, ShieldCheck, MapPin, Navigation, Volume2, VolumeX } from "lucide-react";
import { useAppLanguage } from "@/lib/i18n/LanguageContext";

const COPY = {
  bn: {
    badge: "সহজ মোড · সবার জন্য",
    title: "এক ট্যাপেই নিরাপদ থাকুন",
    subtitle: "পড়তে অসুবিধা হলে 🔊 শুনুন বাটনে চাপ দিন — সব কথা বাংলায় শোনা যাবে।",
    speakBtn: "শুনুন",
    stopBtn: "থামান",
    voiceText:
      "বিপদে পড়লে লাল রঙের ১১২ বাটনে চাপ দিন। নিরাপদে পৌঁছালে সবুজ বাটনে চাপ দিন। কাছের থানা ও হাসপাতাল দেখতে নীল ম্যাপ বাটনে চাপ দিন।",
    cards: [
      {
        label: "১১২ জরুরি কল",
        sub: "পুলিশকে সরাসরি কল করুন",
        href: "tel:112",
        external: true,
        bg: "bg-[#DC2626] hover:bg-[#B91C1C] text-white border-[#DC2626]",
        icon: PhoneCall,
      },
      {
        label: "আমি নিরাপদ আছি",
        sub: "পরিবারকে ১ ট্যাপে জানান",
        href: "/check-ins",
        external: false,
        bg: "bg-[#15803D] hover:bg-[#166534] text-white border-[#15803D]",
        icon: ShieldCheck,
      },
      {
        label: "কাছের থানা ও হাসপাতাল",
        sub: "কলকাতা লাইভ ম্যাপ দেখুন",
        href: "/explore",
        external: false,
        bg: "bg-[#0284C7] hover:bg-[#0369A1] text-white border-[#0284C7]",
        icon: MapPin,
      },
      {
        label: "গাড়ি / অটো ট্র্যাকিং",
        sub: "রাস্তায় লাইভ লোকেশন শেয়ার",
        href: "/active-journey",
        external: false,
        bg: "bg-[#D97706] hover:bg-[#B45309] text-white border-[#D97706]",
        icon: Navigation,
      },
    ],
  },
  hi: {
    badge: "आसान मोड · सभी के लिए",
    title: "एक टैप में सुरक्षित रहें",
    subtitle: "पढ़ने में दिक्कत हो तो 🔊 सुनें दबाएँ — सब कुछ हिन्दी में सुनाई देगा।",
    speakBtn: "सुनें",
    stopBtn: "रोकें",
    voiceText:
      "आपातकाल में लाल ११२ बटन दबाएँ। सुरक्षित पहुँचने पर हरा बटन दबाएँ। नज़दीकी पुलिस थाना और अस्पताल देखने के लिए नीला मैप बटन दबाएँ।",
    cards: [
      {
        label: "112 आपातकालीन कॉल",
        sub: "सीधे 24/7 पुलिस सहायता",
        href: "tel:112",
        external: true,
        bg: "bg-[#DC2626] hover:bg-[#B91C1C] text-white border-[#DC2626]",
        icon: PhoneCall,
      },
      {
        label: "मैं सुरक्षित हूँ",
        sub: "परिवार को 1 टैप में बताएँ",
        href: "/check-ins",
        external: false,
        bg: "bg-[#15803D] hover:bg-[#166534] text-white border-[#15803D]",
        icon: ShieldCheck,
      },
      {
        label: "नज़दीकी थाना व अस्पताल",
        sub: "कोलकाता लाइव सेफ्टी मैप देखें",
        href: "/explore",
        external: false,
        bg: "bg-[#0284C7] hover:bg-[#0369A1] text-white border-[#0284C7]",
        icon: MapPin,
      },
      {
        label: "मेरी सवारी ट्रैक करें",
        sub: "कैब / ऑटो का लाइव रूट शेयर करें",
        href: "/active-journey",
        external: false,
        bg: "bg-[#D97706] hover:bg-[#B45309] text-white border-[#D97706]",
        icon: Navigation,
      },
    ],
  },
  en: {
    badge: "Easy Mode · For Everyone",
    title: "Stay safe in 1 tap",
    subtitle: "Tap 🔊 Listen anytime to hear simple step-by-step voice guidance.",
    speakBtn: "Listen",
    stopBtn: "Stop",
    voiceText:
      "In any emergency, tap the red 112 button to call police. Tap green when you reach safely. Tap blue to see nearby police stations and hospitals in Kolkata.",
    cards: [
      {
        label: "Call 112 Emergency",
        sub: "Direct 24/7 police dispatch",
        href: "tel:112",
        external: true,
        bg: "bg-[#DC2626] hover:bg-[#B91C1C] text-white border-[#DC2626]",
        icon: PhoneCall,
      },
      {
        label: "I Am Safe",
        sub: "1-tap arrival check-in",
        href: "/check-ins",
        external: false,
        bg: "bg-[#15803D] hover:bg-[#166534] text-white border-[#15803D]",
        icon: ShieldCheck,
      },
      {
        label: "Nearby Police & Hospital",
        sub: "Open Kolkata live safety map",
        href: "/explore",
        external: false,
        bg: "bg-[#0284C7] hover:bg-[#0369A1] text-white border-[#0284C7]",
        icon: MapPin,
      },
      {
        label: "Track My Ride",
        sub: "Share live cab / auto route",
        href: "/active-journey",
        external: false,
        bg: "bg-[#D97706] hover:bg-[#B45309] text-white border-[#D97706]",
        icon: Navigation,
      },
    ],
  },
} as const;

export function EasySafetyPanel() {
  const { lang, setLang } = useAppLanguage();
  const [speaking, setSpeaking] = useState(false);
  const t = COPY[lang];

  useEffect(() => {
    return () => {
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const toggleVoice = () => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    if (speaking) {
      window.speechSynthesis.cancel();
      setSpeaking(false);
      return;
    }
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(t.voiceText);
    utterance.lang = lang === "bn" ? "bn-IN" : lang === "hi" ? "hi-IN" : "en-IN";
    utterance.rate = 0.92;
    utterance.onend = () => setSpeaking(false);
    utterance.onerror = () => setSpeaking(false);
    setSpeaking(true);
    window.speechSynthesis.speak(utterance);
  };

  return (
    <section
      aria-label="Easy visual safety controls"
      className="alpine-glass rounded-[24px] p-5 sm:p-6 space-y-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="inline-block font-mono text-[11.5px] font-semibold text-[#0369A1] bg-white/85 px-2.5 py-0.5 rounded-full border border-white">
            {t.badge}
          </span>
          <h2 className="text-[20px] sm:text-[22px] font-semibold text-slate-900 mt-1.5">
            {t.title}
          </h2>
          <p className="text-[13px] text-slate-600 mt-0.5">{t.subtitle}</p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={toggleVoice}
            className="h-9 px-3.5 rounded-full bg-[#0E4D52] hover:bg-[#09363A] text-white text-[12.5px] font-medium inline-flex items-center gap-1.5 cursor-pointer transition-colors"
          >
            {speaking ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            <span>{speaking ? t.stopBtn : t.speakBtn}</span>
          </button>

          <div className="inline-flex rounded-full bg-white/85 p-0.5 border border-slate-200">
            <button
              type="button"
              onClick={() => setLang("bn")}
              className={`px-3 min-h-[36px] rounded-full text-[12px] font-semibold cursor-pointer transition-colors ${
                lang === "bn" ? "bg-[#0284C7] text-white" : "text-slate-600 hover:text-slate-900"
              }`}
            >
              বাংলা
            </button>
            <button
              type="button"
              onClick={() => setLang("hi")}
              className={`px-3 min-h-[36px] rounded-full text-[12px] font-semibold cursor-pointer transition-colors ${
                lang === "hi" ? "bg-[#0284C7] text-white" : "text-slate-600 hover:text-slate-900"
              }`}
            >
              हिन्दी
            </button>
            <button
              type="button"
              onClick={() => setLang("en")}
              className={`px-3 min-h-[36px] rounded-full text-[12px] font-semibold cursor-pointer transition-colors ${
                lang === "en" ? "bg-[#0284C7] text-white" : "text-slate-600 hover:text-slate-900"
              }`}
            >
              EN
            </button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {t.cards.map((card) => {
          const Icon = card.icon;
          const inner = (
            <div className="flex items-center gap-3.5">
              <span className="w-11 h-11 rounded-2xl bg-white/20 flex items-center justify-center shrink-0">
                <Icon className="w-5.5 h-5.5" strokeWidth={2} />
              </span>
              <div className="min-w-0">
                <div className="text-[15px] font-bold leading-snug">{card.label}</div>
                <div className="text-[12px] opacity-90 truncate mt-0.5">{card.sub}</div>
              </div>
            </div>
          );

          return card.external ? (
            <a
              key={card.label}
              href={card.href}
              className={`card-3d rounded-[18px] p-4 border shadow-sm block ${card.bg}`}
            >
              {inner}
            </a>
          ) : (
            <Link
              key={card.label}
              href={card.href}
              className={`card-3d rounded-[18px] p-4 border shadow-sm block ${card.bg}`}
            >
              {inner}
            </Link>
          );
        })}
      </div>
    </section>
  );
}
