"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Settings, LogOut, ShieldAlert, RotateCcw, ChevronRight, PhoneCall, AlertCircle, CheckCircle2 } from "lucide-react";
import { getCurrentUserAction, signOutAction } from "@/features/auth/actions";
import { deleteAccountAction } from "@/features/emergency/actions";
import { useAppLanguage } from "@/lib/i18n/LanguageContext";

const SETTINGS_I18N = {
  bn: {
    title: "প্রোফাইল ও সেটিংস",
    subtitle: "আপনার অ্যাকাউন্ট ও গোপনীয়তা ব্যবস্থাপনা করুন",
    account: "অ্যাকাউন্ট",
    email: "ইমেইল",
    phone: "ফোন নম্বর",
    language: "ভাষা",
    languageCurrent: "বর্তমান: বাংলা",
    privacy: "গোপনীয়তা",
    locationSharing: "স্থান শেয়ারিং",
    locationSharingDesc: "চেক-ইন ও যাত্রা ট্র্যাকিং এর জন্য অবস্থান শেয়ার করুন",
    dataRetention: "ডেটা রিটেনশন",
    dataRetentionDesc: "আপনার ডেটা কতদিন রাখা হবে সেটি নিয়ন্ত্রণ করুন",
    emergency: "জরুরি সেটিংস",
    sosContacts: "SOS পরিচিতি",
    sosContactsDesc: "জরুরি সতর্কতার জন্য বিশ্বস্ত পরিচিতিrospective গুলো",
    deleteAccount: "অ্যাকাউন্ট ডিলিট করুন",
    deleteAccountDesc: "আপনার অ্যাকাউন্ট এবং সমস্ত ব্যক্তিগত ডেটা নিরাপদভাবে মুছে ফেলুন",
    signOut: "সাইন আউট",
    signOutDesc: "আপনার অ্যাকাউন্ট থেকে সাইন আউট করুন",
    deleteConfirm: "অ্যাকাউন্ট ডিলিট করুন?",
    deleteConfirmSub: "এইक्रিয়াটি অপরিবর্তনীয়। আপনার অ্যাকাউন্ট, প্রোফাইল, যাত্রা, চেক-ইন এবং সংগৃহীত সমস্ত ডেটা স্থায়ীভাবে মুছে ফেলা হবে। ডেটা সুরক্ষা আইন (DPDP ২০২৩) অনুযায়ী এটি একটি cutoff_date+7 দিনের পরে প্রসেস করা হবে।",
    deleteButton: "হ্যাঁ, আমার অ্যাকাউন্ট ডিলিট করুন",
    keepButton: "বাতিল করুন",
    deletionRequested: "ডিলিটের অনুরোধ প্রসেস করা হচ্ছে",
    deletionRequestedSub: "আপনার অ্যাকাউন্ট ডিলিশন অনুরোধ রেকর্ড করা হয়েছে। এটি ৭ দিনের মধ্যে প্রসেস করা হবে।",
    syncStatus: "সিঙ্ক স্ট্যাটাস",
    synced: "সিঙ্ক করা হয়েছে",
    offline: "অফলাইন",
    emergency112: "জরুরি 112",
    languageEnglish: "ইংরেজি",
    languageHindi: "হिंदी",
    languageBengali: "বাংলা",
  },
  hi: {
    title: "प्रोफाइल और सेटिंग्स",
    subtitle: "अपने खाता और गोपनीयता प्रबंधित करें",
    account: "खाता",
    email: "ईमेल",
    phone: "फोन नंबर",
    language: "भाषा",
    languageCurrent: "वर्तमान: हिंदी",
    privacy: "गोपनीयता",
    locationSharing: "स्थान साझाकरण",
    locationSharingDesc: "चेक-इन और यात्रा ट्रैकिंग के लिए स्थान साझा करें",
    dataRetention: "डेटा प्रतिधारण",
    dataRetentionDesc: "नियंत्रित करें कि आपका डेटा कितने समय तक रखा जाएगा",
    emergency: "आपातकालीन सेटिंग्स",
    sosContacts: "SOS संपर्क",
    sosContactsDesc: "आपातकालीन अलर्ट के लिए विश्वसनीय संपर्क",
    deleteAccount: "खाता हटाएं",
    deleteAccountDesc: "अपना खाता और सभी व्यक्तिगत डेटा सुरक्षित रूप से हटाएं",
    signOut: "साइन आउट",
    signOutDesc: "अपने खाते से साइन आउट करें",
    deleteConfirm: "खाता हटाएं?",
    deleteConfirmSub: "यह क्रिया अपरिवर्तनीय है। आपका खाता, प्रोफ़ाइल, यात्रा, चेक-इन और एकत्रित सभी डेटा स्थायी रूप से हटा दिया जाएगा। डेटा सुरक्षा कानून (DPDP 2023) के अनुसार, यह कट-ऑफ तिथि + 7 दिनों के बाद संसाधित किया जाएगा।",
    deleteButton: "हां, मेरा खाता हटाएं",
    keepButton: "रद्द करें",
    deletionRequested: "खाता हटाने का अनुरोध संसाधित किया जा रहा है",
    deletionRequestedSub: "आपका खाता हटाने का अनुरोध दर्ज कर लिया गया है। यह 7 दिनों के भीतर संसाधित किया जाएगा।",
    syncStatus: "सिंक स्थिति",
    synced: "सिंक किया गया",
    offline: "ऑफलाइन",
    emergency112: "आपातकालीन 112",
    languageEnglish: "अंग्रेजी",
    languageHindi: "हिंदी",
    languageBengali: "बंगाली",
  },
  en: {
    title: "Profile & Settings",
    subtitle: "Manage your account and privacy",
    account: "Account",
    email: "Email",
    phone: "Phone number",
    language: "Language",
    languageCurrent: "Current: English",
    privacy: "Privacy",
    locationSharing: "Location sharing",
    locationSharingDesc: "Share location for check-ins and journey tracking",
    dataRetention: "Data retention",
    dataRetentionDesc: "Control how long your data is kept",
    emergency: "Emergency settings",
    sosContacts: "SOS contacts",
    sosContactsDesc: "Trusted guardians for emergency alerts",
    deleteAccount: "Delete account",
    deleteAccountDesc: "Permanently remove your account and all personal data",
    signOut: "Sign out",
    signOutDesc: "Sign out of your account",
    deleteConfirm: "Delete account?",
    deleteConfirmSub: "This action is irreversible. Your account, profile, journeys, check-ins, and all collected data will be permanently deleted. Under data protection law (DPDP 2023), this will be processed after a 7-day period.",
    deleteButton: "Yes, delete my account",
    keepButton: "Cancel",
    deletionRequested: "Account deletion requested",
    deletionRequestedSub: "Your account deletion request has been recorded. It will be processed within 7 days.",
    syncStatus: "Sync status",
    synced: "Synced",
    offline: "Offline",
    emergency112: "Emergency 112",
    languageEnglish: "English",
    languageHindi: "Hindi",
    languageBengali: "Bengali",
  },
} as const;

