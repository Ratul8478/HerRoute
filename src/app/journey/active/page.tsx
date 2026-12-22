"use client";

import { useEffect, useState, useCallback, useRef } from "react";
import { redirect, useRouter } from "next/navigation";
import {
  PhoneCall,
  MapPin,
  Clock,
  AlertTriangle,
  CheckCircle2,
  ShieldAlert,
  Users,
  RefreshCw,
  Route,
  Navigation,
  X,
  Check,
  ChevronRight,
} from "lucide-react";
import { getCurrentUserAction, signOutAction } from "@/features/auth/actions";
import {
  getActiveJourneyAction,
  startJourneyAction,
  confirmSafeArrivalAction,
} from "@/features/trips/actions";
import { getTrustedContacts } from "@/features/contacts/actions";
import { calculateHaversineDistance } from "@/lib/geo/haversine";
import { useAppLanguage } from "@/lib/i18n/LanguageContext";
import { CURATED_DESTINATIONS } from "@/features/destinations/seedData";
import type { Trip } from "@/features/trips/types";

const JOURNEY_I18N = {
  bn: {
    title: "সক্রিয় যাত্রা — স্মার্ট ট্র্যাকিং",
    subtitle: "যাত্রার সময় নিরাপদ থাকুন এবং বিশ্বস্ত পরিচিতিদের সঙ্গে লোকেশন শেয়ার করুন",
    noActiveJourney: "কোন সক্রিয় যাত্রা নেই",
    noActiveJourneySub: "একটি নিরাপদ যাত্রা শুরু করতে নিচ থেকে যাত্রা নির্বাচন করুন।",
    startJourney: "যাত্রা শুরু করুন",
    destination: "গন্তব্য",
    eta: "আনুমানিক পৌঁছਾਉনোর সময়",
    distanceRemaining: "বাকি দূরত্ব",
    speed: "গতি",
    elapsed: "যাত্রার সময়",
    liveTracking: "লাইভ ট্র্যাকিং চালু",
    trackingActive: "ট্র্যাকিং সক্রিয়",
    trackingInactive: "ট্র্যাকিং বন্ধ",
    checkIn: "চেক-ইন",
    checkInReminder: "চেক-ইন রিমাইন্ডার",
    checkInDue: "চেক-ইনর সময় হয়েছে",
    checkInOverdue: "চেক-ইন বিলম্বিত",
    checkInConfirmed: "চেক-ইন নিশ্চিত করা হয়েছে",
    checkInNote: "নোট (ঐচ্ছিক)",
    confirmCheckIn: "নিরাপদ আছি — চেক-ইন করি",
    routeDeviation: "রুট ডেভিয়েশন শনাক্ত করা হয়েছে",
    routeDeviationSub: "আপনি আপনার পরিকল্পিত রুট থেকে দূরে চলে গেছেন। এটি স্বয়ংক্রিয় জরুরি अलर्ट পাঠাবে না।",
    devianceCaution: "সতর্কতা: রুট থেকে বিচ্যুতি",
    safeArrival: "নিরাপদে পৌঁছেছি",
    safeArrivalSub: "গন্তব্যে নিরাপদে পৌঁছালে ট্র্যাকিং বন্ধ করুন",
    journeyCompleted: "যাত্রা সম্পূর্ণ",
    journeyCompletedSub: "আপনি নিরাপদে গন্তব্যে পৌঁছেছেন। ট্র্যাকিং বন্ধ করা হয়েছে।",
    trustedContacts: "বিশ্বস্ত পরিচিতি",
    contactsNotified: "পরিচিতিদের নোটিফিকেশন পাঠানো হয়েছে",
    noContacts: "কোন বিশ্বস্ত পরিচিতি যোগ করা যায়নি। যাত্রা শুরু করার আগে যোগ করুন।",
    addContacts: "পরিচিতি যোগ করুন",
    gpsUnavailable: "GPS ಲಭ্য নেই। ম্যানুয়ালি লোকেশন দিন অথবা 112 ডায়াল করুন।",
    acquiringGps: "GPS লক করা হচ্ছে...",
    gpsLocked: "GPS লক করা হয়েছে",
    signalWeak: "সিগন্যাল দুর্বল। শেষ জানা লোকেশন দেখানো হচ্ছে।",
    emergency112: "জরুরি 112 ডায়াল করুন",
    cancelDeviation: "ডেভিয়েশন বাতিল করুন",
    practiceMode: "অভ্যাস মোড",
    practiceSub: "বাস্তব জরুরি 알र्ट পাঠাবে না",
    continueTracking: "ট্র্যাকিং চালু রাখুন",
  },
  hi: {
    title: "सक्रिय यात्रा — स्मार्ट ट्रैकिंग",
    subtitle: "यात्रा के दौरान सुरक्षित रहें और विश्वसनीय संपर्कों के साथ लोकेशन साझा करें",
    noActiveJourney: "कोई सक्रिय यात्रा नहीं",
    noActiveJourneySub: "एक सुरक्षित यात्रा शुरू करने के लिए नीचे से यात्रा चुनें।",
    startJourney: "यात्रा शुरू करें",
    destination: "गंतव्य",
    eta: "अनुमानित आगमन समय",
    distanceRemaining: "बाकी दूरी",
    speed: "गति",
    elapsed: "यात्रा का समय",
    liveTracking: "लाइव ट्रैकिंग चालू करें",
    trackingActive: "ट्रैकिंग सक्रिय",
    trackingInactive: "ट्रैकिंग बंद",
    checkIn: "चेक-इन",
    checkInReminder: "चेक-इन रिमाइंडर",
    checkInDue: "चेक-इन का समय हो गया है",
    checkInOverdue: "चेक-इन विलंबित",
    checkInConfirmed: "चेक-इन पुष्टि की गई",
    checkInNote: "नोट (वैकल्पिक)",
    confirmCheckIn: "मैं सुरक्षित हूं — चेक-इन करें",
    routeDeviation: "रूट विचलन का पता चला",
    routeDeviationSub: "आप अपनी नियोजित मार्ग से दूर चले गए हैं। यह स्वचालित आपातकालीन अलर्ट नहीं भेजेगा।",
    devianceCaution: "सावधानी: मार्ग से विचलन",
    safeArrival: "सुरक्षित पहुंचे",
    safeArrivalSub: "गंतव्य पर सुरक्षित पहुंचने पर ट्रैकिंग बंद करें",
    journeyCompleted: "यात्रा पूरी",
    journeyCompletedSub: "आप सुरक्षित गंतव्य पर पहुंच गए हैं। ट्रैकिंग बंद कर दी गई है।",
    trustedContacts: "विश्वसनीय संपर्क",
    contactsNotified: "संपर्कों को सूचना भेजी गई",
    noContacts: "कोई विश्वसनीय संपर्क नहीं जोड़ा गया। यात्रा शुरू करने से पहले जोड़ें।",
    addContacts: "संपर्क जोड़ें",
    gpsUnavailable: "GPS उपलब्ध नहीं है। मैन्युअल रूप से स्थान दें या 112 डायल करें।",
    acquiringGps: "GPS लॉक किया जा रहा है...",
    gpsLocked: "GPS लॉक किया गया",
    signalWeak: "सिग्नल कमजोर है। अंतिम ज्ञात स्थान दिखाया जा रहा है।",
    emergency112: "आपातकालीन 112 डायल करें",
    cancelDeviation: "विचलन रद्द करें",
    practiceMode: "अभ्यास मोड",
    practiceSub: "वास्तविक आपातकालीन अलर्ट नहीं भेजेगा",
    continueTracking: "ट्रैकिंग जारी रखें",
  },
  en: {
    title: "Active Journey — Smart Tracking",
    subtitle: "Stay safe during your journey and share location with trusted contacts",
    noActiveJourney: "No active journey",
    noActiveJourneySub: "Select a journey below to start safe tracking.",
    startJourney: "Start Safe Journey",
    destination: "Destination",
    eta: "Estimated Arrival Time",
    distanceRemaining: "Distance Remaining",
    speed: "Speed",
    elapsed: "Journey Time",
    liveTracking: "Live Tracking",
    trackingActive: "Tracking Active",
    trackingInactive: "Tracking Inactive",
    checkIn: "Check-In",
    checkInReminder: "Check-In Reminder",
    checkInDue: "Check-in time has arrived",
    checkInOverdue: "Check-in overdue",
    checkInConfirmed: "Check-in confirmed",
    checkInNote: "Note (optional)",
    confirmCheckIn: "I'm safe — Check in",
    routeDeviation: "Route deviation detected",
    routeDeviationSub: "You have moved away from your planned route. This will NOT send an automatic emergency alert.",
    devianceCaution: "Caution: Route deviation",
    safeArrival: "Safe Arrival",
    safeArrivalSub: "Stop tracking when you have reached your destination safely",
    journeyCompleted: "Journey completed",
    journeyCompletedSub: "You have reached your destination safely. Tracking has been stopped.",
    trustedContacts: "Trusted Contacts",
    contactsNotified: "Trusted contacts notified",
    noContacts: "No trusted contacts added. Add them before starting a journey.",
    addContacts: "Add Contacts",
    gpsUnavailable: "GPS unavailable. Enter location manually or dial 112.",
    acquiringGps: "Acquiring GPS lock...",
    gpsLocked: "GPS locked",
    signalWeak: "Signal weak. Showing last known location.",
    emergency112: "Dial Emergency 112",
    cancelDeviation: "Cancel Deviation",
    practiceMode: "Practice Mode",
    practiceSub: "Will not send real emergency alerts",
    continueTracking: "Continue tracking",
  },
} as const;

