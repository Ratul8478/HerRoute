"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  PhoneCall,
  MapPin,
  ShieldAlert,
  Route,
  Users,
  Clock,
  Settings,
  LogOut,
  ChevronRight,
  CheckCircle2,
  AlertCircle,
  WifiOff,
  RotateCcw,
  Smartphone,
  Satellite,
  Signal,
} from "lucide-react";
import { getCurrentUserAction, signOutAction } from "@/features/auth/actions";
import { useAppLanguage } from "@/lib/i18n/LanguageContext";
import { getTrustedContacts } from "@/features/contacts/actions";
import { INDIA_EMERGENCY_HELPLINES } from "@/features/emergency/constants";
import { WEST_BENGAL_HELPLINES } from "@/features/destinations/west-bengal-data";
import { WEST_BENGAL_DISTRICTS } from "@/features/destinations/west-bengal-data";

const HOME_I18N = {
  bn: {
    title: "হোম",
    sos: "SOS জরুরি নিরাপত্তা",
    sosSub: "এক ট্যাপে জরুরি সতর্কতা পাঠান",
    journey: "নিরাপদ যাত্রা শুরু করুন",
    journeySub: "গন্তব্য নির্বাচন করুন এবং যাত্রা ট্র্যাক করুন",
    map: "সেফটি ম্যাপ",
    mapSub: "নিকটস্থ নিরাপদ স্থান খুঁজুন",
    help: "নিকটস্থ সাহায্য খুঁজুন",
    helpSub: "পুলিস, হসপিটাল ও ফার্মেসি",
    location: "বর্তমান অবস্থান",
    trusted: "বিশ্বস্ত পরিচিতি",
    trustedSub: "জরুরি bağlantির জন্য যোগ করুন",
    activeJourney: "সক্রিয় যাত্রা",
    noActiveJourney: "কোন সক্রিয় যাত্রা নেই",
    emergency112: "জরুরি 112",
    emergency112Sub: "জাতীয় জরুরি সেবা",
    support: "সহায়তা ডিরেক্টরি",
    supportSub: "যাচাইকৃত সংস্থা ও জরুরি সেবা",
    profile: "প্রোফাইল ও সেটিংস",
    signOut: "সাইন আউট",
    locationStatus: "অবস্থান সক্রিয়",
    locationUnknown: "অবস্থান অজানা",
    syncStatus: "সিঙ্ক স্ট্যাটাস",
    synced: "সিঙ্ক করা হয়েছে",
    offline: "অফলাইন মোড",
    reconnect: "পুনঃসংযোগ করুন",
    practice: "অভ্যাস মোড",
    districts: "পশ্চিমবঙ্গের জেলা",
    districtsSub: "সকল ২৩টি জেলার বিস্তারিত সুরক্ষা তথ্য",
    cellTower: "মোবাইল টাওয়ার",
    satellite: "স্যাটেলাইট সংযোগ",
    signalStrength: "সিগন্যাল শক্তি",
    excellent: "চমৎকার",
    good: "ভালো",
    fair: "মাঝারি",
    poor: "কম",
    viewDistrict: "জেলার বিস্তারিত দেখুন",
    westBengalFocus: "শুধু পশ্চিমবঙ্গের জন্য",
    emergencyHelplines: "পশ্চিমবঙ্গ জরুরি হেল্পলাইন",
  },
  hi: {
    title: "होम",
    sos: "SOS आपातकालीन सुरक्षा",
    sosSub: "एक टैप में आपातकालीन अलर्ट भेजें",
    journey: "सुरक्षित यात्रा शुरू करें",
    journeySub: "गंतव्य चुनें और यात्रा ट्रैक करें",
    map: "सुरक्षा मानचित्र",
    mapSub: "निकटतम सुरक्षित स्थान खोजें",
    help: "निकटतम सहायता खोजें",
    helpSub: "पुलिस, अस्पताल और फार्मेसी",
    location: "वर्तमान स्थान",
    trusted: "विश्वसनीय संपर्क",
    trustedSub: "आपातकालीन संपर्क जोड़ें",
    activeJourney: "सक्रिय यात्रा",
    noActiveJourney: "कोई सक्रिय यात्रा नहीं",
    emergency112: "आपातकालीन 112",
    emergency112Sub: "राष्ट्रीय आपातकालीन सेवा",
    support: "सहायता निर्देशिका",
    supportSub: "सत्यापित संगठन और आपातकालीन सेवाएं",
    profile: "प्रोफाइल और सेटिंग्स",
    signOut: "साइन आउट",
    locationStatus: "स्थान सक्रिय",
    locationUnknown: "स्थान अज्ञात",
    syncStatus: "सिंक स्थिति",
    synced: "सिंक किया गया",
    offline: "ऑफलाइन मोड",
    reconnect: "पुनः कनेक्ट करें",
    practice: "अभ्यास मोड",
    districts: "पश्चिम बंगाल के जिले",
    districtsSub: "सभी 23 जिलों की विस्तृत सुरक्षा जानकारी",
    cellTower: "मोबाइल टावर",
    satellite: "सेटेलाइट कनेक्शन",
    signalStrength: "सिग्नल शक्ति",
    excellent: "उत्कृष्ट",
    good: "अच्छा",
    fair: "मध्यम",
    poor: "कम",
    viewDistrict: "जिले का विवरण देखें",
    westBengalFocus: "केवल पश्चिम बंगाल के लिए",
    emergencyHelplines: "पश्चिम बंगाल आपातकालीन हेल्पलाइन",
  },
  en: {
    title: "Home",
    sos: "SOS Emergency",
    sosSub: "Send emergency alert in one tap",
    journey: "Start Safe Journey",
    journeySub: "Choose destination and track journey",
    map: "Safety Map",
    mapSub: "Find nearby safe places",
    help: "Find Nearby Help",
    helpSub: "Police, hospitals, pharmacies",
    location: "Current Location",
    trusted: "Trusted Contacts",
    trustedSub: "Add emergency guardians",
    activeJourney: "Active Journey",
    noActiveJourney: "No active journey",
    emergency112: "Emergency 112",
    emergency112Sub: "National emergency service",
    support: "Support Directory",
    supportSub: "Verified organizations and emergency services",
    profile: "Profile & Settings",
    signOut: "Sign Out",
    locationStatus: "Location active",
    locationUnknown: "Location unknown",
    syncStatus: "Sync status",
    synced: "Synced",
    offline: "Offline mode",
    reconnect: "Reconnect",
    practice: "Practice Mode",
    districts: "West Bengal Districts",
    districtsSub: "Detailed safety info for all 23 districts",
    cellTower: "Mobile Tower",
    satellite: "Satellite Connection",
    signalStrength: "Signal Strength",
    excellent: "Excellent",
    good: "Good",
    fair: "Fair",
    poor: "Poor",
    viewDistrict: "View District Details",
    westBengalFocus: "West Bengal Only",
    emergencyHelplines: "West Bengal Emergency Helplines",
  },
} as const;

