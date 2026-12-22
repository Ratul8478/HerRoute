"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ShieldAlert, Clock, PhoneCall, AlertCircle, RotateCcw, ChevronRight, MapPin, CheckCircle2 } from "lucide-react";
import { getCurrentUserAction } from "@/features/auth/actions";
import { getSosEventHistory, cancelSosAction } from "@/features/emergency/actions";
import { useAppLanguage } from "@/lib/i18n/LanguageContext";

const HISTORY_I18N = {
  bn: {
    title: "SOS জরুরি ইভেন্ট हिस্টরি",
    subtitle: "আপনার জরুরি সতর্কতার রেকর্ড",
    noEvents: "কোন জরুরি ইভেন্ট নেই",
    noEventsSub: "আপনি এখনও কোন SOS সতর্কতা পাঠাননি।",
    statusOpen: "খোলা",
    statusAcknowledged: "স্বীকৃত",
    statusCancelled: "বাতিল",
    statusResolved: "সমাধান করা",
    deliveryDelivered: "ডেলিভারড",
    deliveryPending: "পেন্ডিং",
    deliveryFailed: "ফেইলড",
    deliveryUnknown: "অজানা",
    contactsNotified: "যোগাযোগ করা সংযোগ",
    cancelAlert: "সতর্কতা বাতিল করুন?",
    cancelSub: "এই জরুরি সতর্কতা বাতিল করলে আর কোন নোটিফিকেশন পাঠানো হবে না।",
    cancelButton: "হ্যাঁ, বাতিল করুন",
    keepButton: "রাখুন",
    emergency112: "জরুরি 112 ডায়াল করুন",
    refresh: "পুনঃলোড",
  },
  hi: {
    title: "SOS आपातकालीन इवेंट हिस्ट्री",
    subtitle: "आपातकालीन अलर्ट का रिकॉर्ड",
    noEvents: "कोई आपातकालीन इवेंट नहीं",
    noEventsSub: "आपने अभी तक कोई SOS अलर्ट नहीं भेजा है।",
    statusOpen: "खुला",
    statusAcknowledged: "स्वीकार किया गया",
    statusCancelled: "रद्द किया गया",
    statusResolved: "हल किया गया",
    deliveryDelivered: "डिलीवर किया गया",
    deliveryPending: "लंबित",
    deliveryFailed: "विफल",
    deliveryUnknown: "अज्ञात",
    contactsNotified: "सूचित संपर्क",
    cancelAlert: "अलर्ट रद्द करें?",
    cancelSub: "इस आपातकालीन अलर्ट को रद्द करने पर कोई और सूचना नहीं भेजी जाएगी।",
    cancelButton: "हां, रद्द करें",
    keepButton: "रखें",
    emergency112: "आपातकालीन 112 डायल करें",
    refresh: "ताज़ा करें",
  },
  en: {
    title: "SOS Emergency Event History",
    subtitle: "Your emergency alert records",
    noEvents: "No emergency events",
    noEventsSub: "You haven't sent any SOS alerts yet.",
    statusOpen: "Open",
    statusAcknowledged: "Acknowledged",
    statusCancelled: "Cancelled",
    statusResolved: "Resolved",
    deliveryDelivered: "Delivered",
    deliveryPending: "Pending",
    deliveryFailed: "Failed",
    deliveryUnknown: "Unknown",
    contactsNotified: "Contacts notified",
    cancelAlert: "Cancel this alert?",
    cancelSub: "Cancelling this emergency alert means no further notifications will be sent.",
    cancelButton: "Yes, cancel",
    keepButton: "Keep",
    emergency112: "Dial Emergency 112",
    refresh: "Refresh",
  },
} as const;

type HistoryLang = "bn" | "hi" | "en";

interface SosEventRow {
  id: string;
  triggeredAt: string;
  status: string;
  deliveryStatus: string;
  contactsNotified: number;
  location: {
    latitude: number;
    longitude: number;
    accuracyMeters: number | null;
  };
}

