"use client";

import React, { useState, useEffect, useCallback } from "react";
import {
  getGuardianStatus,
  inviteGuardian,
  acceptGuardianInvitation,
  rejectGuardianInvitation,
  removeGuardian,
  selectGuardiansForJourney,
  acknowledgeAlert,
  terminateLocationSharingSession,
} from "@/features/guardian/actions";
import type {
  Guardian,
  GuardianInvitation,
  LocationSharingSession,
  GuardianAcknowledgement,
} from "@/features/guardian/types";
import { useAppLanguage } from "@/lib/i18n/LanguageContext";
import {
  UserPlus,
  ShieldCheck,
  Mail,
  Phone,
  Clock,
  AlertTriangle,
  CheckCircle2,
  X,
  Trash2,
  Navigation,
  Smartphone,
  Pause,
  Play,
  Users,
  ArrowRight,
  Lock,
  Send,
} from "lucide-react";

const GUARDIAN_I18N = {
  bn: {
    title: "বিশ্বস্ত গার্ডিয়ান নেটওয়ার্ক",
    subtitle: "পরিবারের সদস্য বা বিশ্বস্ত বন্ধুদের গার্ডಿಯನ್ হিসেবে যোগ করুন এবং যাত্রার সময় তাদের সঙ্গে লোকেশন শেয়ার করুন.",
    addGuardian: "গার্ডియన్ যোগ করুন",
    addGuardianSub: "একজন বিশ্বস্ত সংযোগকারীকে আমন্ত্রণ জানান যাতে ಅವರು আপনার যাত্রার সময় জরুরি সতর্কতা পান.",
    noGuardians: "কোন গার্ডিয়ন যোগ করা হয়নি",
    noGuardiansSub: "কamar গার্ডియన్ নেই। নিরাপদ যাত্রার জন্য অন্তর incluido একজন গার্ডিয়ন যোগ করুন.",
    guardians: "গার্ডியান",
    pendingInvitations: "পেন্ডিং আমন্ত্রণ",
    activeSessions: "সক্রিয় লোকেশন শেয়ারিং সেশন",
    acknowledgements: "সতর্কতা পৌঁছਾਉনো ও স্বীকারোক্তি",
    statusDelivered: "পৌঁছায়েছি",
    statusRead: "পড়া হয়েছে",
    statusAcknowledged: "স্বীকৃত",
    acknowledge: "স্বীকার করুন",
    markRead: "পড়া হিসেবে চিহ্নিত করুন",
    terminate: "সেশন বন্ধ করুন",
    terminateConfirm: "লোকেশন শেয়ারিং সেশন বন্ধ করবেন?",
    terminateSub: "এই সেশন বন্ধ করলে গার্ডಿಯನ್ আর আপনার লাইভ লোকেশন পাবেন না।",
    yesTerminate: "হ্যাঁ, বন্ধ করুন",
    keepActive: "সক্রিয় রাখুন",
    invite: "আমন্ত্রণ জানান",
    accept: "গৃহীত করুন",
    reject: "প্রত্যাখ্যান করুন",
    remove: "স Reinforced মুকন করুন",
    removeConfirm: "গার্ডియన్ সরাবেন?",
    removeSub: "এই গার্ডিয়নকে সরালে তারা আর আপনার যাত্রার সতর্কতা পাবেন না।",
    yesRemove: "হ্যাঁ, সরান",
    cancel: "বাতিল",
    save: "সংরক্ষণ করুন",
    selectingGuardians: "গার্ডியন নির্বাচন করুন",
    selectForJourney: "এই যাত্রার জন্য গার্ডியন নির্বাচন করুন:",
    journeyGuardians: "যাত্রার গার্ডিয়ান",
    noActiveJourney: "সक्रिय যাত্রা নেই",
    selectJourneyFirst: "প্রথমে একটি যাত্রা নির্বাচন করুন",
    privacyNotice: "গোপনীয়তা",
    privacyText:
      "ডিফল্টভাবে কোন স্থায়ী লোকেশন শেয়ারিং নেই। শুধু_selected_ যাত্রার সময় এবং_selected_ গার্ডিয়ানের জন্য লোকেশন শেয়ার করা হয়। আপনি যেকোন সময় সেশন বন্ধ করতে পারেন। অননুমোদিত ট্র্যাকিং নেই।",
    maxGuardians: "আপনি সর্বোচ্চ 5 জন গার্ডিয়ানের সঙ্গে যাত্রা শেয়ার করতে পারেন.",
    guardianAdded: "গার্ডিয়্যান সফলভাবে যোগ করা হয়েছে",
    invitationSent: "আমন্ত্রণ পাঠানো হয়েছে",
    invitationAccepted: "আমন্ত্রণ গৃহীত হয়েছে",
    invitationRejected: "আমন্ত্রণ প্রত্যাখ্যান করা হয়েছে",
    guardianRemoved: "গার্ডিয়llan সরানো হয়েছে",
    sessionTerminated: "লোকেশন শেয়ারিং সেশন বন্ধ করা হয়েছে",
    alertAcknowledged: "সতর্কতা স্বীকৃত হয়েছে",
    errorLoad: "গার্ডিয়ন স্ট্যাটাস লোড করতে সমস্যা হয়েছে।",
    errorInvite: "গার্ডিয়্যান আমন্ত্রণ পাঠানো যায়নি।",
    errorAccept: "আমন্ত্রণ গৃহীত করা যায়নি।",
    errorReject: "আমন্ত্রণ প্রত্যাখ্যান করা যায়নি।",
    errorRemove: "গার্ডিয়llan সরানো যায়নি।",
    errorSelect: "যাত্রার গার্ডিয়յան নির্বাচন করতে সমস্যা হয়েছে।",
    errorAck: "সতর্কতা স্বীকার করতে সমস্যা হয়েছে।",
    errorTerminate: "সেশন বন্ধ করতে সমস্যা হয়েছে।",
  },
  hi: {
    title: "विश्वस्त गार्जियन नेटवर्क",
    subtitle: "परिवार के सदस्यों या विश्वस्त मित्रों को गार्जियन के रूप में जोड़ें और यात्रा के दौरान उनके साथ लाइव लोकेशन साझा करें.",
    addGuardian: "गार्जियन जोड़ें",
    addGuardianSub: "एक विश्वस्त संपर्क को आमंत्रित करें ताकि वे आपकी यात्रा के दौरान आपातकालीन अलर्ट प्राप्त कर सकें.",
    noGuardians: "कोई गार्जियन नहीं जोड़ा गया",
    noGuardiansSub: "अभी कोई गार्जियन नहीं है। सुरक्षित यात्रा के लिए कम से कम एक गार्जियन जोड़ें.",
    guardians: "गार्जियन",
    pendingInvitations: "प्रतीक्षाधीन आमंत्रण",
    activeSessions: "सक्रिय लोकेशन शेयरिंग सत्र",
    acknowledgements: "अलर्ट वितरण और स्वीकारोक्ति",
    statusDelivered: "पहुंचा दिया गया",
    statusRead: "पढ़ा गया",
    statusAcknowledged: "स्वीकार किया गया",
    acknowledge: "स्वीकार करें",
    markRead: "पढ़ा हुआ चिह्नित करें",
    terminate: "सत्र समाप्त करें",
    terminateConfirm: "लोकेशन शेयरिंग सत्र समाप्त करें?",
    terminateSub: "इस सत्र को समाप्त करने पर गार्जियन को आपकी लाइव लोकेशन नहीं मिलेगी।",
    yesTerminate: "हां, समाप्त करें",
    keepActive: "सक्रिय रखें",
    invite: "आमंत्रित करें",
    accept: "स्वीकार करें",
    reject: "अस्वीकार करें",
    remove: "हटाएं",
    removeConfirm: "गार्जियन हटाएं?",
    removeSub: "इस गार्जियन को हटाने पर वे आपकी यात्रा के अलर्ट नहीं प्राप्त कर सकेंगे।",
    yesRemove: "हां, हटाएं",
    cancel: "रद्द करें",
    save: "सहेजें",
    selectingGuardians: "गार्जियन चुनें",
    selectForJourney: "इस यात्रा के लिए गार्जियन चुनें:",
    journeyGuardians: "यात्रा के गार्जियन",
    noActiveJourney: "कोई सक्रिय यात्रा नहीं",
    selectJourneyFirst: "पहले एक यात्रा चुनें",
    privacyNotice: "गोपनीयता",
    privacyText:
      "डिफ़ॉल्ट रूप से कोई स्थायी लोकेशन शेयरिंग नहीं। केवल चयनित यात्रा के दौरान और चयनित गार्जियन के लिए लोकेशन शेयर की जाती है। आप कभी भी सत्र समाप्त कर सकते हैं। अनधिकृत ट्रैकिंग नहीं।",
    maxGuardians: "आप अधिकतम 5 गार्जियन के साथ यात्रा साझा कर सकते हैं.",
    guardianAdded: "गार्जियन सफलतापूर्वक जोड़ा गया",
    invitationSent: "आमंत्रण भेजा गया",
    invitationAccepted: "आमंत्रण स्वीकार किया गया",
    invitationRejected: "आमंत्रण अस्वीकार किया गया",
    guardianRemoved: "गार्जियन हटा दिया गया",
    sessionTerminated: "लोकेशन शेयरिंग सत्र समाप्त कर दिया गया",
    alertAcknowledged: "अलर्ट स्वीकार कर लिया गया",
    errorLoad: "गार्जियन स्थिति लोड करने में समस्या हुई।",
    errorInvite: "गार्जियन आमंत्रण नहीं भेजा जा सका।",
    errorAccept: "आमंत्रण स्वीकार नहीं किया जा सका।",
    errorReject: "आमंत्रण अस्वीकार नहीं किया जा सका।",
    errorRemove: "गार्जियन नहीं हटाया जा सका।",
    errorSelect: "यात्रा के गार्जियन चुनने में समस्या हुई।",
    errorAck: "अलर्ट स्वीकार करने में समस्या हुई।",
    errorTerminate: "सत्र समाप्त करने में समस्या हुई।",
  },
  en: {
    title: "Trusted Guardian Network",
    subtitle: "Add family members or trusted friends as guardians and share live location during your journeys.",
    addGuardian: "Add Guardian",
    addGuardianSub: "Invite a trusted contact so they can receive emergency alerts during your journey.",
    noGuardians: "No guardians added",
    noGuardiansSub: "No guardians yet. Add at least one guardian for safe journeys.",
    guardians: "Guardians",
    pendingInvitations: "Pending Invitations",
    activeSessions: "Active Location Sharing Sessions",
    acknowledgements: "Alert Delivery & Acknowledgement",
    statusDelivered: "Delivered",
    statusRead: "Read",
    statusAcknowledged: "Acknowledged",
    acknowledge: "Acknowledge",
    markRead: "Mark as Read",
    terminate: "Terminate Session",
    terminateConfirm: "Terminate location sharing session?",
    terminateSub: "Ending this session means the guardian will no longer receive your live location.",
    yesTerminate: "Yes, terminate",
    keepActive: "Keep active",
    invite: "Invite",
    accept: "Accept",
    reject: "Reject",
    remove: "Remove",
    removeConfirm: "Remove guardian?",
    removeSub: "Removing this guardian means they will no longer receive your journey alerts.",
    yesRemove: "Yes, remove",
    cancel: "Cancel",
    save: "Save",
    selectingGuardians: "Select Guardians",
    selectForJourney: "Select guardians for this journey:",
    journeyGuardians: "Journey Guardians",
    noActiveJourney: "No active journey",
    selectJourneyFirst: "Please select a journey first",
    privacyNotice: "Privacy",
    privacyText:
      "No permanent location sharing by default. Location is shared only during selected journeys and only with selected guardians. You can terminate any session at any time. No unauthorised tracking.",
    maxGuardians: "You can share a journey with up to 5 guardians.",
    guardianAdded: "Guardian added successfully",
    invitationSent: "Invitation sent",
    invitationAccepted: "Invitation accepted",
    invitationRejected: "Invitation rejected",
    guardianRemoved: "Guardian removed",
    sessionTerminated: "Location sharing session terminated",
    alertAcknowledged: "Alert acknowledged",
    errorLoad: "Failed to load guardian status.",
    errorInvite: "Failed to send guardian invitation.",
    errorAccept: "Failed to accept invitation.",
    errorReject: "Failed to reject invitation.",
    errorRemove: "Failed to remove guardian.",
    errorSelect: "Failed to select journey guardians.",
    errorAck: "Failed to acknowledge alert.",
    errorTerminate: "Failed to terminate session.",
  },
} as const;