type HomeLang = "bn" | "hi" | "en";

interface HomeAction {
  id: string;
  label: string;
  subtitle: string;
  icon: React.ElementType;
  accent: string;
  bg: string;
  href?: string;
  onClick?: () => void;
  urgent?: boolean;
}

const SIGNAL_COLORS: Record<string, string> = {
  Excellent: "#15803D",
  Good: "#0F6D72",
  Fair: "#D97706",
  Poor: "#DC2626",
};

export default function HomePage() {
  const router = useRouter();
  const { lang } = useAppLanguage();
  const t = HOME_I18N[lang as HomeLang] || HOME_I18N.en;

  const [user, setUser] = useState<{ id: string; displayName: string; email?: string } | null>(null);
  const [trustedContacts, setTrustedContacts] = useState<Array<{ id: string; name: string; phone: string }>>([]);
  const [locationStatus, setLocationStatus] = useState<{ active: boolean; text: string }>({ active: false, text: t.locationUnknown });
  const [offline, setOffline] = useState(false);
  const [synced, setSynced] = useState(true);
  const [activeJourney, setActiveJourney] = useState<{ id: string; title: string; destination?: string } | null>(null);

  useEffect(() => {
    let mounted = true;
    (async () => {
      const u = await getCurrentUserAction();
      if (!mounted) return;
      if (!u.success) {
        router.push("/login?next=/home");
        return;
      }
      setUser({ id: u.data.id, displayName: u.data.displayName || "Traveler", email: u.data.email });

      try {
        const contactsResult = await getTrustedContacts();
        if (mounted && contactsResult.success) {
          setTrustedContacts(
            (contactsResult.data || []).map((c) => ({
              id: c.id,
              name: c.name,
              phone: c.phone,
            }))
          );
        }
      } catch {
        // Non-blocking
      }

      if (typeof navigator !== "undefined" && navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
          () => {
            if (mounted) setLocationStatus({ active: true, text: t.locationStatus });
          },
          () => {
            if (mounted) setLocationStatus({ active: false, text: t.locationUnknown });
          },
          { maximumAge: 60000, timeout: 10000 }
        );
      }
    })();
    return () => {
      mounted = false;
    };
  }, [router, t.locationStatus, t.locationUnknown]);

  useEffect(() => {
    const handleOnline = () => setOffline(false);
    const handleOffline = () => setOffline(true);
    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);
    setOffline(!navigator.onLine);
    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, []);

  const handleSignOut = async () => {
    await signOutAction();
    router.push("/login");
  };

  const actions: HomeAction[] = [
    {
      id: "sos",
      label: t.sos,
      subtitle: t.sosSub,
      icon: ShieldAlert,
      accent: "#DC2626",
      bg: "#FDECEC",
      urgent: true,
      onClick: () => router.push("/emergency"),
    },
    {
      id: "journey",
      label: t.journey,
      subtitle: t.journeySub,
      icon: Route,
      accent: "#0F6D72",
      bg: "#E6F4F4",
      href: "/trips/new",
    },
    {
      id: "map",
      label: t.map,
      subtitle: t.mapSub,
      icon: MapPin,
      accent: "#15803D",
      bg: "#E7F7EE",
      href: "/explore",
    },
    {
      id: "help",
      label: t.help,
      subtitle: t.helpSub,
      icon: PhoneCall,
      accent: "#2B4C8C",
      bg: "#EAEFFA",
      href: "/emergency",
    },
  ];

  return (
    <div className="min-h-screen bg-[#EDF6FA] text-[#0F172A] flex flex-col">
      {/* Top header bar */}
      <header className="sticky top-0 z-20 border-b border-white/60 bg-white/80 backdrop-blur-sm px-4 sm:px-6 py-3.5">
        <div className="max-w-[1200px] mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <span className="w-7 h-7 rounded-lg bg-[#0E4D52] flex items-center justify-center text-white shrink-0">
              <ShieldAlert className="w-3.5 h-3.5" strokeWidth={1.6} />
            </span>
            <span className="font-semibold text-[16px] tracking-tight">HerRoute</span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleSignOut}
              className="h-9 w-9 rounded-xl border border-[#0E4D52]/20 text-[#0E4D52] flex items-center justify-center hover:bg-[#0E4D52]/10 transition-[background-color] duration-150"
              aria-label="Sign out"
            >
              <LogOut className="w-4 h-4" strokeWidth={1.6} />
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 overflow-y-auto px-4 sm:px-6 py-6">
        <div className="max-w-[1200px] mx-auto space-y-6">

          {/* Welcome strip */}
          <div className="rounded-[18px] bg-[#0E4D52] p-5 sm:p-6 text-white shadow-[0_4px_16px_rgba(14,77,82,0.18)]">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <p className="text-[#BFDCE1] text-[12.5px] font-medium tracking-wider uppercase mb-1">
                  Welcome back, {user?.displayName || "Traveler"}
                </p>
                <h1 className="text-[22px] font-semibold leading-tight">{t.title}</h1>
              </div>
              <div className="flex items-center gap-3">
                <div className={`flex items-center gap-2 px-3 py-1.5 rounded-full border border-white/20 bg-white/10 text-[12px]`}>
                  <span className={`w-2 h-2 rounded-full ${locationStatus.active ? "bg-[#22c55e]" : "bg-[#94a3b8]"}`} aria-hidden="true" />
                  <span>{locationStatus.text}</span>
                </div>
                {offline && (
                  <span className="px-3 py-1.5 rounded-full border border-[#B45309]/30 bg-[#FEF3DC]/80 text-[#92400E] text-[12px] font-medium flex items-center gap-1.5">
                    <WifiOff className="w-3.5 h-3.5" strokeWidth={1.5} />
                    {t.offline}
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Sync status banner */}
          {!synced && offline && (
            <div className="rounded-[12px] border border-[#FCD34D]/40 bg-[#FEF3DC]/60 p-3.5 text-[12.5px] text-[#92400E] flex items-center gap-2.5">
              <RotateCcw className="w-4 h-4 animate-spin" strokeWidth={1.5} />
              <span>Pending items will sync when connection returns.</span>
            </div>
          )}

          {/* Primary actions grid - 4 main actions */}
          <section className="space-y-3">
            <p className="text-[12px] font-semibold text-slate-500 tracking-wider uppercase">
              Primary actions
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {actions.map((action) => {
                const Icon = action.icon;
                return (
                  <a
                    key={action.id}
                    href={action.href || "#"}
                    onClick={action.onClick ? (e) => { e.preventDefault(); action.onClick!(); } : undefined}
                    className={`group flex flex-col items-start justify-between gap-2 p-5 sm:p-6 rounded-[16px] border transition-[background-color,transform,box-shadow] duration-150 ${
                      action.urgent
                        ? "border-2 border-[#DC2626] bg-[#FFFFFF] shadow-[0_6px_20px_rgba(220,38,38,0.22)] hover:bg-[#FFF1F2] hover:shadow-[0_8px_24px_rgba(220,38,38,0.28)]"
                        : "border-[rgba(31,27,22,0.08)] bg-[#FFFFFF] hover:bg-[#FAF7F2] hover:shadow-[0_4px_12px_rgba(31,27,22,0.06)]"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <span className={`w-11 h-11 rounded-[12px] flex items-center justify-center shrink-0 shadow-sm ${
                        action.urgent ? "bg-[#DC2626] text-white" : `bg-${action.bg.replace("#", "")} text-[#1F1B16]`
                      }`}>
                        <Icon className="w-5 h-5" strokeWidth={1.7} />
                      </span>
                      {action.urgent && (
                        <span className="w-2 h-2 rounded-full bg-[#DC2626] shadow-[0_0_0_4px_rgba(220,38,38,0.2)]" aria-hidden="true" />
                      )}
                    </div>
                    <div>
                      <h3 className={`text-[15px] font-bold leading-tight ${action.urgent ? "text-[#991B1B]" : "text-[#1F1B16]"}`}>
                        {action.label}
                      </h3>
                      <p className="text-[12.5px] text-[#5E554A] mt-0.5 leading-[1.4]">{action.subtitle}</p>
                    </div>
                    <ChevronRight className={`w-4 h-4 transition-transform duration-150 group-hover:translate-x-0.5 ${
                      action.urgent ? "text-[#DC2626]" : "text-[#94a3b8]"
                    }`} />
                  </a>
                );
              })}
            </div>
          </section>

          {/* West Bengal Focus Banner */}
          <section className="rounded-[16px] border border-[#DC2626]/20 bg-[#FDECEC] p-5 sm:p-6">
            <div className="flex items-center gap-3 mb-3">
              <span className="w-8 h-8 rounded-full bg-[#DC2626] text-white flex items-center justify-center">
                <MapPin className="w-4 h-4" strokeWidth={1.6} />
              </span>
              <div>
                <h3 className="text-[15px] font-bold text-[#991B1B]">{t.westBengalFocus}</h3>
                <p className="text-[12.5px] text-[#DC2626]">
                  App focused on West Bengal — all 23 districts with cell tower & satellite connectivity data
                </p>
              </div>
            </div>
          </section>

          {/* West Bengal Districts */}
          <section className="space-y-3">
            <div className="flex items-center justify-between">
              <p className="text-[12px] font-semibold text-slate-500 tracking-wider uppercase">{t.districts}</p>
              <span className="text-[11px] font-mono text-[#0E4D52] bg-[#E6F4F4] px-2 py-0.5 rounded">
                23 Districts
              </span>
            </div>
            <p className="text-[12.5px] text-[#5E554A]">{t.districtsSub}</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {WEST_BENGAL_DISTRICTS.map((district) => {
                const wbInfo = district.westBengalInfo;
                const bestTower = wbInfo?.cellTowers?.[0];
                const signalColor = bestTower ? SIGNAL_COLORS[bestTower.signalStrength] : "#6B7280";
                return (
                  <a
                    key={district.id}
                    href={`/destinations/${district.slug}`}
                    className="flex flex-col gap-2 p-4 rounded-[14px] border border-[rgba(31,27,22,0.08)] bg-[#FFFFFF] hover:bg-[#FAF7F2] hover:shadow-[0_4px_12px_rgba(31,27,22,0.06)] transition-[background-color,border-color,box-shadow] duration-150 group"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-2">
                        <span className={`w-2 h-2 rounded-full ${signalColor}`} aria-hidden="true" />
                        <span className="text-[13px] font-bold text-[#1F1B16]">{district.name}</span>
                      </div>
                      <ChevronRight className="w-4 h-4 text-slate-300 group-hover:text-[#0E4D52] transition-[color] duration-150" />
                    </div>
                    <p className="text-[11.5px] text-slate-500 line-clamp-2">
                      {district.overviewText.split(". ")[0]}.
                    </p>
                    <div className="mt-2 pt-2 border-t border-slate-50/10 space-y-1.5">
                      {wbInfo && (
                        <>
                          <div className="flex items-center gap-2 text-[11px]">
                            <Smartphone className="w-3 h-3 text-[#0E4D52]" strokeWidth={1.5} />
                            <span className="font-medium text-slate-700">{t.cellTower}</span>
                            <span className={`ml-auto text-[10px] px-1.5 py-0.5 rounded bg-[${signalColor}]/10 text-[${signalColor}] font-bold`}>
                              {bestTower?.signalStrength || "—"}
                            </span>
                          </div>
                          <div className="flex items-center gap-2 text-[11px]">
                            <Satellite className="w-3 h-3 text-[#2B4C8C]" strokeWidth={1.5} />
                            <span className="font-medium text-slate-700">{t.satellite}</span>
                            <span className={`ml-auto text-[10px] px-1.5 py-0.5 rounded ${wbInfo.satelliteConnection.coverage === "Full" ? "bg-[#15803D]/10 text-[#15803D]" : wbInfo.satelliteConnection.coverage === "Partial" ? "bg-[#D97706]/10 text-[#D97706]" : "bg-[#DC2626]/10 text-[#DC2626]"}`}>
                              {wbInfo.satelliteConnection.coverage}
                            </span>
                          </div>
                        </>
                      )}
                    </div>
                    <div className="mt-3 flex items-center gap-1.5 text-[11px] text-slate-500">
                      <span className="flex items-center gap-0.5">
                        <Signal className="w-3 h-3" strokeWidth={1.5} />
                        <span>{wbInfo?.pincode || ""}</span>
                      </span>
                    </div>
                  </a>
                );
              })}
            </div>
          </section>

          {/* Shortcuts row */}
          <section className="space-y-3">
            <p className="text-[12px] font-semibold text-slate-500 tracking-wider uppercase">
              Quick shortcuts
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
              {/* Trusted contacts shortcut */}
              <a
                href="/trusted-contacts"
                className="flex items-center gap-3 p-4 sm:p-5 rounded-[14px] border border-[rgba(31,27,22,0.08)] bg-[#FFFFFF] hover:bg-[#FAF7F2] transition-[background-color,border-color] duration-150"
              >
                <div className="w-10 h-10 rounded-[10px] bg-[#FDE68A]/20 text-[#D97706] flex items-center justify-center shrink-0">
                  <Users className="w-5 h-5" strokeWidth={1.6} />
                </div>
                <div>
                  <h3 className="text-[14px] font-bold text-[#1F1B16]">{t.trusted}</h3>
                  <p className="text-[12px] text-[#5E554A]">
                    {trustedContacts.length} {trustedContacts.length === 1 ? "contact" : "contacts"}
                  </p>
                </div>
                <ChevronRight className="w-4 h-4 text-[#94a3b8]" />
              </a>

              {/* Active journey status */}
              <div
                className={`flex items-center gap-3 p-4 sm:p-5 rounded-[14px] border border-[rgba(31,27,22,0.08)] bg-[#FFFFFF] transition-[background-color] duration-150 ${
                  activeJourney ? "border-[#15803D]/40 bg-[#E7F7EE]/60" : ""
                }`}
              >
                <div className={`w-10 h-10 rounded-[10px] flex items-center justify-center shrink-0 ${
                  activeJourney ? "bg-[#15803D]/20 text-[#15803D]" : "bg-[#F2F2F2] text-[#94a3b8]"
                }`}>
                  {activeJourney ? (
                    <CheckCircle2 className="w-5 h-5" strokeWidth={1.6} />
                  ) : (
                    <Route className="w-5 h-5" strokeWidth={1.6} />
                  )}
                </div>
                <div>
                  <h3 className="text-[14px] font-bold text-[#1F1B16]">{t.activeJourney}</h3>
                  <p className="text-[12px] text-[#5E554A]">
                    {activeJourney ? activeJourney.title : t.noActiveJourney}
                  </p>
                </div>
                {activeJourney && (
                  <ChevronRight className="w-4 h-4 text-[#15803D]" />
                )}
              </div>

              {/* Emergency 112 shortcut */}
              <a
                href="tel:112"
                className="flex items-center gap-3 p-4 sm:p-4 rounded-[14px] border-2 border-[#DC2626] bg-[#FFFFFF] hover:bg-[#FFF1F2] transition-[background-color,border-color] duration-150"
              >
                <div className="w-10 h-10 rounded-[10px] bg-[#DC2626] text-white flex items-center justify-center shrink-0 shadow-[0_4px_12px_rgba(220,38,38,0.2)]">
                  <PhoneCall className="w-5 h-5 text-white" strokeWidth={1.6} />
                </div>
                <div>
                  <h3 className="text-[14px] font-bold text-[#991B1B]">{t.emergency112}</h3>
                  <p className="text-[12px] text-[#DC2626]">{t.emergency112Sub}</p>
                </div>
              </a>

              {/* Support directory shortcut */}
              <a
                href="/support"
                className="flex items-center gap-3 p-4 sm:p-4 rounded-[14px] border border-[#0E4D52]/20 bg-[#FFFFFF] hover:bg-[#E7F7EE] transition-[background-color,border-color] duration-150"
              >
                <div className="w-10 h-10 rounded-[10px] bg-[#E7F7EE] text-[#0E4D52] flex items-center justify-center shrink-0">
                  <MapPin className="w-5 h-5" strokeWidth={1.6} />
                </div>
                <div>
                  <h3 className="text-[14px] font-bold text-[#1F1B16]">{t.support}</h3>
                  <p className="text-[12px] text-[#0E4D52]">{t.supportSub}</p>
                </div>
                <ChevronRight className="w-4 h-4 text-[#0E4D52]" />
              </a>
            </div>
          </section>

          {/* West Bengal Emergency Helplines */}
          <section className="space-y-3">
            <div className="flex items-center justify-between">
              <p className="text-[12px] font-semibold text-slate-500 tracking-wider uppercase">{t.emergencyHelplines}</p>
              <a
                href="/emergency"
                className="text-[12px] text-[#0F6D72] font-medium hover:text-[#09363A] transition-[color] duration-150"
              >
                View all
              </a>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {WEST_BENGAL_HELPLINES.slice(0, 4).map((h) => (
                <a
                  key={h.id}
                  href={`tel:${h.number}`}
                  className="flex items-center justify-between p-2.5 rounded-[10px] border border-[rgba(31,27,22,0.08)] bg-[#FFFFFF] text-[12px] transition-[background-color] duration-150"
                >
                  <div className="flex items-center gap-2">
                    <PhoneCall className="w-3.5 h-3.5 text-[#0E4D52]" strokeWidth={1.5} />
                    <span className="font-medium text-[#1F1B16] truncate">{h.name}</span>
                  </div>
                  <span className="font-mono text-[11.5px] font-bold text-[#DC2626]">{h.number}</span>
                </a>
              ))}
            </div>
          </section>

          {/* Profile & Settings */}
          <section className="space-y-3">
            <a
              href="/profile"
              className="flex items-center justify-between p-4 sm:p-5 rounded-[14px] border border-[rgba(31,27,22,0.08)] bg-[#FFFFFF] hover:bg-[#FAF7F2] transition-[background-color,border-color] duration-150"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-[10px] bg-[#2B4C8C]/20 text-[#2B4C8C] flex items-center justify-center shrink-0">
                  <Settings className="w-5 h-5" strokeWidth={1.6} />
                </div>
                <div>
                  <h3 className="text-[14px] font-bold text-[#1F1B16]">{t.profile}</h3>
                  <p className="text-[12px] text-[#5E554A]">Account, privacy, language</p>
                </div>
                <ChevronRight className="w-4 h-4 text-[#94a3b8]" />
              </div>
            </a>
          </section>

        </div>
      </main>

      {/* Bottom navigation */}
      <nav
        aria-label="Bottom navigation"
        className="fixed bottom-0 left-0 right-0 z-40 px-3 pb-[max(0.8rem,env(safe-area-inset-bottom))] pointer-events-none"
      >
        <div className="pointer-events-auto alpine-glass rounded-[26px] px-2 py-1.5 grid grid-cols-5 items-center gap-1 max-w-[520px] mx-auto shadow-[0_10px_30px_rgba(15,23,42,0.12)]">
          {[
            { label: t.title, href: "/home", icon: Route, active: true },
            { label: "Map", href: "/explore", icon: MapPin, active: false },
            { label: "SOS", href: "/emergency", icon: PhoneCall, active: false, urgent: true },
            { label: "Contacts", href: "/trusted-contacts", icon: Users, active: false },
            { label: "Account", href: "/profile", icon: Settings, active: false },
          ].map((tab) => {
            const Icon = tab.icon;
            if (tab.urgent) {
              return (
                <a
                  key={tab.href}
                  href={tab.href}
                  aria-label="SOS Emergency 112"
                  className="w-16 h-16 -mt-6 mx-auto flex flex-col items-center justify-center rounded-full transition-[background-color,transform,box-shadow] duration-200 active:scale-[0.95] bg-gradient-to-b from-[#DC2626] to-[#B91C1C] text-white ring-4 ring-white/95 shadow-[0_8px_24px_rgba(220,38,38,0.42)]"
                >
                  <Icon className="w-5.5 h-5.5 mb-0.5 text-white" strokeWidth={2.3} />
                  <span className="text-[11px] font-extrabold tracking-[0.04em] leading-none">{tab.label}</span>
                </a>
              );
            }
            return (
              <a
                key={tab.href}
                href={tab.href}
                className={`min-h-[44px] flex flex-col items-center justify-center py-1 px-2 rounded-2xl transition-[color,background-color,box-shadow] duration-150 ${
                  tab.active
                    ? "bg-white/95 text-[#0284C7] font-semibold shadow-[inset_0_1px_0_#ffffff,0_2px_8px_rgba(14,116,144,0.12)]"
                    : "text-slate-600 hover:text-slate-900 hover:bg-white/50"
                }`}
              >
                <Icon className={`w-4 h-4 mb-0.5 ${tab.active ? "text-[#0284C7]" : "text-slate-500"}`} strokeWidth={1.75} />
                <span className="text-[11px] leading-tight">{tab.label}</span>
              </a>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