export default function SosHistoryPage() {
  const router = useRouter();
  const { lang } = useAppLanguage();
  const t = HISTORY_I18N[lang as HistoryLang] || HISTORY_I18N.en;

  const [user, setUser] = useState<{ id: string; displayName: string } | null>(null);
  const [events, setEvents] = useState<SosEventRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [cancelDialog, setCancelDialog] = useState<{ id: string; triggeredAt: string } | null>(null);

  useEffect(() => {
    let mounted = true;
    (async () => {
      const u = await getCurrentUserAction();
      if (!mounted) return;
      if (!u.success) {
        router.push("/login?next=/sos-history");
        return;
      }
      setUser({ id: u.data.id, displayName: u.data.displayName || "Traveler" });

      try {
        const result = await getSosEventHistory();
        if (mounted && result.success) {
          setEvents(result.data || []);
        }
      } catch {
        // Non-blocking
      } finally {
        if (mounted) setLoading(false);
      }
    })();
    return () => {
      mounted = false;
    };
  }, [router]);

  const handleCancel = async (eventId: string) => {
    try {
      const result = await cancelSosAction({ sosEventId: eventId });
      if (result.success) {
        setEvents((prev) =>
          prev.map((e) => (e.id === eventId ? { ...e, status: "cancelled" } : e))
        );
      }
      setCancelDialog(null);
    } catch {
      // Non-blocking
    }
  };

  const statusColor = (status: string) => {
    switch (status) {
      case "open": return "text-[#DC2626] border-[#DC2626]/20 bg-[#FDECEC]";
      case "acknowledged": return "text-[#0F6D72] border-[#0F6D72]/20 bg-[#E6F4F4]";
      case "cancelled": return "text-[#6B7280] border-[#6B7280]/20 bg-[#F3F4F6]";
      case "resolved": return "text-[#15803D] border-[#15803D]/20 bg-[#E7F7EE]";
      default: return "text-[#6B7280] border-[#6B7280]/20 bg-[#F3F4F6]";
    }
  };

  const deliveryColor = (status: string) => {
    switch (status) {
      case "delivered": return "text-[#15803D]";
      case "pending": return "text-[#D97706]";
      case "failed": return "text-[#DC2626]";
      default: return "text-[#6B7280]";
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#EDF6FA]">
        <div className="flex flex-col items-center gap-3">
          <RotateCcw className="w-8 h-8 animate-spin text-[#0E4D52]" strokeWidth={1.5} />
          <p className="text-[13px] text-slate-600">Loading emergency history...</p>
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
        </div>
      </header>

      <main className="flex-1 overflow-y-auto px-4 sm:px-6 py-6">
        <div className="max-w-[1200px] mx-auto space-y-6">

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <p className="text-[12px] font-semibold text-slate-500 tracking-wider uppercase">{t.subtitle}</p>
              <h1 className="text-[22px] font-semibold leading-tight">Emergency History</h1>
            </div>
            <a
              href="tel:112"
              className="h-10 px-4 rounded-[10px] bg-[#DC2626] text-white font-medium text-[13px] inline-flex items-center gap-2 shadow-[0_4px_12px_rgba(220,38,38,0.2)] hover:bg-[#B91C1C] transition-[background-color] duration-150"
            >
              <PhoneCall className="w-4 h-4" strokeWidth={1.6} />
              <span>{t.emergency112}</span>
            </a>
          </div>

          {events.length === 0 ? (
            <div className="rounded-[18px] bg-[#FFFFFF] border border-[rgba(31,27,22,0.08)] p-8 text-center">
              <AlertCircle className="w-10 h-10 text-slate-400 mx-auto mb-3" strokeWidth={1.6} />
              <h2 className="text-[16px] font-bold text-[#1F1B16] mb-1">{t.noEvents}</h2>
              <p className="text-[13px] text-[#5E554A]">{t.noEventsSub}</p>
            </div>
          ) : (
            <div className="space-y-2">
              {events.map((event) => (
                <div
                  key={event.id}
                  className="rounded-[14px] border border-[rgba(31,27,22,0.08)] bg-[#FFFFFF] p-4 sm:p-5 shadow-sm"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-3">
                    <div className="flex items-center gap-2">
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${statusColor(event.status)}`}
                      >
                        {event.status === "open" ? t.statusOpen : event.status === "acknowledged" ? t.statusAcknowledged : event.status === "cancelled" ? t.statusCancelled : t.statusResolved}
                      </span>
                      <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${deliveryColor(event.deliveryStatus)}`}>
                        {event.deliveryStatus === "delivered" ? t.deliveryDelivered : event.deliveryStatus === "pending" ? t.deliveryPending : event.deliveryStatus === "failed" ? t.deliveryFailed : t.deliveryUnknown}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setCancelDialog({ id: event.id, triggeredAt: event.triggeredAt })}
                      disabled={event.status !== "open"}
                      className="text-[12px] text-slate-500 hover:text-slate-900 hover:underline transition-[color] duration-150 disabled:opacity-50"
                    >
                      Cancel alert
                    </button>
                  </div>
                  <div className="flex items-center justify-between gap-3 mb-3">
                    <div>
                      <p className="text-[12.5px] font-medium text-[#1F1B16]">
                        {new Date(event.triggeredAt).toLocaleString(undefined, { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" })}
                      </p>
                      <p className="text-[11px] text-slate-500 font-mono">
                        {event.location.latitude.toFixed(5)}, {event.location.longitude.toFixed(5)}
                        {event.location.accuracyMeters && ` (±${Math.round(event.location.accuracyMeters)}m)`}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-[11px] font-bold text-slate-600">{event.contactsNotified}</p>
                      <p className="text-[10px] text-slate-400 uppercase tracking-wider">{t.contactsNotified}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 text-[11px] text-slate-500">
                    <MapPin className="w-3 h-3" strokeWidth={1.5} />
                    <span>GPS coordinates recorded</span>
                    {event.status === "open" && (
                      <span className="w-2 h-2 rounded-full bg-[#DC2626] animate-pulse" aria-hidden="true" />
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}

        </div>
      </main>

      {/* Cancel confirmation dialog */}
      {cancelDialog && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-black/40 backdrop-blur-sm"
            onClick={() => setCancelDialog(null)}
            aria-hidden="true"
          />
          <div className="relative bg-[#FFFFFF] rounded-[18px] p-6 sm:p-8 max-w-md w-full shadow-[0_20px_40px_rgba(15,23,42,0.15)]">
            <div className="flex items-center gap-3 mb-4">
              <span className="w-8 h-8 rounded-full bg-[#FDECEC] text-[#DC2626] flex items-center justify-center">
                <AlertCircle className="w-4 h-4" strokeWidth={1.6} />
              </span>
              <div>
                <h2 className="text-[16px] font-bold text-[#1F1B16]">{t.cancelAlert}</h2>
                <p className="text-[13px] text-[#5E554A]">{t.cancelSub}</p>
              </div>
            </div>
            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => setCancelDialog(null)}
                className="flex-1 h-10 rounded-[10px] border border-slate-200 bg-[#FFFFFF] text-slate-700 font-medium text-[13px] hover:bg-slate-50 transition-[background-color] duration-150"
              >
                {t.keepButton}
              </button>
              <button
                type="button"
                onClick={() => handleCancel(cancelDialog.id)}
                className="flex-1 h-10 rounded-[10px] bg-[#DC2626] text-white font-medium text-[13px] hover:bg-[#B91C1C] transition-[background-color] duration-150"
              >
                {t.cancelButton}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
