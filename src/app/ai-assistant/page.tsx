"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { ShieldAlert, RotateCcw, Send, Mic, Volume2 } from "lucide-react";
import { getSafetyGuidance } from "@/features/ai-assistant/actions";
import { useAppLanguage } from "@/lib/i18n/LanguageContext";

const ASSISTANT_I18N = {
  bn: {
    title: "AI নিরাপত্তা সহকারী",
    subtitle: "বাংলা, হিন্দি বা ইংরেজিতে নিরাপত্তা পরামর্শ পান",
    ask: "আপনার প্রশ্ন লিখুন",
    send: "পাঠান",
    listening: "শোনা হচ্ছে...",
    stopListening: "শোনা বন্ধ করুন",
    noMic: "মাইক্রোফোন খুঁজে পাওয়া যায়নি",
    welcome: "নমস্কার! আমি HERROUTE AI নিরাপত্তা সহকারী। আমি আপনাকে জরুরি SOS, নিরাপদ যাত্রা, প্রমাণ সংগ্রহ এবং গার্ডিয়ান নেটওয়ার্ক সম্পর্কে সাহায্য করতে পারি।",
    emergency: "জরুরি পরিস্থিতিতে 112 নম্বরে কল করুন",
  },
  hi: {
    title: "AI सुरक्षा सहायक",
    subtitle: "बांग्ला, हिंदी या अंग्रेजी में सुरक्षा सलाह प्राप्त करें",
    ask: "अपना प्रश्न लिखें",
    send: "भेजें",
    listening: "सुन रहा हूं...",
    stopListening: "सुनना बंद करें",
    noMic: "माइक्रोफोन नहीं मिला",
    welcome: "नमस्ते! मैं HERROUTE AI सुरक्षा सहायक हूं। मैं आपातकालीन SOS, सुरक्षित यात्रा, सबूत संग्रह और गार्जियन नेटवर्क में आपकी मदद कर सकता हूं।",
    emergency: "आपात स्थिति में 112 पर कॉल करें",
  },
  en: {
    title: "AI Safety Assistant",
    subtitle: "Get safety guidance in Bengali, Hindi, or English",
    ask: "Ask your question",
    send: "Send",
    listening: "Listening...",
    stopListening: "Stop listening",
    noMic: "Microphone not found",
    welcome: "Hello! I'm the HERROUTE AI Safety Assistant. I can help you with emergency SOS, safe journeys, evidence collection, and guardian networks.",
    emergency: "In an emergency, call 112",
  },
} as const;

type AssistantLang = "bn" | "hi" | "en";

