"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  WifiOff,
  PhoneCall,
  Send,
  Train,
  HeartPulse,
  Compass,
  CheckCircle2,
  RotateCcw,
  Users,
  ShieldAlert,
  MapPin,
  Clock,
  Copy,
  Check,
  Scale,
  AlertCircle,
} from "lucide-react";
import { BrandMark } from "@/components/layout/BrandMark";
import { EmergencyAudioSiren } from "@/features/emergency/components/EmergencyAudioSiren";
import { FakeCallSimulator } from "@/features/emergency/components/FakeCallSimulator";
import { StealthDisguiseModal } from "@/features/emergency/components/StealthDisguiseModal";
import { buildClientSosMessage, findNearestOfflineResources } from "@/lib/offline/sos";
import {
  getVaultSnapshot,
  saveLastKnownGpsToVault,
  type OfflineVaultSnapshot,
} from "@/lib/offline/vault";
import {
  enqueueOfflineAction,
  flushOfflineOutbox,
  isNetworkOnline,
  listPendingOfflineActions,
  type OfflineOutboxItem,
} from "@/lib/offline/outbox";
import { useNetworkStatus } from "@/hooks/useNetworkStatus";
import { useAppLanguage } from "@/lib/i18n/LanguageContext";
import type { NearbyResource } from "@/features/map/types";

const OFFLINE_HELPLINES = [
  { label: "National Emergency & Police", number: "112", urgent: true, icon: PhoneCall },
  { label: "Women Power Line", number: "1090", urgent: false, icon: PhoneCall },
  { label: "National Women's Helpline", number: "181", urgent: false, icon: PhoneCall },
  { label: "Women in Distress Desk", number: "1091", urgent: false, icon: PhoneCall },
  { label: "Rail Madad (RPF Escort)", number: "139", urgent: false, icon: Train },
  { label: "Emergency Ambulance", number: "108", urgent: false, icon: HeartPulse },
];