type GuardianLang = "bn" | "hi" | "en";

interface GuardianManagerProps {}

export default function GuardianPage() {
  const { lang } = useAppLanguage();
  const t = (GUARDIAN_I18N[lang as GuardianLang] || GUARDIAN_I18N.en) as typeof GUARDIAN_I18N.en;

  const [summary, setSummary] = useState<GuardianStatusSummary | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [toast, setToast] = useState<{ message: string; type: "success" | "error" } | null>(null);

  const [inviteModal, setInviteModal] = useState(false);
  const [removeDialog, setRemoveDialog] = useState<{ id: string; name: string } | null>(null);
  const [terminateDialog, setTerminateDialog] = useState<{ id: string } | null>(null);
  const [selectorDialog, setSelectorDialog] = useState<{ tripId: string; title: string } | null>(null);
  const [ackDialog, setAckDialog] = useState<{ id: string; title: string } | null>(null);

  const loadStatus = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await getGuardianStatus();
      if (res.success) {
        setSummary(res.data);
      } else {
        setToast({ message: t.errorLoad, type: "error" });
      }
    } catch {
      setToast({ message: t.errorLoad, type: "error" });
    } finally {
      setIsLoading(false);
    }
  }, [t.errorLoad]);

  useEffect(() => {
    loadStatus();
  }, [loadStatus]);

  const showToast = (message: string, type: "success" | "error") => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 4000);
  };

  const handleInvite = async (contactId: string) => {
    const res = await inviteGuardian({ trustedContactId: contactId });
    if (res.success) {
      setInviteModal(false);
      showToast(t.invitationSent, "success");
      loadStatus();
    } else {
      showToast(res.error?.message || t.errorInvite, "error");
    }
  };

  const handleAccept = async (token: string) => {
    const res = await acceptGuardianInvitation({ invitationToken: token });
    if (res.success) {
      showToast(t.invitationAccepted, "success");
      loadStatus();
    } else {
      showToast(res.error?.message || t.errorAccept, "error");
    }
  };

  const handleReject = async (token: string) => {
    const res = await rejectGuardianInvitation({ invitationToken: token });
    if (res.success) {
      showToast(t.invitationRejected, "success");
      loadStatus();
    } else {
      showToast(res.error?.message || t.errorReject, "error");
    }
  };

  const handleRemove = async () => {
    if (!removeDialog) return;
    const res = await removeGuardian({ trustedContactId: removeDialog.id });
    if (res.success) {
      setRemoveDialog(null);
      showToast(t.guardianRemoved, "success");
      loadStatus();
    } else {
      showToast(res.error?.message || t.errorRemove, "error");
    }
  };

  const handleSelectGuardians = async (tripId: string, guardianIds: string[]) => {
    const res = await selectGuardiansForJourney({ tripId, guardianContactIds: guardianIds });
    if (res.success) {
      setSelectorDialog(null);
      showToast("Guardians selected for journey", "success");
      loadStatus();
    } else {
      showToast(res.error?.message || t.errorSelect, "error");
    }
  };

  const handleAcknowledge = async (ackId: string, status: "read" | "acknowledged") => {
    const res = await acknowledgeAlert({ acknowledgementId: ackId, status });
    if (res.success) {
      setAckDialog(null);
      showToast(t.alertAcknowledged, "success");
      loadStatus();
    } else {
      showToast(res.error?.message || t.errorAck, "error");
    }
  };

  const handleTerminate = async () => {
    if (!terminateDialog) return;
    const res = await terminateLocationSharingSession({ sessionId: terminateDialog.id });
    if (res.success) {
      setTerminateDialog(null);
      showToast(t.sessionTerminated, "success");
      loadStatus();
    } else {
      showToast(res.error?.message || t.errorTerminate, "error");
    }
  };

  const guardians = summary?.guardians ?? [];
  const invitations = summary?.invitations ?? [];
  const sessions = summary?.sessions ?? [];
  const acknowledgements = summary?.acknowledgements ?? [];

  return (
    <div className="space-y-6">
      <header className="rounded-[16px] bg-[#0E4D52] text-[#FFFFFF] p-6 sm:p-7 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-[0_8px_22px_rgba(14,77,82,0.18)]">
        <div>
          <p className="inline-block font-mono text-[12px] text-[#0E4D52] bg-[#D7F2EE] px-2.5 py-1 rounded-[6px] mb-2 font-medium">
            Guardian network
          </p>
          <h1 className="font-display text-[32px] font-normal leading-[1.12] tracking-[-0.02em] text-[#FFFFFF]">
            {t.title}
          </h1>
          <p className="text-[14px] text-[#D7F2EE] mt-1.5 max-w-2xl leading-[1.55]">
            {t.subtitle}
          </p>
        </div>

        <button
          type="button"
          onClick={() => setInviteModal(true)}
          className="h-10 px-4 rounded-[8px] bg-[#D97706] hover:bg-[#B45309] text-[#FFFFFF] font-medium text-[13.5px] inline-flex items-center justify-center gap-2 transition-[background-color] duration-150 shrink-0"
        >
          <UserPlus className="w-4 h-4" strokeWidth={1.6} />
          <span>{t.addGuardian}</span>
        </button>
      </header>

      {/* Privacy notice card */}
      <div className="bg-[#FFFFFF] rounded-[14px] border border-[rgba(31,27,22,0.1)] border-t-[3px] border-t-[#15803D] p-5 shadow-[0_2px_6px_rgba(14,77,82,0.05)]">
        <div className="flex items-start gap-3 mb-3">
          <Lock className="w-5 h-5 text-[#15803D] shrink-0 mt-0.5" />
          <div>
            <h3 className="text-[14px] font-semibold text-[#1F1B16]">{t.privacyNotice}</h3>
            <p className="text-[12.5px] text-[#5E554A] leading-[1.55] mt-0.5">{t.privacyText}</p>
          </div>
        </div>
      </div>

      {isLoading && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="bg-[#FDFBF7] rounded-[12px] border border-[rgba(31,27,22,0.08)] p-5 space-y-3">
              <div className="h-3.5 bg-[#EFE9DF] rounded-[4px] w-1/3" />
              <div className="h-5 bg-[#EFE9DF] rounded-[4px] w-2/3" />
              <div className="h-4 bg-[#EFE9DF]/70 rounded-[4px] w-1/2" />
            </div>
          ))}
        </div>
      )}

      {!isLoading && (
        <>
          {/* Guardians section */}
          <section className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-[16px] font-semibold text-[#1F1B16]">{t.guardians}</h2>
              <span className="text-[12px] font-mono tabular-nums text-[#0E4D52] bg-[#E6F4F4] px-2 py-0.5 rounded-full">
                {guardians.length}
              </span>
            </div>

            {guardians.length === 0 ? (
              <div className="bg-[#FDFBF7] border border-[rgba(31,27,22,0.08)] rounded-[14px] p-10 text-center">
                <div className="w-12 h-12 rounded-[12px] bg-[#EFE9DF] text-[#99261E] flex items-center justify-center mx-auto mb-3">
                  <ShieldCheck className="w-6 h-6" strokeWidth={1.5} />
                </div>
                <h3 className="text-[16px] font-medium text-[#1F1B16] mb-1">{t.noGuardians}</h3>
                <p className="text-[13px] text-[#5E554A] mb-6 leading-[1.55]">{t.noGuardiansSub}</p>
                <button
                  type="button"
                  onClick={() => setInviteModal(true)}
                  className="h-9 px-4 rounded-[8px] bg-[#B8332A] hover:bg-[#9B271F] text-[#FDFBF7] font-medium text-[13px] inline-flex items-center gap-2 cursor-pointer"
                >
                  <UserPlus className="w-4 h-4" strokeWidth={1.5} />
                  <span>{t.addGuardian}</span>
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {guardians.map((guardian) => (
                  <GuardianCard
                    key={guardian.id}
                    guardian={guardian}
                    t={t}
                    onRemove={() => setRemoveDialog({ id: guardian.id, name: guardian.name })}
                  />
                ))}
              </div>
            )}
          </section>

          {/* Pending invitations section */}
          <section className="space-y-3">
            <h2 className="text-[16px] font-semibold text-[#1F1B16]">{t.pendingInvitations}</h2>
            {invitations.length === 0 ? (
              <p className="text-[13px] text-[#5E554A]">No pending invitations.</p>
            ) : (
              <div className="space-y-2">
                {invitations.map((inv) => (
                  <InvitationCard
                    key={inv.id}
                    invitation={inv}
                    t={t}
                    onAccept={() => handleAccept(inv.invitationToken!)}
                    onReject={() => handleReject(inv.invitationToken!)}
                  />
                ))}
              </div>
            )}
          </section>

          {/* Active location sharing sessions */}
          <section className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-[16px] font-semibold text-[#1F1B16]">{t.activeSessions}</h2>
            </div>
            {sessions.length === 0 ? (
              <p className="text-[13px] text-[#5E554A]">No active location sharing sessions.</p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {sessions.map((session) => (
                  <SessionCard
                    key={session.id}
                    session={session}
                    t={t}
                    onTerminate={() => setTerminateDialog({ id: session.id })}
                  />
                ))}
              </div>
            )}
          </section>

          {/* Acknowledgements */}
          <section className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-[16px] font-semibold text-[#1F1B16]">{t.acknowledgements}</h2>
            </div>
            {acknowledgements.length === 0 ? (
              <p className="text-[13px] text-[#5E554A]">No alert acknowledgements yet.</p>
            ) : (
              <div className="space-y-2">
                {acknowledgements.map((ack) => (
                  <AcknowledgementCard
                    key={ack.id}
                    acknowledgement={ack}
                    t={t}
                    onAcknowledge={(status) => handleAcknowledge(ack.id, status)}
                  />
                ))}
              </div>
            )}
          </section>
        </>
      )}

      {/* Invite Guardian Modal */}
      <InviteGuardianModal
        isOpen={inviteModal}
        onClose={() => setInviteModal(false)}
        onInvite={handleInvite}
        guardians={guardians}
        t={t}
      />

      {/* Remove dialog */}
      {removeDialog && (
        <ConfirmDialog
          isOpen={true}
          title={t.removeConfirm}
          subtitle={t.removeSub.replace("{name}", removeDialog.name)}
          confirmLabel={t.yesRemove}
          cancelLabel={t.cancel}
          confirmVariant="danger"
          onConfirm={handleRemove}
          onCancel={() => setRemoveDialog(null)}
        />
      )}

      {/* Terminate dialog */}
      {terminateDialog && (
        <ConfirmDialog
          isOpen={true}
          title={t.terminateConfirm}
          subtitle={t.terminateSub}
          confirmLabel={t.yesTerminate}
          cancelLabel={t.keepActive}
          confirmVariant="danger"
          onConfirm={handleTerminate}
          onCancel={() => setTerminateDialog(null)}
        />
      )}

      {/* Journey guardian selector */}
      {selectorDialog && (
        <JourneyGuardianSelectorDialog
          isOpen={true}
          trip={selectorDialog}
          guardians={guardians}
          t={t}
          onSelect={handleSelectGuardians}
          onClose={() => setSelectorDialog(null)}
        />
      )}

      {/* Acknowledgement dialog */}
      {ackDialog && (
        <AcknowledgementDialog
          isOpen={true}
          acknowledgement={acknowledgements.find((a) => a.id === ackDialog.id)!}
          t={t}
          onAcknowledge={handleAcknowledge}
          onClose={() => setAckDialog(null)}
        />
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Sub-components                                                    */
/* ------------------------------------------------------------------ */

interface GuardianCardProps {
  guardian: Guardian;
  t: typeof GUARDIAN_I18N.en;
  onRemove: () => void;
}

function GuardianCard({ guardian, t, onRemove }: GuardianCardProps) {
  const isGuardian = guardian.invitationStatus === "accepted";
  return (
    <div className="bg-[#FFFFFF] rounded-[12px] border border-[rgba(31,27,22,0.09)] border-t-[3px] border-t-[#0E4D52] p-5 shadow-[0_2px_6px_rgba(31,27,22,0.04)] flex flex-col justify-between">
      <div>
        <div className="flex items-center justify-between gap-2 mb-3">
          <span className="font-mono text-[11.5px] font-semibold text-[#0E4D52] bg-[#E6F4F4] px-2.5 py-0.5 rounded-full tabular-nums">
            {guardian.relationship}
          </span>
          {isGuardian ? (
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#E7F7EE] text-[#115E31] text-[11.5px] font-medium">
              <CheckCircle2 className="w-3 h-3" strokeWidth={1.6} />
              Active guardian
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#FEF3DC] text-[#92400E] text-[11.5px] font-medium">
              <Clock className="w-3 h-3" strokeWidth={1.6} />
              Invitation pending
            </span>
          )}
        </div>
        <h3 className="text-[17px] font-semibold text-[#1F1B16] leading-snug">{guardian.name}</h3>
        <div className="flex items-center gap-2 mt-2 text-[14px] text-[#1F1B16]">
          <span className="w-6 h-6 rounded-[6px] bg-[#FDECEC] text-[#B8332A] flex items-center justify-center shrink-0">
            <Phone className="w-3.5 h-3.5" strokeWidth={1.6} />
          </span>
          <span className="font-mono font-medium tabular-nums">{guardian.phone}</span>
        </div>
        {guardian.email && (
          <div className="flex items-center gap-2 mt-2 text-[14px] text-[#1F1B16]">
            <span className="w-6 h-6 rounded-[6px] bg-[#F8EAF1] text-[#7C2D56] flex items-center justify-center shrink-0">
              <Mail className="w-3.5 h-3.5" strokeWidth={1.6} />
            </span>
            <span className="font-mono font-medium tabular-nums">{guardian.email}</span>
          </div>
        )}
      </div>
      <div className="flex items-center justify-between pt-3 mt-3 border-t border-[rgba(31,27,22,0.08)]">
        {!isGuardian && (
          <button
            type="button"
            onClick={() => {}}
            className="h-9 px-3.5 rounded-[8px] bg-[#15803D] hover:bg-[#115E31] text-[#FFFFFF] text-sm font-medium cursor-pointer disabled:opacity-50"
            disabled
          >
            Accept
          </button>
        )}
        <button
          type="button"
          onClick={onRemove}
          aria-label={`Remove guardian ${guardian.name}`}
          className="text-[#6E655A] hover:text-[#B8332A] p-1 rounded-[6px] disabled:opacity-50 cursor-pointer"
        >
          <Trash2 className="w-4 h-4" strokeWidth={1.5} />
        </button>
      </div>
    </div>
  );
}

interface InvitationCardProps {
  invitation: GuardianInvitation;
  t: typeof GUARDIAN_I18N.en;
  onAccept: () => void;
  onReject: () => void;
}

function InvitationCard({ invitation, t, onAccept, onReject }: InvitationCardProps) {
  return (
    <div className="bg-[#FFFFFF] rounded-[12px] border border-[rgba(31,27,22,0.09)] border-t-[3px] border-t-[#D97706] p-5 shadow-[0_2px_6px_rgba(31,27,22,0.04)] flex flex-col justify-between gap-3">
      <div>
        <div className="flex items-center justify-between gap-2 mb-2">
          <span className="font-mono text-[11.5px] font-semibold text-[#D97706] bg-[#FEF3DC] px-2.5 py-0.5 rounded-full">
            Pending
          </span>
          <span className="text-[11px] font-mono text-[#6E655A]">
            Expires {invitation.expiresAt ? new Date(invitation.expiresAt).toLocaleDateString(undefined, { month: "short", day: "numeric" }) : "N/A"}
          </span>
        </div>
        <h3 className="text-[17px] font-semibold text-[#1F1B16]">{invitation.contactName || "Guardian invitee"}</h3>
        {invitation.contactPhone && (
          <p className="text-[13px] text-[#5E554A] mt-1 font-mono tabular-nums">{invitation.contactPhone}</p>
        )}
      </div>
      <div className="flex gap-2">
        <button
          type="button"
          onClick={onAccept}
          className="flex-1 h-9 rounded-[8px] bg-[#15803D] hover:bg-[#115E31] text-[#FFFFFF] text-sm font-medium transition-[background-color] duration-150 cursor-pointer"
        >
          {t.accept}
        </button>
        <button
          type="button"
          onClick={onReject}
          className="flex-1 h-9 rounded-[8px] bg-[#FAF7F2] hover:bg-[#F5EFE6] border border-[rgba(31,27,22,0.1)] text-[#1F1B16] text-sm font-medium transition-colors cursor-pointer"
        >
          {t.reject}
        </button>
      </div>
    </div>
  );
}

interface SessionCardProps {
  session: LocationSharingSession;
  t: typeof GUARDIAN_I18N.en;
  onTerminate: () => void;
}

function SessionCard({ session, t, onTerminate }: SessionCardProps) {
  return (
    <div className="bg-[#FFFFFF] rounded-[12px] border border-[rgba(31,27,22,0.09)] border-t-[3px] border-t-[#0E4D52] p-5 shadow-[0_2px_6px_rgba(31,27,22,0.04)] flex flex-col justify-between">
      <div>
        <div className="flex items-center justify-between gap-2 mb-2">
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#E7F7EE] text-[#115E31] text-[11.5px] font-medium">
            <Smartphone className="w-3 h-3" strokeWidth={1.6} />
            Live sharing
          </span>
        </div>
        <h3 className="text-[16px] font-semibold text-[#1F1B16]">{session.tripTitle || "Journey"}</h3>
        <p className="text-[12.5px] text-[#5E554A] mt-1">
          {session.guardianName || "Guardian"} • {session.startedAt ? new Date(session.startedAt).toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit" }) : "N/A"} started
        </p>
      </div>
      <button
        type="button"
        onClick={onTerminate}
        className="w-full h-9 rounded-[8px] bg-[#B8332A] hover:bg-[#9B271F] text-[#FFFFFF] text-sm font-medium transition-[background-color] duration-150 cursor-pointer"
      >
        {t.terminate}
      </button>
    </div>
  );
}

interface AcknowledgementCardProps {
  acknowledgement: GuardianAcknowledgement;
  t: typeof GUARDIAN_I18N.en;
  onAcknowledge: (status: "read" | "acknowledged") => void;
}

function AcknowledgementCard({ acknowledgement, t, onAcknowledge }: AcknowledgementCardProps) {
  const statusColor: Record<string, string> = {
    delivered: "#D97706",
    read: "#15803D",
    acknowledged: "#0E4D52",
  };
  return (
    <div className="bg-[#FFFFFF] rounded-[12px] border border-[rgba(31,27,22,0.09)] border-t-[3px] border-t-[#0E4D52] p-5 shadow-[0_2px_6px_rgba(31,27,22,0.04)] flex flex-col justify-between gap-3">
      <div>
        <div className="flex items-center justify-between gap-2 mb-2">
          <span
            className={`font-mono text-[11.5px] font-semibold px-2.5 py-0.5 rounded-full ${
              statusColor[acknowledgement.status || "not_acknowledged"] === "#D97706"
                ? "text-[#D97706] bg-[#FEF3DC]"
                : statusColor[acknowledgement.status || "not_acknowledged"] === "#15803D"
                  ? "text-[#115E31] bg-[#E7F7EE]"
                  : "text-[#0E4D52] bg-[#E6F4F4]"
            }`}
          >
            {acknowledgement.status === "delivered" ? t.statusDelivered : acknowledgement.status === "read" ? t.statusRead : t.statusAcknowledged}
          </span>
          <span className="text-[11px] font-mono text-[#6E655A]">
            {acknowledgement.deliveredAt ? new Date(acknowledgement.deliveredAt).toLocaleString(undefined, { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" }) : "N/A"}
          </span>
        </div>
        <h3 className="text-[16px] font-semibold text-[#1F1B16]">Journey alert</h3>
        <p className="text-[12.5px] text-[#5E554A] mt-1">Guardian alert delivery status</p>
      </div>
      <div className="flex gap-2">
        {acknowledgement.status === "delivered" && (
          <button
            type="button"
            onClick={() => onAcknowledge("read")}
            className="flex-1 h-9 rounded-[8px] bg-[#15803D] hover:bg-[#115E31] text-[#FFFFFF] text-sm font-medium cursor-pointer"
          >
            {t.markRead}
          </button>
        )}
        {(acknowledgement.status === "delivered" || acknowledgement.status === "read") && (
          <button
            type="button"
            onClick={() => onAcknowledge("acknowledged")}
            className="flex-1 h-9 rounded-[8px] bg-[#0E4D52] hover:bg-[#09363A] text-[#FFFFFF] text-sm font-medium cursor-pointer"
          >
            {t.acknowledge}
          </button>
        )}
      </div>
    </div>
  );
}

interface InviteGuardianModalProps {
  isOpen: boolean;
  onClose: () => void;
  onInvite: (contactId: string) => void;
  guardians: Guardian[];
  t: typeof GUARDIAN_I18N.en;
}

function InviteGuardianModal({ isOpen, onClose, onInvite, guardians, t }: InviteGuardianModalProps) {
  const [selectedContactId, setSelectedContactId] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const inviteableContacts = guardians.filter((g) => g.invitationStatus !== "accepted");

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#1F1B16]/45 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-title"
    >
      <div className="bg-[#FFFFFF] border border-[rgba(31,27,22,0.12)] border-t-[3px] border-t-[#0E4D52] rounded-[16px] w-full max-w-md max-h-[calc(100dvh-2rem)] overflow-y-auto shadow-[0_20px_50px_-16px_rgba(31,27,22,0.24)] overflow-x-hidden">
        <div className="px-6 py-4 border-b border-[#0F6D72]/15 flex items-center justify-between bg-[#E6F4F4]/75">
          <div className="flex items-center gap-2.5">
            <span className="w-8 h-8 rounded-[8px] bg-[#E6F4F4] border border-[#0F6D72]/25 flex items-center justify-center text-[#0E4D52]">
              <UserPlus className="w-4 h-4" strokeWidth={1.6} />
            </span>
            <div>
              <h2 id="modal-title" className="text-base font-semibold text-[#1F1B16]">{t.addGuardian}</h2>
              <p className="text-xs font-mono tabular-nums text-[#0E4D52]">{t.addGuardianSub}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="w-8 h-8 rounded-[8px] flex items-center justify-center text-[#6E655A] hover:text-[#1F1B16] hover:bg-[#FFFFFF] transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" strokeWidth={1.5} />
          </button>
        </div>

        <div className="p-6 space-y-4">
          {inviteableContacts.length === 0 ? (
            <div className="text-center py-6">
              <p className="text-[13px] text-[#5E554A]">{t.noGuardiansSub}</p>
              <p className="text-[12px] text-[#6E655A] mt-2">Add a trusted contact first from Trusted Contacts.</p>
            </div>
          ) : (
            <>
              <p className="text-[13px] text-[#5E554A] mb-3">Select a trusted contact to invite as a guardian:</p>
              <div className="space-y-2">
                {inviteableContacts.map((contact) => (
                  <button
                    key={contact.id}
                    type="button"
                    onClick={() => setSelectedContactId(contact.id)}
                    className={`w-full flex items-center justify-between px-4 py-3 rounded-[8px] border transition-colors ${
                      selectedContactId === contact.id
                        ? "bg-[#E6F4F4] border-[#0F6D72] text-[#0E4D52]"
                        : "bg-[#FAF7F2] border-[rgba(31,27,22,0.1)] hover:bg-[#F5EFE6] text-[#1F1B16]"
                    }`}
                  >
                    <div>
                      <div className="text-[13.5px] font-semibold text-[#1F1B16]">{contact.name}</div>
                      <div className="text-[12px] font-mono tabular-nums text-[#6E655A]">{contact.phone}</div>
                    </div>
                    <span className="text-[11px] font-mono text-[#0E4D52]">{contact.relationship}</span>
                  </button>
                ))}
              </div>
              {selectedContactId && (
                <div className="pt-2 flex items-center justify-end gap-2.5 border-t border-[rgba(31,27,22,0.08)]">
                  <button
                    type="button"
                    onClick={onClose}
                    className="px-4 py-2 rounded-[8px] bg-[#FAF7F2] hover:bg-[#F5EFE6] border border-[rgba(31,27,22,0.1)] text-[#1F1B16] text-sm font-medium transition-colors cursor-pointer"
                  >
                    {t.cancel}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (selectedContactId) onInvite(selectedContactId);
                    }}
                    disabled={isSubmitting}
                    className="px-4 py-2 rounded-[8px] bg-[#0E4D52] hover:bg-[#09363A] text-[#FFFFFF] text-sm font-medium transition-colors cursor-pointer disabled:opacity-50"
                  >
                    {isSubmitting ? "Sending..." : t.invite}
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}

interface ConfirmDialogProps {
  isOpen: boolean;
  title: string;
  subtitle: string;
  confirmLabel: string;
  cancelLabel: string;
  confirmVariant: "danger" | "default";
  onConfirm: () => void;
  onCancel: () => void;
}

function ConfirmDialog({ isOpen, title, subtitle, confirmLabel, cancelLabel, confirmVariant, onConfirm, onCancel }: ConfirmDialogProps) {
  if (!isOpen) return null;
  const danger = confirmVariant === "danger";
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#1F1B16]/75 backdrop-blur-sm">
      <div className="max-w-md w-full bg-[#FFFFFF] border-2 rounded-[16px] p-6 text-center shadow-[0_16px_40px_rgba(31,27,22,0.22)]">
        {danger ? (
          <div className="w-10 h-10 mx-auto rounded-full bg-[#FDECEC] text-[#B8332A] flex items-center justify-center mb-3">
            <AlertTriangle className="w-5 h-5" strokeWidth={1.6} />
          </div>
        ) : (
          <div className="w-10 h-10 mx-auto rounded-full bg-[#E6F4F4] text-[#0E4D52] flex items-center justify-center mb-3">
            <Lock className="w-5 h-5" strokeWidth={1.6} />
          </div>
        )}
        <h3 className="text-[16px] font-semibold text-[#1F1B16] mb-1">{title}</h3>
        <p className="text-[13px] text-[#5E554A] mb-5">{subtitle}</p>
        <div className="flex gap-2 justify-center">
          <button
            type="button"
            onClick={onCancel}
            className="px-4 py-2 rounded-[8px] bg-[#FAF7F2] hover:bg-[#F5EFE6] border border-[rgba(31,27,22,0.1)] text-[#1F1B16] text-sm font-medium transition-colors cursor-pointer"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className={`px-4 py-2 rounded-[8px] text-[#FFFFFF] text-sm font-medium transition-colors cursor-pointer ${
              danger
                ? "bg-[#B8332A] hover:bg-[#9B271F]"
                : "bg-[#0E4D52] hover:bg-[#09363A]"
            }`}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}

interface JourneyGuardianSelectorDialogProps {
  isOpen: boolean;
  trip: { tripId: string; title: string };
  guardians: Guardian[];
  t: typeof GUARDIAN_I18N.en;
  onSelect: (tripId: string, guardianIds: string[]) => void;
  onClose: () => void;
}

function JourneyGuardianSelectorDialog({ isOpen, trip, guardians, t, onSelect, onClose }: JourneyGuardianSelectorDialogProps) {
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [isSubmitting, setIsSubmitting] = useState(false);

  const acceptedGuardians = guardians.filter((g) => g.invitationStatus === "accepted");

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#1F1B16]/45 backdrop-blur-[2px]" role="dialog" aria-modal="true">
      <div className="bg-[#FFFFFF] border border-[rgba(31,27,22,0.12)] border-t-[3px] border-t-[#0E4D52] rounded-[16px] w-full max-w-md max-h-[calc(100dvh-2rem)] overflow-y-auto shadow-[0_20px_50px_-16px_rgba(31,27,22,0.24)]">
        <div className="px-6 py-4 border-b border-[#0F6D72]/15 flex items-center justify-between bg-[#E6F4F4]/75">
          <div>
            <h2 className="text-base font-semibold text-[#1F1B16]">{t.selectingGuardians}</h2>
            <p className="text-xs font-mono tabular-nums text-[#0E4D52]">{trip.title}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-[8px] flex items-center justify-center text-[#6E655A] hover:text-[#1F1B16] hover:bg-[#FFFFFF] transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" strokeWidth={1.5} />
          </button>
        </div>
        <div className="p-6 space-y-4">
          <p className="text-[13px] text-[#5E554A]">{t.selectForJourney}</p>
          <p className="text-[12px] text-[#6E655A] font-mono mb-4">{t.maxGuardians}</p>
          {acceptedGuardians.length === 0 ? (
            <p className="text-[13px] text-[#5E554A] text-center py-4">No accepted guardians. Invite and accept a guardian first.</p>
          ) : (
            <div className="space-y-2">
              {acceptedGuardians.map((g) => (
                <button
                  key={g.id}
                  type="button"
                  onClick={() => {
                    const next = new Set(selected);
                    if (next.has(g.id)) next.delete(g.id);
                    else next.add(g.id);
                    setSelected(next);
                  }}
                  className={`w-full flex items-center justify-between px-4 py-3 rounded-[8px] border transition-colors ${
                    selected.has(g.id)
                      ? "bg-[#E6F4F4] border-[#0F6D72] text-[#0E4D52]"
                      : "bg-[#FAF7F2] border-[rgba(31,27,22,0.1)] hover:bg-[#F5EFE6] text-[#1F1B16]"
                  }`}
                >
                  <div>
                    <div className="text-[13.5px] font-semibold text-[#1F1B16]">{g.name}</div>
                    <div className="text-[12px] font-mono tabular-nums text-[#6E655A]">{g.phone}</div>
                  </div>
                  {selected.has(g.id) ? (
                    <CheckCircle2 className="w-4 h-4 text-[#15803D]" strokeWidth={1.6} />
                  ) : (
                    <ArrowRight className="w-4 h-4 text-[#6E655A]" strokeWidth={1.6} />
                  )}
                </button>
              ))}
            </div>
          )}
          <div className="pt-2 flex items-center justify-end gap-2.5 border-t border-[rgba(31,27,22,0.08)]">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-[8px] bg-[#FAF7F2] hover:bg-[#F5EFE6] border border-[rgba(31,27,22,0.1)] text-[#1F1B16] text-sm font-medium transition-colors cursor-pointer"
            >
              {t.cancel}
            </button>
            <button
              type="button"
              onClick={() => {
                if (selected.size === 0) return;
                setIsSubmitting(true);
                onSelect(trip.tripId, Array.from(selected));
                setIsSubmitting(false);
              }}
              disabled={selected.size === 0 || isSubmitting}
              className={`px-4 py-2 rounded-[8px] text-[#FFFFFF] text-sm font-medium transition-colors cursor-pointer disabled:opacity-50 ${
                selected.size === 0 ? "bg-[#FAF7F2] text-[#6E655A]" : "bg-[#0E4D52] hover:bg-[#09363A]"
              }`}
            >
              {isSubmitting ? "Saving..." : "Save"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

interface AcknowledgementDialogProps {
  isOpen: boolean;
  acknowledgement: GuardianAcknowledgement;
  t: typeof GUARDIAN_I18N.en;
  onAcknowledge: (id: string, status: "read" | "acknowledged") => void;
  onClose: () => void;
}

function AcknowledgementDialog({ isOpen, acknowledgement, t, onAcknowledge, onClose }: AcknowledgementDialogProps) {
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#1F1B16]/45 backdrop-blur-[2px]" role="dialog" aria-modal="true">
      <div className="bg-[#FFFFFF] border border-[rgba(31,27,22,0.12)] border-t-[3px] border-t-[#0E4D52] rounded-[16px] w-full max-w-md shadow-[0_20px_50px_-16px_rgba(31,27,22,0.24)]">
        <div className="px-6 py-4 border-b border-[#0F6D72]/15 flex items-center justify-between bg-[#E6F4F4]/75">
          <h2 className="text-base font-semibold text-[#1F1B16]">{t.acknowledgements}</h2>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-[8px] flex items-center justify-center text-[#6E655A] hover:text-[#1F1B16] hover:bg-[#FFFFFF] transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" strokeWidth={1.5} />
          </button>
        </div>
        <div className="p-6 space-y-4">
          <h3 className="text-[16px] font-semibold text-[#1F1B16]">Journey alert</h3>
          <p className="text-[13px] text-[#5E554A]">
            Delivery: {acknowledgement.deliveredAt ? new Date(acknowledgement.deliveredAt).toLocaleString() : "N/A"}
          </p>
          <p className="text-[12px] text-[#6E655A] font-mono">
            Current status: {acknowledgement.status === "delivered" ? t.statusDelivered : acknowledgement.status === "read" ? t.statusRead : t.statusAcknowledged}
          </p>
          <div className="flex gap-2">
            {acknowledgement.status === "delivered" && (
              <button
                type="button"
                onClick={() => { onAcknowledge(acknowledgement.id, "read"); onClose(); }}
                className="flex-1 h-9 rounded-[8px] bg-[#15803D] hover:bg-[#115E31] text-[#FFFFFF] text-sm font-medium cursor-pointer"
              >
                {t.markRead}
              </button>
            )}
            {(acknowledgement.status === "delivered" || acknowledgement.status === "read") && (
              <button
                type="button"
                onClick={() => { onAcknowledge(acknowledgement.id, "acknowledged"); onClose(); }}
                className="flex-1 h-9 rounded-[8px] bg-[#0E4D52] hover:bg-[#09363A] text-[#FFFFFF] text-sm font-medium cursor-pointer"
              >
                {t.acknowledge}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

// Need GuardianStatusSummary type import
import type { GuardianStatusSummary } from "@/features/guardian/types";