export default function SafetyAssistantPage() {
  const router = useRouter();
  const { lang } = useAppLanguage();
  const t = ASSISTANT_I18N[lang as AssistantLang] || ASSISTANT_I18N.en;
  const [query, setQuery] = useState("");
  const [messages, setMessages] = useState<Array<{ role: "user" | "assistant"; content: string }>>([
    { role: "assistant", content: t.welcome },
  ]);
  const [loading, setLoading] = useState(false);
  const [listening, setListening] = useState(false);

  const handleSend = async () => {
    if (!query.trim()) return;
    const userQuery = query;
    setQuery("");
    setMessages((prev) => [...prev, { role: "user", content: userQuery }]);
    setLoading(true);

    try {
      const res = await getSafetyGuidance(userQuery, lang as AssistantLang);
      if (res.success) {
        setMessages((prev) => [
          ...prev,
          { role: "assistant", content: res.data.response },
        ]);
      }
    } catch {
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: "Sorry, I couldn't process your request. Please try again." },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") handleSend();
  };

  const toggleListening = () => {
    setListening(!listening);
  };

  return (
    <div className="min-h-screen bg-[#EDF6FA] text-[#0F172A]">
      <header className="sticky top-0 z-20 border-b border-white/60 bg-white/80 backdrop-blur-sm px-4 sm:px-6 py-3.5">
        <div className="max-w-[1200px] mx-auto flex items-center justify-between">
          <button type="button" onClick={() => router.back()} className="h-9 w-9 rounded-xl border border-slate-200 text-slate-700 flex items-center justify-center hover:bg-slate-50 transition-[background-color] duration-150">
            <RotateCcw className="w-4 h-4 rotate-180" strokeWidth={1.6} />
          </button>
          <div className="flex items-center gap-2">
            <ShieldAlert className="w-6 h-6 text-[#0E4D52]" strokeWidth={1.6} />
            <span className="font-semibold text-[16px] tracking-tight">{t.title}</span>
          </div>
        </div>
      </header>

      <main className="flex-1 overflow-y-auto px-4 sm:px-6 py-6">
        <div className="max-w-[1200px] mx-auto space-y-6">
          <div className="rounded-[18px] bg-[#FFFFFF] border border-[rgba(31,27,22,0.08)] p-5 sm:p-6 shadow-sm">
            <p className="text-[13px] text-[#5E554A] mb-3">{t.subtitle}</p>
            <div className="bg-[#0E4D52] text-[#FFFFFF] p-4 rounded-[12px] mb-4">
              <p className="text-[12px] text-[#D7F2EE] font-medium mb-2">{t.emergency}</p>
              <div className="flex gap-2">
                <span className="text-[11px] font-mono bg-[#D7F2EE] text-[#0F172A] px-2 py-1 rounded">112</span>
                <span className="text-[11px] font-mono bg-[#D7F2EE] text-[#0F172A] px-2 py-1 rounded">1091</span>
                <span className="text-[11px] font-mono bg-[#D7F2EE] text-[#0F172A] px-2 py-1 rounded">108</span>
                <span className="text-[11px] font-mono bg-[#D7F2EE] text-[#0F172A] px-2 py-1 rounded">139</span>
              </div>
            </div>
          </div>

          {/* Chat messages */}
          <div className="rounded-[18px] bg-[#FFFFFF] border border-[rgba(31,27,22,0.08)] p-4 shadow-sm h-[60vh] overflow-y-auto flex flex-col gap-3">
            {messages.map((m, i) => (
              <div
                key={i}
                className={`flex gap-3 ${
                  m.role === "user" ? "justify-end" : "justify-start"
                }`}
              >
                <div
                  className={`max-w-[80%] p-3 rounded-[12px] ${
                    m.role === "user"
                      ? "bg-[#0E4D52] text-[#FFFFFF] rounded-br-none"
                      : "bg-[#FAF7F2] text-[#1F1B16] rounded-bl-none"
                  }`}
                >
                  {m.content}
                </div>
              </div>
            ))}
            {loading && (
              <div className="justify-start">
                <div className="bg-[#FAF7F2] p-3 rounded-[12px] rounded-bl-none text-[#1F1B16] animate-pulse">
                  Typing...
                </div>
              </div>
            )}
          </div>

          {/* Input */}
          <div className="rounded-[18px] bg-[#FFFFFF] border border-[rgba(31,27,22,0.08)] p-3 shadow-sm">
            <div className="flex gap-2">
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder={t.ask}
                className="flex-1 h-10 bg-[#FAF7F2] border border-[rgba(31,27,22,0.14)] rounded-[10px] px-3 text-[13px] focus:outline-none focus:border-[#0E4D52]"
                disabled={loading}
              />
              <button
                type="button"
                onClick={handleSend}
                disabled={loading || !query.trim()}
                className="h-10 px-4 rounded-[10px] bg-[#0E4D52] text-white font-medium text-[13px] disabled:opacity-50 hover:bg-[#09363A] transition-[background-color] duration-150"
              >
                {loading ? "..." : t.send}
              </button>
              <button
                type="button"
                onClick={toggleListening}
                className="h-10 w-10 rounded-[10px] bg-[#FAF7F2] border border-[rgba(31,27,22,0.14)] text-[#0F172A] flex items-center justify-center hover:bg-[#0E4D52] hover:text-[#FFFFFF] transition-[all] duration-150"
                title={listening ? t.stopListening : t.listening}
              >
                <Mic className="w-5 h-5" strokeWidth={1.6} />
              </button>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