const OFFLINE_I18N = {
  bn: {
    offlineSurvivalMode: "অফলাইন মোড",
    offlineHubActive: "অফলাইন নিরাপত্তা হাব সক্রিয়",
    offlineSub:
      "মোবাইল ডেটা সংযোগ বন্ধ আছে। জরুরি ডায়ালিং, স্যাটেলাইট জিপিএস এসএমএস, অডিও সাইরেন, নকল কল এবং নিরাপত্তা গাইড ইন্টারনেট ছাড়াই ১০০% কাজ করে।",
    noNetworkLiveLocation:
      "নেটওয়ার্ক নেই — লাইভ লোকেশন পাঠানো সম্ভব নয়। সরাসরি কল করুন (১১২, ১০৯০ ইত্যাদি)।",
    helplinesTitle: "১-টাপে ভারতীয় জরুরি হেল্পলাইন (ইন্টারনেট ছাড়াও কাজ করে)",
    gpsDispatchTitle: "অফলাইন স্যাটেলাইট জিপিএস এসএমএস প্রেরণ",
    gpsDispatchSub: "মোবাইল ডেটা ছাড়াই স্যাটেলাইট জিপিএসে লক হয়ে জরুরি এসএমএস প্রস্তুত করে।",
    acquireGps: "লাইভ জিপিএস সংগ্রহ করুন",
    sendSosSms: "এসওএস এসএমএস পাঠান",
    copyText: "পাঠ্য কপি করুন",
    copied: "কপি করা হয়েছে",
    usingLastCachedGps:
      "শেষ সংরক্ষিত জিপিএস ব্যবহার করা হচ্ছে: {lat}, {lng} (লাইভ স্যাটেলাইট লক রিফ্রেশ করতে ট্যাপ করুন)",
    liveGpsLocked: "লাইভ স্যাটেলাইট জিপিএস লক করা হয়েছে: {lat}, {lng} (±{acc}মি)",
    gpsUnavailable: "জিপিএস উপলব্ধ নয় ({msg})। সংরক্ষিত স্থানাঙ্ক অথবা সরাসরি ১১২ ডায়াল ব্যবহার করুন।",
    deterrentTools: "অফলাইন ব্যক্তিগত নিরাপত্তা সরঞ্জাম",
    cachedContacts: "সংরক্ষিত বিশ্বস্ত যোগাযোগ",
    call: "কল করুন",
    medicalCard: "সংরক্ষিত চিকিৎসা জরুরি কার্ড",
    safeHubs: "নিকটস্থ যাচাইকৃত নিরাপদ হাব (অফলাইন হিসাব)",
    km: "{n} কিমি",
    checkIn: "অফলাইন নিরাপত্তা চেক-ইন লগ করুন",
    checkInPending: "{n} অপেক্ষारत",
    checkInSub:
      "এখন আপনার অবস্থান লগ করুন; মোবাইল ডেটা ফিরে আসলে HerRoute স্বয়ংক্রিয়ভাবে এটি আপনার অ্যাকাউন্টের সাথে সিঙ্ক করবে।",
    saveCheckIn: "অফলাইন চেক-ইন সেভ করুন",
    whenNetworkDrops: "নেটওয়ার্ক পরিষেবা বন্ধ থাকা সত্ত্বেও",
    zeroFir:
      "জিরো এফআইআর অধিকার: ভারতের যেকোনো পুলিশ স্টেশন আপনার অভিযোগ নিবন্ধন করতে বাধ্য, এলাকাগত আধিকারিকতা যাই না কেন।",
    railway:
      "রেলওয়ে ও ট্রানজিট: আলোকিত স্টেশন মাস্টার বা আরপিএফ বুথের পাশে অপেক্ষা করুন এবং ট্রেনে সহায়তার জন্য ১৩৯ ডায়াল করুন।",
    syncStatus: "সিঙ্ক স্ট্যাটাস",
    synced: "সিঙ্ক করা হয়েছে",
    pending: "অপেক্ষारत",
    syncing: "সিঙ্ক করা হচ্ছে...",
    failed: "সিঙ্ক ব্যর্থ",
    queueCount: "{n} সিঙ্কের জন্য অপেক্ষारत",
    retryConnection: "পুনঃসংযোগ করুন",
    syncNow: "এখন সিঙ্ক করুন",
    syncDone: "সিঙ্ক সম্পন্ন — {synced} আইটেম পাঠানো হয়েছে, {failed} ব্যর্থ হয়েছে।",
    syncFail: "সিঙ্ক ব্যর্থ। আপনার নিরাপদে অপেক্ষারত ডেটা সংযোগ ফিরে আসলে পুনরায় চেষ্টা করবে।",
  },
  hi: {
    offlineSurvivalMode: "ऑफलाइन मोड",
    offlineHubActive: "ऑफलाइन सुरक्षा हब सक्रिय",
    offlineSub:
      "मोबाइल डेटा डिस्कनेक्ट है। आपातकालीन डायलिंग, सैटेलाइट जीपीएस एसएमएस, ऑडियो सायरन, नकली कॉल और सुरक्षा गाइड इंटरनेट के बिना 100% काम करते हैं।",
    noNetworkLiveLocation:
      "नेटवर्क नहीं है — लाइव लोकेशन नहीं भेजी जा सकती। सीधे कॉल करें (112, 1090 आदि)।",
    helplinesTitle: "एक टैप में भारतीय आपातकालीन हेल्पलाइन (डेटा की आवश्यकता नहीं)",
    gpsDispatchTitle: "ऑफलाइन सैटेलाइट जीपीएस एसएमएस प्रेषण",
    gpsDispatchSub: "मोबाइल डेटा के बिना सैटेलाइट जीपीएस पर लॉक होकर आपातकालीन एसएमएस तैयार करता है।",
    acquireGps: "लाइव जीपीएस प्राप्त करें",
    sendSosSms: "एसओएस एसएमएस भेजें",
    copyText: "प्रतिलिपि बनाएं",
    copied: "प्रतिलिपि बनाई गई",
    usingLastCachedGps:
      "अंतिम कैश्ड जीपीएस का उपयोग हो रहा है: {lat}, {lng} (लाइव सैटेलाइट लॉक रीफ्रेश करने के लिए टैप करें)",
    liveGpsLocked: "लाइव सैटेलाइट जीपीएस लॉक किया गया: {lat}, {lng} (±{acc} मीटर)",
    gpsUnavailable: "जीपीएस उपलब्ध नहीं है ({msg})। संक्षिप्त स्थानांश या सीधे 112 डायल करें।",
    deterrentTools: "ऑफलाइन व्यक्तिगत सुरक्षा उपकरण",
    cachedContacts: "कैश्ड विश्वसनीय संपर्क",
    call: "कॉल करें",
    medicalCard: "कैश्ड मेडिकल इमरजेंसी कार्ड",
    safeHubs: "निकटतम सत्यापित सुरक्षित हब (ऑफलाइन गणना)",
    km: "{n} किमी",
    checkIn: "ऑफलाइन सुरक्षा चेक-इन लॉग करें",
    checkInPending: "{n} लंबित",
    checkInSub:
      "अब अपनी स्थिति लॉग करें; मोबाइल डेटा लौटने पर HerRoute इसे स्वचालित रूप से आपके खाते से सिंक कर देगा।",
    saveCheckIn: "ऑफलाइन चेक-इन सहेजें",
    whenNetworkDrops: "नेटवर्क सेवा बंद रहने पर भी",
    zeroFir:
      "जीरो एफआईआर अधिकार: भारत का कोई भी पुलिस स्टेशन क्षेत्राधिकार की परवाह किए बिना आपकी शिकायत दर्ज करने के लिए बाध्य है।",
    railway:
      "रेलवे और ट्रांजिट: जलाए गए स्टेशन मास्टर या आरपीएफ बूथ के पास प्रतीक्षा करें और ट्रेन सहायता के लिए 139 डायल करें।",
    syncStatus: "सिंक स्थिति",
    synced: "सिंक किया गया",
    pending: "लंबित",
    syncing: "सिंक हो रहा है...",
    failed: "सिंक विफल",
    queueCount: "{n} आइटम सिंक के लिए कतारबद्ध",
    retryConnection: "पुनः कनेक्ट करें",
    syncNow: "अब सिंक करें",
    syncDone: "सिंक पूरा — {synced} आइटम भेजे गए, {failed} विफल।",
    syncFail: "सिंक विफल। आपका सुरक्षित कतारबद्ध डेटा कनेक्टिविटी लौटने पर पुनः प्रयास किया जाएगा।",
  },
  en: {
    offlineSurvivalMode: "Offline Survival Mode",
    offlineHubActive: "Offline safety hub active",
    offlineSub:
      "Mobile data is disconnected. Emergency dialing, satellite GPS SMS to your cached trusted contacts, audio siren, fake call, and safety guides work 100% without internet.",
    noNetworkLiveLocation:
      "No network - live location cannot be sent. Use direct calling (112, 1090, etc.) instead.",
    helplinesTitle: "1-Tap Indian emergency helplines (no data needed)",
    gpsDispatchTitle: "Offline satellite GPS SMS dispatch",
    gpsDispatchSub:
      "Locks onto GPS satellites without mobile data and pre-addresses an emergency SMS to your cached trusted contact(s).",
    acquireGps: "Acquire live GPS",
    sendSosSms: "Send SOS SMS",
    copyText: "Copy text",
    copied: "Copied",
    usingLastCachedGps:
      "Using last cached GPS: {lat}, {lng} (tap button to refresh live satellite lock)",
    liveGpsLocked: "Live satellite GPS locked: {lat}, {lng} (±{acc}m)",
    gpsUnavailable: "GPS unavailable ({msg}). Cached coordinates or direct 112 calling remain active.",
    deterrentTools: "Offline personal deterrent tools",
    cachedContacts: "Cached trusted contacts",
    call: "Call",
    medicalCard: "Cached medical emergency card",
    safeHubs: "Nearest verified safe hubs (offline calculation)",
    km: "{n} km",
    checkIn: "Queue offline safety check-in",
    checkInPending: "{n} pending",
    checkInSub:
      "Log your status now; HerRoute will automatically sync it to your account once mobile data returns.",
    saveCheckIn: "Save offline check-in",
    whenNetworkDrops: "When network service drops",
    zeroFir:
      "Zero FIR Right: Any police station in India must register your complaint regardless of jurisdiction.",
    railway:
      "Railway & Transit: Wait near lit Station Master or RPF booths and dial 139 for on-train assistance.",
    syncStatus: "Sync status",
    synced: "Synced",
    pending: "Pending",
    syncing: "Syncing...",
    failed: "Sync failed",
    queueCount: "{n} queued for sync",
    retryConnection: "Retry connection",
    syncNow: "Sync now",
    syncDone: "Sync complete — {synced} item(s) sent, {failed} failed.",
    syncFail: "Sync failed. Your data remains safely queued offline and will retry when connection returns.",
  },
} as const;