type JourneyLang = "bn" | "hi" | "en";

interface JourneyState {
  status: "idle" | "tracking" | "deviation" | "completed";
  trip: Trip | null;
  currentCoords: { latitude: number; longitude: number } | null;
  distanceRemainingMeters: number | null;
  speedKmh: number | null;
  etaMinutes: number | null;
  elapsedSeconds: number;
  checkInDue: boolean;
  checkInOverdue: boolean;
  nextCheckInAt: string | null;
  contacts: Array<{ id: string; name: string; phone: string }>;
}

export default function ActiveJourneyPage() {
  const router = useRouter();
  const { lang } = useAppLanguage();
  const t = JOURNEY_I18N[lang as JourneyLang] || JOURNEY_I18N.en;

  const [user, setUser] = useState<{ id: string; displayName: string } | null>(null);
  const [journey, setJourney] = useState<JourneyState>({
    status: "idle",
    trip: null,
    currentCoords: null,
    distanceRemainingMeters: null,
    speedKmh: null,
    etaMinutes: null,
    elapsedSeconds: 0,
    checkInDue: false,
    checkInOverdue: false,
    nextCheckInAt: null,
    contacts: [],
  });
  const [loading, setLoading] = useState(true);
  const [deviationDialog, setDeviationDialog] = useState(false);
  const [safeArrivalDialog, setSafeArrivalDialog] = useState(false);
  const [checkInDialog, setCheckInDialog] = useState(false);
  const [checkInNote, setCheckInNote] = useState("");

  const watchIdRef = useRef<number | null>(null);
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const checkInTimerRef = useRef<NodeJS.Timeout | null>(null);
  const previousDistanceRef = useRef<number | null>(null);
  const destinationCoordsRef = useRef<{ lat: number; lng: number } | null>(null);
  const loadActiveJourneyRef = useRef<() => Promise<void>>(async () => {});

  useEffect(() => {
    let mounted = true;
    (async () => {
      const u = await getCurrentUserAction();
      if (!mounted) return;
      if (!u.success) {
        router.push("/login?next=/journey/active");
        return;
      }
      setUser({ id: u.data.id, displayName: u.data.displayName || "Traveler" });

      try {
        const contactsResult = await getTrustedContacts();
        if (mounted && contactsResult.success) {
          setJourney((prev) => ({
            ...prev,
            contacts: (contactsResult.data || []).map((c) => ({
              id: c.id,
              name: c.name,
              phone: c.phone,
            })),
          }));
        }
      } catch {
        // Non-blocking
      }

      if (mounted) {
        await loadActiveJourneyRef.current();
      }
    })();
    return () => {
      mounted = false;
    };
  }, [router]);

  const loadActiveJourney = async () => {
    try {
      const result = await getActiveJourneyAction();
      if (result.success && result.data) {
        const tripData = result.data;
        // Look up destination coordinates from seed data
        const dest = CURATED_DESTINATIONS.find((d) => d.id === tripData.destinationId);
        if (dest) {
          destinationCoordsRef.current = { lat: dest.latitude, lng: dest.longitude };
        }

        setJourney((prev) => ({
          ...prev,
          trip: tripData,
          status: "tracking",
        }));
        startTracking();
      } else {
        setJourney((prev) => ({ ...prev, status: "idle", trip: null }));
      }
    } catch {
      // Non-blocking
    } finally {
      setLoading(false);
    }
  };
  loadActiveJourneyRef.current = loadActiveJourney;

  const startTracking = useCallback(() => {
    if (watchIdRef.current !== null) return;

    if (typeof navigator !== "undefined" && navigator.geolocation) {
      watchIdRef.current = navigator.geolocation.watchPosition(
        (pos) => {
          const lat = pos.coords.latitude;
          const lng = pos.coords.longitude;
          const speed = pos.coords.speed != null && pos.coords.speed >= 0 ? pos.coords.speed * 3.6 : 0;

          let distanceMeters: number | null = null;
          let etaMin: number | null = null;

          if (destinationCoordsRef.current) {
            distanceMeters = Math.round(
              calculateHaversineDistance(
                lat,
                lng,
                destinationCoordsRef.current.lat,
                destinationCoordsRef.current.lng
              )
            );
            if (speed > 5 && distanceMeters > 0) {
              etaMin = Math.max(1, Math.round((distanceMeters / (speed * 1000)) * 60));
            } else if (distanceMeters !== null) {
              // Rough 30 km/h city average fallback
              etaMin = Math.max(1, Math.round((distanceMeters / 30000) * 60));
            }
          }

          setJourney((prev) => ({
            ...prev,
            currentCoords: { latitude: lat, longitude: lng },
            speedKmh: Math.round(speed),
            distanceRemainingMeters: distanceMeters,
            etaMinutes: etaMin,
          }));

          // Route deviation check: if distance from destination increased significantly (> 5km from previous)
          if (
            previousDistanceRef.current !== null &&
            distanceMeters !== null &&
            distanceMeters > previousDistanceRef.current + 5000
          ) {
            setJourney((prev) => ({ ...prev, status: "deviation" }));
            setDeviationDialog(true);
          }
          if (distanceMeters !== null) {
            previousDistanceRef.current = distanceMeters;
          }
        },
        (err) => {
          console.warn("Journey GPS warning:", err.message);
        },
        { enableHighAccuracy: true, maximumAge: 10000, timeout: 15000 }
      );
    }

    // Journey timer
    timerRef.current = setInterval(() => {
      setJourney((prev) => ({ ...prev, elapsedSeconds: prev.elapsedSeconds + 1 }));
    }, 1000);

    // Check-in reminder every 30 minutes
    checkInTimerRef.current = setInterval(() => {
      setJourney((prev) => ({ ...prev, checkInDue: true }));
    }, 30 * 60 * 1000);
  }, []);

  const stopTracking = useCallback(() => {
    if (watchIdRef.current !== null && typeof navigator !== "undefined") {
      navigator.geolocation.clearWatch(watchIdRef.current);
      watchIdRef.current = null;
    }
    if (timerRef.current) clearInterval(timerRef.current);
    if (checkInTimerRef.current) clearInterval(checkInTimerRef.current);
  }, []);

  const handleStartJourney = async (tripId: string) => {
    setLoading(true);
    try {
      const result = await startJourneyAction(tripId, 60);
      if (result.success) {
        await loadActiveJourney();
      }
    } catch {
      // Non-blocking
    } finally {
      setLoading(false);
    }
  };

  const handleConfirmCheckIn = async () => {
    try {
      setJourney((prev) => ({
        ...prev,
        checkInDue: false,
        checkInOverdue: false,
      }));
      setCheckInDialog(false);
      setCheckInNote("");
    } catch {
      // Non-blocking
    }
  };

  const handleSafeArrival = async () => {
    if (!journey.trip) return;
    setLoading(true);
    try {
      const result = await confirmSafeArrivalAction(journey.trip.id);
      if (result.success) {
        stopTracking();
        setJourney((prev) => ({
          ...prev,
          status: "completed",
        }));
        setSafeArrivalDialog(false);
      }
    } catch {
      // Non-blocking
    } finally {
      setLoading(false);
    }
  };

  const handleCancelDeviation = () => {
    setJourney((prev) => ({ ...prev, status: "tracking" }));
    setDeviationDialog(false);
  };

  useEffect(() => {
    return () => {
      stopTracking();
    };
  }, [stopTracking]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#EDF6FA]">
        <div className="flex flex-col items-center gap-3">
          <RefreshCw className="w-8 h-8 animate-spin text-[#0E4D52]" strokeWidth={1.5} />
          <p className="text-[13px] text-slate-600">Loading journey...</p>
        </div>
      </div>
    );
  }

  // No active journey state
  if (journey.status === "idle" && !journey.trip) {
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
          <div className="max-w-[1200px] mx-auto space-y-6">
            <div className="rounded-[18px] bg-[#FFFFFF] border border-[rgba(31,27,22,0.08)] p-8 text-center">
              <Route className="w-12 h-12 text-slate-400 mx-auto mb-4" strokeWidth={1.6} />
              <h2 className="text-[18px] font-bold text-[#1F1B16] mb-1">{t.noActiveJourney}</h2>
              <p className="text-[13px] text-[#5E554A] mb-6">{t.noActiveJourneySub}</p>
              <button
                type="button"
                onClick={() => router.push("/trips/new")}
                className="h-11 px-6 rounded-[10px] bg-[#0E4D52] text-white font-medium text-[13.5px] hover:bg-[#09363A] transition-[background-color] duration-150"
              >
                {t.startJourney}
              </button>
            </div>
          </div>
        </main>
      </div>
    );
  }

  const trip = journey.trip!;
  const destName = trip.destinationName || t.destination;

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
            <span className={`w-7 h-7 rounded-lg flex items-center justify-center text-white shrink-0 ${
              journey.status === "tracking" ? "bg-[#15803D]" : journey.status === "deviation" ? "bg-[#D97706]" : "bg-[#94a3b8]"
            }`}>
              <Navigation className="w-3.5 h-3.5" strokeWidth={1.6} />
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

          {/* Journey header */}
          <div className="rounded-[18px] bg-[#FFFFFF] border border-[rgba(31,27,22,0.08)] p-5 sm:p-6 shadow-sm">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
              <div>
                <p className="text-[12px] font-semibold text-slate-500 tracking-wider uppercase">{t.destination}</p>
                <h1 className="text-[20px] font-bold text-[#1F1B16]">{destName}</h1>
              </div>
              <div className={`flex items-center gap-2 px-3 py-1.5 rounded-full border ${
                journey.status === "tracking"
                  ? "border-[#15803D]/40 bg-[#E7F7EE]/60 text-[#15803D]"
                  : journey.status === "deviation"
                  ? "border-[#D97706]/40 bg-[#FDF3E1]/60 text-[#D97706]"
                  : "border-slate-200 bg-slate-50 text-slate-500"
              }`}>
                <span className="w-2 h-2 rounded-full bg-current" aria-hidden="true" />
                <span className="text-[12px] font-bold">
                  {journey.status === "tracking" ? t.trackingActive : journey.status === "deviation" ? t.devianceCaution : t.trackingInactive}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <div className="p-3 rounded-[12px] bg-[#FDFBF7] border border-[rgba(31,27,22,0.06)]">
                <p className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">{t.eta}</p>
                <p className="text-[16px] font-bold text-[#1F1B16]">
                  {journey.etaMinutes ? `${journey.etaMinutes} min` : "Calculating..."}
                </p>
              </div>
              <div className="p-3 rounded-[12px] bg-[#FDFBF7] border border-[rgba(31,27,22,0.06)]">
                <p className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">{t.distanceRemaining}</p>
                <p className="text-[16px] font-bold text-[#1F1B16]">
                  {journey.distanceRemainingMeters !== null ? `${(journey.distanceRemainingMeters / 1000).toFixed(1)} km` : "—"}
                </p>
              </div>
              <div className="p-3 rounded-[12px] bg-[#FDFBF7] border border-[rgba(31,27,22,0.06)]">
                <p className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">{t.speed}</p>
                <p className="text-[16px] font-bold text-[#1F1B16]">
                  {journey.speedKmh !== null ? `${journey.speedKmh} km/h` : "—"}
                </p>
              </div>
              <div className="p-3 rounded-[12px] bg-[#FDFBF7] border border-[rgba(31,27,22,0.06)]">
                <p className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">{t.elapsed}</p>
                <p className="text-[16px] font-bold text-[#1F1B16]">
                  {Math.floor(journey.elapsedSeconds / 60)} min {journey.elapsedSeconds % 60} s
                </p>
              </div>
            </div>
          </div>

          {/* Check-in reminder */}
          {journey.checkInDue && (
            <div className="rounded-[14px] border-2 border-[#D97706] bg-[#FDF3E1] p-5 shadow-sm">
              <div className="flex items-start gap-3">
                <AlertTriangle className="w-5 h-5 text-[#D97706]" strokeWidth={1.6} />
                <div>
                  <h3 className="text-[15px] font-bold text-[#1F1B16]">{journey.checkInOverdue ? t.checkInOverdue : t.checkInDue}</h3>
                  <p className="text-[13px] text-slate-600">
                    Please confirm you are safe. Check-in reminder has arrived.
                  </p>
                  <input
                    type="text"
                    value={checkInNote}
                    onChange={(e) => setCheckInNote(e.target.value)}
                    placeholder={t.checkInNote}
                    maxLength={300}
                    className="mt-2 w-full h-10 bg-[#FFFFFF] border border-slate-200 rounded-[8px] px-3 text-[13px] focus:outline-none focus:border-[#D97706]"
                  />
                  <div className="flex gap-2 mt-3">
                    <button
                      type="button"
                      onClick={handleConfirmCheckIn}
                      className="flex-1 h-10 rounded-[8px] bg-[#15803D] text-white font-medium text-[13px] hover:bg-[#166534] transition-[background-color] duration-150"
                    >
                      {t.confirmCheckIn}
                    </button>
                    <button
                      type="button"
                      onClick={() => setCheckInDialog(false)}
                      className="h-10 px-4 rounded-[8px] border border-slate-200 bg-[#FFFFFF] text-slate-700 font-medium text-[13px] hover:bg-slate-50 transition-[background-color] duration-150"
                    >
                      Not now
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Trusted contacts */}
          <section className="rounded-[16px] bg-[#FFFFFF] border border-[rgba(31,27,22,0.08)] p-5 sm:p-6 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="text-[15px] font-bold text-[#1F1B16]">{t.trustedContacts}</h2>
                <p className="text-[12px] text-[#5E554A]">
                  {journey.contacts.length > 0 ? t.contactsNotified : t.noContacts}
                </p>
              </div>
              {journey.contacts.length > 0 && (
                <a
                  href="/trusted-contacts"
                  className="text-[12px] text-[#0F6D72] font-medium hover:text-[#09363A] transition-[color] duration-150"
                >
                  {t.addContacts}
                </a>
              )}
            </div>
            {journey.contacts.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
                {journey.contacts.map((c) => (
                  <div key={c.id} className="p-3 rounded-[10px] bg-[#FAF7F2] border border-[rgba(31,27,22,0.06)]">
                    <a href={`tel:${c.phone}`} className="flex items-center gap-2">
                      <PhoneCall className="w-4 h-4 text-[#0E4D52]" strokeWidth={1.5} />
                      <span className="text-[12.5px] font-medium text-[#1F1B16] truncate">{c.name}</span>
                    </a>
                    <p className="text-[11px] text-slate-500 font-mono mt-1">{c.phone}</p>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-4">
                <p className="text-[13px] text-slate-500">{t.noContacts}</p>
                <button
                  type="button"
                  onClick={() => router.push("/trusted-contacts")}
                  className="mt-3 h-10 px-5 rounded-[8px] bg-[#0E4D52] text-white text-[13px] font-medium hover:bg-[#09363A] transition-[background-color] duration-150"
                >
                  {t.addContacts}
                </button>
              </div>
            )}
          </section>

          {/* Safe arrival button */}
          {journey.status === "tracking" && (
            <section className="rounded-[16px] border-2 border-[#DC2626]/20 bg-[#FDECEC] p-5 sm:p-6 shadow-sm">
              <div className="flex items-center gap-3">
                <ShieldAlert className="w-5 h-5 text-[#DC2626]" strokeWidth={1.6} />
                <div>
                  <h2 className="text-[15px] font-bold text-[#1F1B16]">{t.safeArrival}</h2>
                  <p className="text-[13px] text-[#5E554A]">{t.safeArrivalSub}</p>
                </div>
              </div>
              <div className="mt-4 flex flex-col sm:flex-row gap-3">
                <button
                  type="button"
                  onClick={() => setSafeArrivalDialog(true)}
                  className="flex-1 h-11 rounded-[10px] bg-[#DC2626] text-white font-bold text-[14px] hover:bg-[#B91C1C] transition-[background-color] duration-150 shadow-[0_4px_12px_rgba(220,38,38,0.2)]"
                >
                  {t.safeArrival}
                </button>
                <a
                  href="tel:112"
                  className="h-11 px-5 rounded-[10px] border border-[#DC2626]/30 bg-[#FFFFFF] text-[#DC2626] font-medium text-[13px] hover:bg-[#FFF1F2] transition-[background-color] duration-150"
                >
                  <PhoneCall className="w-4 h-4" strokeWidth={1.6} />
                  <span>{t.emergency112}</span>
                </a>
              </div>
            </section>
          )}

          {/* Journey completed */}
          {journey.status === "completed" && (
            <div className="rounded-[18px] bg-[#FFFFFF] border border-[rgba(31,27,22,0.08)] p-8 text-center shadow-sm">
              <CheckCircle2 className="w-12 h-12 text-[#15803D] mx-auto mb-4" strokeWidth={1.6} />
              <h2 className="text-[18px] font-bold text-[#1F1B16] mb-1">{t.journeyCompleted}</h2>
              <p className="text-[13px] text-[#5E554A]">{t.journeyCompletedSub}</p>
              <button
                type="button"
                onClick={() => router.push("/home")}
                className="mt-6 h-11 px-6 rounded-[10px] bg-[#0E4D52] text-white font-medium text-[13.5px] hover:bg-[#09363A] transition-[background-color] duration-150"
              >
                Home
              </button>
            </div>
          )}

        </div>
      </main>

      {/* Deviation dialog */}
      {journey.status === "deviation" && deviationDialog && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-black/40 backdrop-blur-sm" onClick={() => setDeviationDialog(false)} aria-hidden="true" />
          <div className="relative bg-[#FFFFFF] rounded-[18px] p-6 sm:p-8 max-w-md w-full shadow-[0_20px_40px_rgba(15,23,42,0.15)]">
            <div className="flex items-center gap-3 mb-4">
              <span className="w-8 h-8 rounded-full bg-[#FDECEC] text-[#DC2626] flex items-center justify-center">
                <AlertTriangle className="w-4 h-4" strokeWidth={1.6} />
              </span>
              <div>
                <h2 className="text-[16px] font-bold text-[#1F1B16]">{t.routeDeviation}</h2>
                <p className="text-[13px] text-[#5E554A]">{t.routeDeviationSub}</p>
              </div>
            </div>
            <div className="flex gap-3">
              <button
                type="button"
                onClick={handleCancelDeviation}
                className="flex-1 h-10 rounded-[10px] border border-slate-200 bg-[#FFFFFF] text-slate-700 font-medium text-[13px] hover:bg-slate-50 transition-[background-color] duration-150"
              >
                {t.cancelDeviation}
              </button>
              <button
                type="button"
                onClick={() => setSafeArrivalDialog(true)}
                className="flex-1 h-10 rounded-[10px] bg-[#DC2626] text-white font-medium text-[13px] hover:bg-[#B91C1C] transition-[background-color] duration-150"
              >
                SOS Emergency
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Safe arrival confirm dialog */}
      {safeArrivalDialog && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-black/40 backdrop-blur-sm" onClick={() => setSafeArrivalDialog(false)} aria-hidden="true" />
          <div className="relative bg-[#FFFFFF] rounded-[18px] p-6 sm:p-8 max-w-md w-full shadow-[0_20px_40px_rgba(15,23,42,0.15)]">
            <div className="flex items-center gap-3 mb-4">
              <span className="w-8 h-8 rounded-full bg-[#E7F7EE] text-[#15803D] flex items-center justify-center">
                <CheckCircle2 className="w-4 h-4" strokeWidth={1.6} />
              </span>
              <div>
                <h2 className="text-[16px] font-bold text-[#1F1B16]">{t.safeArrival}</h2>
                <p className="text-[13px] text-[#5E554A]">
                  Is your journey complete? Stop tracking?
                </p>
              </div>
            </div>
            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => setSafeArrivalDialog(false)}
                className="flex-1 h-10 rounded-[10px] border border-slate-200 bg-[#FFFFFF] text-slate-700 font-medium text-[13px] hover:bg-slate-50 transition-[background-color] duration-150"
              >
                {t.continueTracking}
              </button>
              <button
                type="button"
                onClick={handleSafeArrival}
                className="flex-1 h-10 rounded-[10px] bg-[#15803D] text-white font-medium text-[13px] hover:bg-[#166534] transition-[background-color] duration-150"
              >
                {t.safeArrival}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