type SettingsLang = "bn" | "hi" | "en";

export default function SettingsPage() {
  const router = useRouter();
  const { lang } = useAppLanguage();
  const t = SETTINGS_I18N[lang as SettingsLang] || SETTINGS_I18N.en;

  const [user, setUser] = useState<{ id: string; displayName: string; email?: string; phone?: string } | null>(null);
  const [loading, setLoading] = useState(true);
  const [deleteDialog, setDeleteDialog] = useState(false);
  const [deletionRequested, setDeletionRequested] = useState(false);

  useEffect(() => {
    let mounted = true;
    (async () => {
      const u = await getCurrentUserAction();
      if (!mounted) return;
      if (!u.success) {
        router.push("/login?next=/settings");
        return;
      }
      setUser({
        id: u.data.id,
        displayName: u.data.displayName || "Traveler",
        email: u.data.email,
        phone: u.data.phone,
      });
      setLoading(false);
    })();
    return () => {
      mounted = false;
    };
  }, [router]);

  const handleSignOut = async () => {
    await signOutAction();
    router.push("/login");
  };

  const handleDeleteAccount = async () => {
    try {
      const result = await deleteAccountAction();
      if (result.success) {
        setDeletionRequested(true);
      }
    } catch {
      // Non-blocking
    }
  };

  if (deletionRequested) {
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
            <span className="font-semibold text-[16px] tracking-tight">{t.title}</span>
          </div>
        </header>
        <main className="flex-1 overflow-y-auto px-4 sm:px-6 py-6">
          <div className="max-w-[1200px] mx-auto">
            <div className="rounded-[18px] bg-[#FFFFFF] border border-[rgba(31,27,22,0.08)] p-6 sm:p-8 text-center">
              <CheckCircle2 className="w-10 h-10 text-[#15803D] mx-auto mb-4" strokeWidth={1.6} />
              <h2 className="text-[18px] font-bold text-[#1F1B16] mb-2">{t.deletionRequested}</h2>
              <p className="text-[13px] text-[#5E554A]">{t.deletionRequestedSub}</p>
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
          <button
            type="button"
            onClick={() => router.back()}
            className="h-9 w-9 rounded-xl border border-slate-200 text-slate-700 flex items-center justify-center hover:bg-slate-50 transition-[background-color] duration-150"
          >
            <ChevronRight className="w-4 h-4 rotate-180" strokeWidth={1.6} />
          </button>
          <div className="flex items-center gap-2">
            <span className="w-7 h-7 rounded-lg bg-[#0E4D52] flex items-center justify-center text-white shrink-0">
              <Settings className="w-3.5 h-3.5" strokeWidth={1.6} />
            </span>
            <span className="font-semibold text-[16px] tracking-tight">{t.title}</span>
          </div>
        </div>
      </header>

      <main className="flex-1 overflow-y-auto px-4 sm:px-6 py-6">
        <div className="max-w-[1200px] mx-auto space-y-6">

          <div>
            <p className="text-[12px] font-semibold text-slate-500 tracking-wider uppercase">{t.subtitle}</p>
          </div>

          {/* Account section */}
          <section className="rounded-[16px] bg-[#FFFFFF] border border-[rgba(31,27,22,0.08)] p-5 sm:p-6 shadow-sm">
            <h2 className="text-[13px] font-bold text-slate-500 tracking-wider uppercase mb-4">{t.account}</h2>
            <div className="space-y-3">
              <div className="flex items-center justify-between p-3.5 rounded-[10px] border border-[rgba(31,27,22,0.06)] bg-[#FAF7F2]">
                <div>
                  <p className="text-[13px] font-medium text-[#1F1B16]">{t.email}</p>
                  <p className="text-[11.5px] text-slate-500">{user?.email || "—"}</p>
                </div>
              </div>
              <div className="flex items-center justify-between p-3.5 rounded-[10px] border border-[rgba(31,27,22,0.06)] bg-[#FAF7F2]">
                <div>
                  <p className="text-[13px] font-medium text-[#1F1B16]">{t.phone}</p>
                  <p className="text-[11.5px] text-slate-500 font-mono">{user?.phone || "Not set"}</p>
                </div>
              </div>
            </div>
          </section>

          {/* Language section */}
          <section className="rounded-[16px] bg-[#FFFFFF] border border-[rgba(31,27,22,0.08)] p-5 sm:p-6 shadow-sm">
            <h2 className="text-[13px] font-bold text-slate-500 tracking-wider uppercase mb-4">{t.language}</h2>
            <div className="flex items-center justify-between p-3.5 rounded-[10px] border border-[rgba(31,27,22,0.06)] bg-[#FAF7F2]">
              <div>
                <p className="text-[13px] font-medium text-[#1F1B16]">{t.languageCurrent}</p>
                <p className="text-[11.5px] text-slate-500">English · বাংলা · हिंदी</p>
              </div>
              <ChevronRight className="w-4 h-4 text-slate-400" />
            </div>
          </section>

          {/* Privacy section */}
          <section className="rounded-[16px] bg-[#FFFFFF] border border-[rgba(31,27,22,0.08)] p-5 sm:p-6 shadow-sm">
            <h2 className="text-[13px] font-bold text-slate-500 tracking-wider uppercase mb-4">{t.privacy}</h2>
            <div className="space-y-3">
              <div className="flex items-center justify-between p-3.5 rounded-[10px] border border-[rgba(31,27,22,0.06)] bg-[#FAF7F2]">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-[#E7F7EE] text-[#15803D] flex items-center justify-center">
                    <CheckCircle2 className="w-4 h-4" strokeWidth={1.6} />
                  </div>
                  <div>
                    <p className="text-[13px] font-medium text-[#1F1B16]">{t.locationSharing}</p>
                    <p className="text-[11.5px] text-slate-500">{t.locationSharingDesc}</p>
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-slate-400" />
              </div>
              <div className="flex items-center justify-between p-3.5 rounded-[10px] border border-[rgba(31,27,22,0.06)] bg-[#FAF7F2]">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-[#FAF7F2] text-slate-500 flex items-center justify-center">
                    <RotateCcw className="w-4 h-4" strokeWidth={1.6} />
                  </div>
                  <div>
                    <p className="text-[13px] font-medium text-[#1F1B16]">{t.dataRetention}</p>
                    <p className="text-[11.5px] text-slate-500">{t.dataRetentionDesc}</p>
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-slate-400" />
              </div>
            </div>
          </section>

          {/* Emergency section */}
          <section className="rounded-[16px] bg-[#FFFFFF] border border-[rgba(31,27,22,0.08)] p-5 sm:p-6 shadow-sm">
            <h2 className="text-[13px] font-bold text-slate-500 tracking-wider uppercase mb-4">{t.emergency}</h2>
            <div className="space-y-3">
              <div className="flex items-center justify-between p-3.5 rounded-[10px] border border-[rgba(31,27,22,0.06)] bg-[#FAF7F2]">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-[#FDECEC] text-[#DC2626] flex items-center justify-center">
                    <PhoneCall className="w-4 h-4" strokeWidth={1.6} />
                  </div>
                  <div>
                    <p className="text-[13px] font-medium text-[#1F1B16]">{t.sosContacts}</p>
                    <p className="text-[11.5px] text-slate-500">{t.sosContactsDesc}</p>
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-slate-400" />
              </div>
              <div className="flex items-center justify-between p-3.5 rounded-[10px] border border-[rgba(31,27,22,0.06)] bg-[#FAF7F2]">
                <a
                  href="tel:112"
                  className="flex items-center gap-3 text-[13px] font-medium text-[#DC2626]"
                >
                  <PhoneCall className="w-4 h-4" strokeWidth={1.6} />
                  <span>{t.emergency112}</span>
                </a>
              </div>
            </div>
          </section>

          {/* Delete account */}
          <section className="rounded-[16px] border-2 border-[#DC2626]/20 bg-[#FDECEC] p-5 sm:p-6 shadow-sm">
            <h2 className="text-[13px] font-bold text-[#991B1B] tracking-wider uppercase mb-4">{t.deleteAccount}</h2>
            <p className="text-[13px] text-[#5E554A] mb-4">{t.deleteAccountDesc}</p>
            <button
              type="button"
              onClick={() => setDeleteDialog(true)}
              className="w-full h-11 rounded-[10px] bg-[#DC2626] text-white font-medium text-[13px] hover:bg-[#B91C1C] transition-[background-color] duration-150 shadow-[0_4px_12px_rgba(220,38,38,0.2)]"
            >
              {t.deleteButton}
            </button>
          </section>

          {/* Sign out */}
          <section className="rounded-[16px] bg-[#FFFFFF] border border-[rgba(31,27,22,0.08)] p-5 sm:p-6 shadow-sm">
            <div className="flex items-center justify-between p-3.5 rounded-[10px] border border-[rgba(31,27,22,0.06)] bg-[#FAF7F2]">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-slate-100 text-slate-600 flex items-center justify-center">
                  <LogOut className="w-4 h-4" strokeWidth={1.6} />
                </div>
                <div>
                  <p className="text-[13px] font-medium text-[#1F1B16]">{t.signOut}</p>
                  <p className="text-[11.5px] text-slate-500">{t.signOutDesc}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={handleSignOut}
                className="h-9 px-3.5 rounded-[8px] bg-[#DC2626] text-white text-[12px] font-medium hover:bg-[#B91C1C] transition-[background-color] duration-150"
              >
                Sign out
              </button>
            </div>
          </section>

        </div>
      </main>

      {/* Delete confirmation dialog */}
      {deleteDialog && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-black/40 backdrop-blur-sm"
            onClick={() => setDeleteDialog(false)}
            aria-hidden="true"
          />
          <div className="relative bg-[#FFFFFF] rounded-[18px] p-6 sm:p-8 max-w-md w-full shadow-[0_20px_40px_rgba(15,23,42,0.15)]">
            <div className="flex items-center gap-3 mb-4">
              <span className="w-8 h-8 rounded-full bg-[#FDECEC] text-[#DC2626] flex items-center justify-center">
                <AlertCircle className="w-4 h-4" strokeWidth={1.6} />
              </span>
              <div>
                <h2 className="text-[16px] font-bold text-[#1F1B16]">{t.deleteConfirm}</h2>
                <p className="text-[13px] text-[#5E554A]">{t.deleteConfirmSub}</p>
              </div>
            </div>
            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => setDeleteDialog(false)}
                className="flex-1 h-10 rounded-[10px] border border-slate-200 bg-[#FFFFFF] text-slate-700 font-medium text-[13px] hover:bg-slate-50 transition-[background-color] duration-150"
              >
                {t.keepButton}
              </button>
              <button
                type="button"
                onClick={handleDeleteAccount}
                className="flex-1 h-10 rounded-[10px] bg-[#DC2626] text-white font-medium text-[13px] hover:bg-[#B91C1C] transition-[background-color] duration-150 shadow-[0_4px_12px_rgba(220,38,38,0.2)]"
              >
                {t.deleteButton}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