type OfflineLang = "bn" | "hi" | "en";

const SYNC_STATUS_CONFIG: Record<
  "synced" | "pending" | "syncing" | "failed",
  { bg: string; border: string; text: string; icon: React.ElementType; animate?: boolean }
> = {
  synced: { bg: "bg-[#E7F7EE]/70", border: "border-[#15803D]/20", text: "text-[#115E31]", icon: CheckCircle2, animate: false },
  pending: { bg: "bg-[#FEF3DC]/70", border: "border-[#D97706]/20", text: "text-[#92400E]", icon: Clock, animate: false },
  syncing: { bg: "bg-[#EAEFFA]/70", border: "border-[#2B4C8C]/20", text: "text-[#1E3A6E]", icon: RotateCcw, animate: true },
  failed: { bg: "bg-[#FDECEC]/70", border: "border-[#DC2626]/20", text: "text-[#991B1B]", icon: AlertCircle, animate: false },
};

export default function OfflineEmergencyPage() {
  const { lang } = useAppLanguage();
  const t = (OFFLINE_I18N[lang as OfflineLang] ?? OFFLINE_I18N.en);
  const { isOnline } = useNetworkStatus();

  const [vault, setVault] = useState<OfflineVaultSnapshot | null>(null);
  const [pendingQueue, setPendingQueue] = useState<OfflineOutboxItem[]>([]);
  const [gpsStatus, setGpsStatus] = useState<string | null>(null);
  const [customNote, setCustomNote] = useState("");
  const [smsLink, setSmsLink] = useState<string | null>(null);
  const [sosText, setSosText] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [nearbyHubs, setNearbyHubs] = useState<NearbyResource[]>([]);
  const [checkInNote, setCheckInNote] = useState("");
  const [queueFeedback, setQueueFeedback] = useState<string | null>(null);
  const [syncStatus, setSyncStatus] = useState<"synced" | "pending" | "syncing" | "failed">("synced");
  const [lastSyncResult, setLastSyncResult] = useState<{ synced: number; failed: number } | null>(null);
  const [flushError, setFlushError] = useState<string | null>(null);

  const pendingRef = useRef(pendingQueue);
  pendingRef.current = pendingQueue;

  useEffect(() => {
    let active = true;
    const loadOfflineState = async () => {
      const [snapshot, pending] = await Promise.all([
        getVaultSnapshot(),
        listPendingOfflineActions(),
      ]);
      if (!active) return;
      setVault(snapshot);
      setPendingQueue(pending);
      setSyncStatus(pending.length > 0 ? "pending" : "synced");

      if (snapshot.lastKnownGps) {
        const { latitude, longitude, accuracy, updatedAt } = snapshot.lastKnownGps;
        const hubs = findNearestOfflineResources(latitude, longitude, 50000).slice(0, 4);
        setNearbyHubs(hubs);

        const recipientPhones = snapshot.trustedContacts.map((c) => c.phone);
        const built = buildClientSosMessage({
          latitude,
          longitude,
          accuracyMeters: accuracy,
          recipientPhones,
        });
        setSmsLink(built.smsUri);
        setSosText(built.formattedSmsText);

        const updated = new Date(updatedAt);
        const timeText = updated.toLocaleString(undefined, {
          hour: "2-digit",
          minute: "2-digit",
          day: "numeric",
          month: "short",
        });
        setGpsStatus(
          t.usingLastCachedGps
            .replace("{lat}", latitude.toFixed(5))
            .replace("{lng}", longitude.toFixed(5)) +
            ` (cached ${timeText}; not live without network)`
        );
      }
    };

    void loadOfflineState();
    return () => {
      active = false;
    };
  }, [t.usingLastCachedGps]);

  const handleFlushOutboxRef = useRef<() => Promise<void>>(async () => {});

  useEffect(() => {
    const handleOnline = async () => {
      if (pendingRef.current.length > 0) {
        await handleFlushOutboxRef.current();
      }
    };

    const handleOffline = () => {
      if (pendingRef.current.length > 0) {
        setSyncStatus("pending");
        setFlushError(null);
      }
    };

    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);
    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, []);

  const handleFlushOutbox = async () => {
    if (!isOnline || !isNetworkOnline()) {
      setSyncStatus("failed");
      setFlushError(t.noNetworkLiveLocation);
      return;
    }

    setSyncStatus("syncing");
    setFlushError(null);

    try {
      const result = await flushOfflineOutbox(async (item) => {
        const res = await fetch("/api/offline/sync", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ items: [item] }),
        });
        if (!res.ok) return false;
        const data = await res.json();
        return data.ok === true;
      });

      const updated = await listPendingOfflineActions();
      setPendingQueue(updated);
      setLastSyncResult({ synced: result.synced, failed: result.failed });

      if (!navigator.onLine) {
        setSyncStatus("failed");
        setFlushError(t.syncFail || "Sync skipped: no network.");
      } else if (result.failed > 0) {
        setSyncStatus("failed");
        setFlushError(t.syncFail);
      } else {
        setSyncStatus("synced");
      }
    } catch {
      setSyncStatus("failed");
      setFlushError(t.syncFail);
    }
  };
  handleFlushOutboxRef.current = handleFlushOutbox;

  const handleAcquireOfflineGps = () => {
    if (!navigator.geolocation) {
      setGpsStatus("GPS not supported on this device. Use direct calling below.");
      return;
    }

    setGpsStatus("Acquiring offline GPS satellite coordinates...");

    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const lat = pos.coords.latitude;
        const lng = pos.coords.longitude;
        const accuracy = pos.coords.accuracy;

        await saveLastKnownGpsToVault(lat, lng, accuracy);
        const recipientPhones = vault?.trustedContacts.map((c) => c.phone) ?? [];
        const built = buildClientSosMessage({
          latitude: lat,
          longitude: lng,
          accuracyMeters: accuracy,
          customNote: customNote || undefined,
          recipientPhones,
        });

        setSmsLink(built.smsUri);
        setSosText(built.formattedSmsText);
        setNearbyHubs(findNearestOfflineResources(lat, lng, 50000).slice(0, 4));
        setGpsStatus(
          t.liveGpsLocked
            .replace("{lat}", lat.toFixed(5))
            .replace("{lng}", lng.toFixed(5))
            .replace("{acc}", Math.round(accuracy).toString())
        );
      },
      (err) => {
        setGpsStatus(t.gpsUnavailable.replace("{msg}", err.message));
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 }
    );
  };

  const handleCopySos = () => {
    if (!sosText) return;
    navigator.clipboard.writeText(sosText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleQueueOfflineCheckIn = async () => {
    const trimmed = checkInNote.trim() || "Safe check-in logged while offline";
    const gps = vault?.lastKnownGps;
    await enqueueOfflineAction("checkin_confirm", {
      note: trimmed,
      latitude: gps?.latitude,
      longitude: gps?.longitude,
    });
    const updated = await listPendingOfflineActions();
    setPendingQueue(updated);
    setCheckInNote("");
    setQueueFeedback("Saved to offline outbox. Will auto-sync when internet returns.");
    setTimeout(() => setQueueFeedback(null), 4000);
  };

  const syncCfg = SYNC_STATUS_CONFIG[syncStatus];
  const SyncIcon = syncCfg.icon;

  return (
    <div className="min-h-screen text-[#0F172A] p-4 sm:p-8 flex flex-col items-center">
      <div className="max-w-3xl w-full space-y-6">
        {/* Offline Survival Header */}
        <div className="alpine-glass rounded-[22px] border-l-4 border-l-amber-500 p-5 sm:p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <BrandMark href="/" size="sm" variant="light" />
            <div className="flex items-center gap-2">
              {pendingQueue.length > 0 && (
                <span className="font-mono text-[11px] font-medium px-2.5 py-1 rounded-full bg-slate-100 text-slate-700 border border-slate-200">
                  {t.queueCount.replace("{n}", String(pendingQueue.length))}
                </span>
              )}
              <span
                className={`font-mono text-[11.5px] font-semibold px-2.5 py-1 rounded-full border flex items-center gap-1.5 ${syncCfg.bg} ${syncCfg.border} ${syncCfg.text}`}
              >
                <SyncIcon className={syncCfg.animate ? "w-3.5 h-3.5 animate-spin" : "w-3.5 h-3.5"} strokeWidth={1.7} />
                {t[syncStatus]}
              </span>
            </div>
          </div>
          <div>
            <h1 className="text-[20px] font-semibold text-slate-900">
              {t.offlineHubActive}
            </h1>
            <p className="text-[13.5px] text-slate-600 mt-1 leading-[1.55]">
              {t.offlineSub}
            </p>
          </div>
        </div>

        {/* Explicit no-network guidance */}
        {!isOnline && (
          <div className="rounded-[12px] border border-[#DC2626]/30 bg-[#FDECEC]/80 p-4 text-[13px] text-[#991B1B] flex items-center gap-2.5 leading-[1.55]">
            <WifiOff className="w-4 h-4 flex-shrink-0" strokeWidth={1.6} />
            <span>{t.noNetworkLiveLocation}</span>
          </div>
        )}

        {/* Sync result banner */}
        {flushError && (
          <div className="rounded-[10px] border border-[#DC2626]/25 bg-[#FDECEC]/80 p-3.5 text-[12.5px] text-[#991B1B]">
            {flushError}
          </div>
        )}
        {lastSyncResult && syncStatus === "synced" && lastSyncResult.synced > 0 && (
          <div className="rounded-[10px] border border-[#15803D]/25 bg-[#E7F7EE]/80 p-3.5 text-[12.5px] text-[#115E31] flex items-center gap-2.5">
            <CheckCircle2 className="w-3.5 h-3.5" strokeWidth={1.6} />
            <span>
              {t.syncDone.replace("{synced}", String(lastSyncResult.synced)).replace(
                "{failed}",
                String(lastSyncResult.failed)
              )}
            </span>
          </div>
        )}

        {/* 1-Tap Official Helplines */}
        <div className="alpine-glass rounded-[22px] border-t-[3px] border-t-[#DC2626] p-5 sm:p-6">
          <h2 className="text-[16px] font-semibold text-[#1F1B16] mb-4">
            {t.helplinesTitle}
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {OFFLINE_HELPLINES.map((item) => {
              const Icon = item.icon;
              return (
                <a
                  key={item.number}
                  href={`tel:${item.number}`}
                  className={`flex items-center justify-between p-3.5 rounded-[10px] border transition-[background-color,border-color] duration-150 ${
                    item.urgent
                      ? "sm:col-span-2 bg-[#B8332A] hover:bg-[#9B271F] border-transparent text-[#FFFFFF]"
                      : "bg-[#FAF7F2] hover:bg-[#E6F4F4] border-[rgba(31,27,22,0.1)] text-[#1F1B16]"
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span
                      className={`w-7 h-7 rounded-[7px] flex items-center justify-center shrink-0 ${
                        item.urgent ? "bg-[#FFFFFF]/15 text-[#FFFFFF]" : "bg-[#E6F4F4] text-[#0E4D52]"
                      }`}
                    >
                      <Icon className="w-4 h-4" strokeWidth={1.6} />
                    </span>
                    <span className="text-[13.5px] font-medium truncate">{item.label}</span>
                  </div>
                  <span
                    className={`font-mono text-[15px] font-semibold tabular-nums ml-3 ${
                      item.urgent ? "text-[#FFFFFF]" : "text-[#B8332A]"
                    }`}
                  >
                    {item.number}
                  </span>
                </a>
              );
            })}
          </div>
        </div>

        {/* Offline GPS SMS Dispatch */}
        <div className="alpine-glass rounded-[22px] border-t-[3px] border-t-amber-500 p-5 sm:p-6 space-y-3.5">
          <div>
            <h2 className="text-[16px] font-semibold text-[#1F1B16]">
              {t.gpsDispatchTitle}
            </h2>
            <p className="text-[13px] text-[#5E554A] mt-1 leading-[1.5]">
              {t.gpsDispatchSub}
              {" "}
              {vault && vault.trustedContacts.length > 0
                ? `${vault.trustedContacts.length} cached trusted contact(s)`
                : "your chosen recipient"}.
            </p>
          </div>

          <input
            type="text"
            value={customNote}
            onChange={(e) => setCustomNote(e.target.value)}
            placeholder="Optional note (e.g. train coach B2, cab plate KA-01-XX)"
            maxLength={140}
            className="w-full h-10 bg-[#FAF7F2] border border-[rgba(31,27,22,0.14)] rounded-[8px] px-3.5 text-[13.5px] text-[#1F1B16] placeholder-[#6E655A] focus:outline-none focus:bg-[#FFFFFF] focus:border-[#D97706]"
          />

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={handleAcquireOfflineGps}
              className="h-10 px-4 rounded-[8px] bg-[#D97706] hover:bg-[#B45309] text-[#FFFFFF] text-[13.5px] font-medium inline-flex items-center gap-2 cursor-pointer transition-[background-color] duration-150"
            >
              <Compass className="w-4 h-4" strokeWidth={1.6} />
              <span>{t.acquireGps}</span>
            </button>

            {smsLink && (
              <a
                href={smsLink}
                className="h-10 px-4 rounded-[8px] bg-[#B8332A] hover:bg-[#9B271F] text-[#FFFFFF] text-[13.5px] font-medium inline-flex items-center gap-2 transition-[background-color] duration-150"
              >
                <Send className="w-4 h-4" strokeWidth={1.6} />
                <span>{t.sendSosSms}</span>
              </a>
            )}

            {sosText && (
              <button
                type="button"
                onClick={handleCopySos}
                className="h-10 px-3.5 rounded-[8px] bg-[#EFE9DF] hover:bg-[#E7E0D3] text-[#1F1B16] text-[13px] font-medium inline-flex items-center gap-1.5 cursor-pointer"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-[#15803D]" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? t.copied : t.copyText}</span>
              </button>
            )}
          </div>

          {gpsStatus && (
            <p className="font-mono text-[12px] text-[#0E4D52] bg-[#E6F4F4] border border-[#0F6D72]/20 p-3 rounded-[8px]">
              {gpsStatus}
            </p>
          )}
        </div>

        {/* Offline Personal Deterrent Toolkit */}
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <ShieldAlert className="w-4 h-4 text-[#B8332A]" strokeWidth={1.6} />
            <h2 className="text-[16px] font-semibold text-[#1F1B16]">
              {t.deterrentTools}
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <EmergencyAudioSiren />
            <FakeCallSimulator />
            <StealthDisguiseModal />
          </div>
        </div>

        {/* Cached Trusted Contacts & Medical Card */}
        {(vault?.trustedContacts.length || vault?.medicalCard) && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {vault.trustedContacts.length > 0 && (
              <div className="rounded-[16px] bg-[#FFFFFF] border border-[rgba(31,27,22,0.09)] border-t-[3px] border-t-[#0E4D52] p-5 shadow-[0_2px_8px_rgba(31,27,22,0.05)] space-y-3">
                <div className="flex items-center gap-2">
                  <Users className="w-4 h-4 text-[#0E4D52]" strokeWidth={1.6} />
                  <h3 className="text-[15px] font-semibold text-[#1F1B16]">
                    {t.cachedContacts}
                  </h3>
                </div>
                <div className="space-y-2">
                  {vault.trustedContacts.map((contact) => (
                    <div
                      key={contact.id}
                      className="flex items-center justify-between p-2.5 rounded-[8px] bg-[#FAF7F2] border border-[rgba(31,27,22,0.08)]"
                    >
                      <div className="min-w-0">
                        <p className="text-[13.5px] font-medium text-[#1F1B16] truncate">
                          {contact.name}
                        </p>
                        <p className="text-[11.5px] text-[#5E554A] font-mono">
                          {contact.relationship} &middot; {contact.phone}
                        </p>
                      </div>
                      <a
                        href={`tel:${contact.phone}`}
                        className="h-9 px-3.5 rounded-[7px] bg-[#0E4D52] text-[#FFFFFF] text-[12px] font-medium inline-flex items-center gap-1 shrink-0"
                      >
                        <PhoneCall className="w-3.5 h-3.5" />
                        <span>{t.call}</span>
                      </a>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {vault.medicalCard && (
              <div className="rounded-[16px] bg-[#FFFFFF] border border-[rgba(31,27,22,0.09)] border-t-[3px] border-t-[#B8332A] p-5 shadow-[0_2px_8px_rgba(31,27,22,0.05)] space-y-2.5">
                <div className="flex items-center gap-2">
                  <HeartPulse className="w-4 h-4 text-[#B8332A]" strokeWidth={1.6} />
                  <h3 className="text-[15px] font-semibold text-[#1F1B16]">
                    {t.medicalCard}
                  </h3>
                </div>
                <div className="text-[13px] text-[#5E554A] space-y-1.5 bg-[#FAF7F2] p-3 rounded-[8px] border border-[rgba(31,27,22,0.08)]">
                  {vault.medicalCard.fullName && (
                    <p><strong className="text-[#1F1B16]">Traveler:</strong> {vault.medicalCard.fullName}</p>
                  )}
                  {vault.medicalCard.bloodGroup && (
                    <p><strong className="text-[#1F1B16]">Blood Group:</strong> {vault.medicalCard.bloodGroup}</p>
                  )}
                  {vault.medicalCard.allergies && (
                    <p><strong className="text-[#1F1B16]">Allergies:</strong> {vault.medicalCard.allergies}</p>
                  )}
                  {vault.medicalCard.emergencyNote && (
                    <p><strong className="text-[#1F1B16]">Notes:</strong> {vault.medicalCard.emergencyNote}</p>
                  )}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Offline Nearest Safe Hubs */}
        {nearbyHubs.length > 0 && (
          <div className="rounded-[16px] bg-[#FFFFFF] border border-[rgba(31,27,22,0.09)] border-t-[3px] border-t-[#2B4C8C] p-5 shadow-[0_2px_8px_rgba(31,27,22,0.05)] space-y-3">
            <div className="flex items-center gap-2">
              <MapPin className="w-4 h-4 text-[#2B4C8C]" strokeWidth={1.6} />
              <h3 className="text-[15px] font-semibold text-[#1F1B16]">
                {t.safeHubs}
              </h3>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {nearbyHubs.map((hub) => (
                <div
                  key={hub.id}
                  className="p-3 rounded-[10px] bg-[#FAF7F2] border border-[rgba(31,27,22,0.08)] space-y-1"
                >
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-[13.5px] font-medium text-[#1F1B16]">{hub.name}</p>
                    <span className="font-mono text-[11.5px] text-[#2B4C8C] shrink-0">
                      {(hub.distanceMeters / 1000).toFixed(1)} {t.km.replace("{n}", "")}
                    </span>
                  </div>
                  <p className="text-[12px] text-[#5E554A]">{hub.address}</p>
                  {hub.phonePrimary && (
                    <a
                      href={`tel:${hub.phonePrimary}`}
                      className="inline-flex items-center gap-1 text-[12px] font-mono text-[#0E4D52] font-medium pt-1"
                    >
                      <PhoneCall className="w-3 h-3" />
                      <span>{hub.phonePrimary}</span>
                    </a>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Offline Check-In Outbox */}
        <div className="alpine-glass rounded-[22px] border-t-[3px] border-t-emerald-600 p-5 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-[#15803D]" strokeWidth={1.6} />
              <h3 className="text-[15px] font-semibold text-[#1F1B16]">
                {t.checkIn}
              </h3>
            </div>
            <span className="font-mono text-[11.5px] text-[#5E554A]">
              {t.checkInPending.replace("{n}", String(pendingQueue.length))}
            </span>
          </div>
          <p className="text-[13px] text-[#5E554A]">
            {t.checkInSub}
          </p>
          <div className="flex flex-col sm:flex-row gap-2.5">
            <input
              type="text"
              value={checkInNote}
              onChange={(e) => setCheckInNote(e.target.value)}
              placeholder="e.g. Boarded Howrah–Sealdah Metro / Darjeeling Mail, safe"
              className="flex-1 h-10 bg-[#FAF7F2] border border-[rgba(31,27,22,0.14)] rounded-[8px] px-3.5 text-[13.5px]"
            />
            <button
              type="button"
              onClick={handleQueueOfflineCheckIn}
              className="h-10 px-4 rounded-[8px] bg-[#15803D] hover:bg-[#166534] text-[#FFFFFF] text-[13px] font-medium cursor-pointer shrink-0"
            >
              {t.saveCheckIn}
            </button>
          </div>
          {queueFeedback && (
            <p className="text-[12.5px] text-[#15803D] font-medium">{queueFeedback}</p>
          )}
        </div>

        {/* Offline Legal & Transit Quick Reference */}
        <div className="alpine-glass rounded-[22px] border-t-[3px] border-t-blue-600 p-5">
          <div className="flex items-center justify-between gap-2 mb-3">
            <h3 className="text-[14.5px] font-semibold text-[#1F1B16] flex items-center gap-2">
              <Scale className="w-4 h-4 text-[#2B4C8C]" />
              <span>{t.whenNetworkDrops}</span>
            </h3>
          </div>
          <ul className="space-y-2.5 text-[13px] text-[#5E554A] leading-[1.5]">
            <li className="flex items-start gap-2.5 p-2.5 rounded-[8px] bg-[#E7F7EE]/70">
              <CheckCircle2 className="w-4 h-4 text-[#15803D] shrink-0 mt-0.5" strokeWidth={1.6} />
              <span>
                <strong className="font-semibold text-[#115E31]">{t.zeroFir}</strong>
              </span>
            </li>
            <li className="flex items-start gap-2.5 p-2.5 rounded-[8px] bg-[#EAEFFA]/70">
              <CheckCircle2 className="w-4 h-4 text-[#2B4C8C] shrink-0 mt-0.5" strokeWidth={1.6} />
              <span>
                <strong className="font-semibold text-[#1E3A6E]">{t.railway}</strong>
              </span>
            </li>
          </ul>
        </div>

        <div className="text-center pt-1">
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="inline-flex items-center gap-2 h-10 px-5 rounded-[8px] bg-[#0E4D52] hover:bg-[#09363A] text-[13.5px] font-medium text-[#FFFFFF] cursor-pointer transition-[background-color] duration-150"
          >
            <RotateCcw className="w-4 h-4" strokeWidth={1.5} />
            <span>{t.retryConnection}</span>
          </button>
          <button
            type="button"
            onClick={handleFlushOutbox}
            disabled={!isOnline}
            className={`inline-flex items-center gap-2 h-10 px-5 rounded-[8px] text-[13.5px] font-medium text-[#FFFFFF] cursor-pointer transition-[background-color,opacity] duration-150 ${
              !isOnline
                ? "bg-[#94a3b8] hover:bg-[#94a3b8] opacity-90 cursor-not-allowed"
                : "bg-[#2B4C8C] hover:bg-[#1E3A6E]"
            }`}
          >
            {isOnline ? (
              <>
                <RotateCcw className="w-4 h-4" strokeWidth={1.5} />
                <span>{t.syncNow}</span>
              </>
            ) : (
              <>
                <WifiOff className="w-4 h-4" strokeWidth={1.5} />
                <span>{t.retryConnection}</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
