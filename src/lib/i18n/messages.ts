import type { AppLang } from "./LanguageContext";

export interface EvidenceVaultMessages {
  pageTitle: string;
  pageSubtitle: string;
  disclaimerTitle: string;
  disclaimerText: string;
  notLegalAdvice: string;
  consentTitle: string;
  consentText: string;
  consentRecordOthers: string;
  consentNoAutoRecord: string;
  consentLegalReview: string;
  consentConfirm: string;
  consentGivenLabel: string;
  consentNotGivenLabel: string;
  btnCapturePhoto: string;
  btnCaptureVideo: string;
  btnCaptureAudio: string;
  btnStopRecording: string;
  btnRetry: string;
  vaultEmptyTitle: string;
  vaultEmptySub: string;
  typePhoto: string;
  typeVideo: string;
  typeAudio: string;
  lblRetention: string;
  lblTitle: string;
  lblDescription: string;
  lblRecordedAt: string;
  lblFileSize: string;
  lblFileType: string;
  lblConsent: string;
  btnShare: string;
  btnDelete: string;
  btnSetRetention: string;
  btnConfirmDelete: string;
  btnCancel: string;
  btnClose: string;
  shareTitle: string;
  shareWithLabel: string;
  shareWithPlaceholder: string;
  shareExpiresLabel: string;
  shareExpiresPlaceholder: string;
  btnShareConfirm: string;
  retentionTitle: string;
  retention30: string;
  retention90: string;
  retention1y: string;
  retentionIndefinite: string;
  retentionSet: string;
  evidenceDeleted: string;
  evidenceShared: string;
  evidenceSaved: string;
  errAuth: string;
  errConsentRequired: string;
  errGeneric: string;
  errCaptureFailed: string;
  errDecryptFailed: string;
  navLabel: string;
}

const MESSAGES: Record<AppLang, EvidenceVaultMessages> = {
  en: {
    pageTitle: "Secure Evidence Vault",
    pageSubtitle:
      "Capture photos, videos, and audio with your explicit consent. Content is encrypted on your device and only you control it.",
    disclaimerTitle: "Important legal disclaimer",
    disclaimerText:
      "This is not an official FIR and does not guarantee legal admissibility. Stored evidence is a personal record only and is not a substitute for filing a police report or obtaining legal review.",
    notLegalAdvice:
      "HerRoute does not determine whether recorded content is admissible in court. Consult a qualified legal professional before using any recording as evidence.",
    consentTitle: "Recording consent required",
    consentText:
      "HerRoute will never record audio, video, or photos without your explicit consent. Do not record other people without their consent and appropriate legal review.",
    consentRecordOthers:
      "If your recording includes other people, obtain their consent where required by law.",
    consentNoAutoRecord:
      "HerRoute does not automatically record you or others. You must start each capture yourself.",
    consentLegalReview:
      "Content captured here is not certified evidence and has no automatic legal standing.",
    consentConfirm:
      "I confirm I consent to this recording and that I have the right to record this content.",
    consentGivenLabel: "Consent recorded",
    consentNotGivenLabel: "No consent",
    btnCapturePhoto: "Capture Photo",
    btnCaptureVideo: "Record Video",
    btnCaptureAudio: "Record Audio",
    btnStopRecording: "Stop Recording",
    btnRetry: "Retry",
    vaultEmptyTitle: "Your evidence vault is empty",
    vaultEmptySub:
      "Captured evidence appears here. All content is encrypted on your device and only you control access and deletion.",
    typePhoto: "Photo",
    typeVideo: "Video",
    typeAudio: "Audio",
    lblRetention: "Retention",
    lblTitle: "Title",
    lblDescription: "Description",
    lblRecordedAt: "Recorded at",
    lblFileSize: "File size",
    lblFileType: "File type",
    lblConsent: "Consent",
    btnShare: "Share",
    btnDelete: "Delete",
    btnSetRetention: "Set retention",
    btnConfirmDelete: "Delete permanently",
    btnCancel: "Cancel",
    btnClose: "Close",
    shareTitle: "Share evidence",
    shareWithLabel: "Share with",
    shareWithPlaceholder: "Trusted contact or phone number",
    shareExpiresLabel: "Share expires after",
    shareExpiresPlaceholder: "e.g. 7 days",
    btnShareConfirm: "Share",
    retentionTitle: "Retention period",
    retention30: "30 days",
    retention90: "90 days",
    retention1y: "1 year",
    retentionIndefinite: "Indefinite (manual delete)",
    retentionSet: "Retention period updated",
    evidenceDeleted: "Evidence deleted permanently",
    evidenceShared: "Evidence shared successfully",
    evidenceSaved: "Evidence saved to your vault",
    errAuth: "Please sign in to use the evidence vault.",
    errConsentRequired: "You must give explicit consent before recording.",
    errGeneric: "Something went wrong. Please try again.",
    errCaptureFailed:
      "Failed to capture media. Please check camera/microphone permissions.",
    errDecryptFailed:
      "Failed to decrypt evidence. It may have been tampered with or the key is unavailable.",
    navLabel: "Evidence Vault",
  },
  bn: {
    pageTitle: "নিরাপদ প্রমাণ ভাল্ট",
    pageSubtitle:
      "আপনার স্পষ্ট সম্মতি দিয়ে ছবি, ভিডিও এবং অডিও ক্যাপচার করুন। বিষয়বস্তু আপনার ডিভাইসে এনক্রিপ্টেড এবং শুধু আপনি এটি নিয়ন্ত্রণ করেন।",
    disclaimerTitle: "গুরুত্বপূর্ণ আইনি নোটিস",
    disclaimerText:
      "এটি কোনো অফিসিয়াল এফআইআর নয় এবং আইনি গ্রহণযোগ্যতার গ্যারান্টি দেয় না। সংরক্ষিত প্রমাণ শুধুমাত্র একটি ব্যক্তিগত রেকর্ড, এটি পুলিশ রিপোর্ট বা আইনি পর্যালোচনার বিকল্প নয়।",
    notLegalAdvice:
      "HerRoute সিদ্ধান্ত নেয় না যে রেকর্ডকৃত বিষয়বস্তু আদালতে গ্রহণযোগ্য কি না। কোনো রেকর্ডিং প্রমাণ হিসেবে ব্যবহার করার আগে যোগ্য আইনি পেশাদারের পরামর্শ নিন।",
    consentTitle: "রেকর্ডিং সম্মতির প্রয়োজন",
    consentText:
      "HerRoute আপনার স্পষ্ট সম্মতি ছাড়া কখনো অডিও, ভিডিও বা ছবি রেকর্ড করবে না। অন্য মানুষের তাদের সম্মতি এবং উপযুক্ত আইনি পর্যালোচনা ছাড়া রেকর্ড করবেন না।",
    consentRecordOthers:
      "আপনার রেকর্ডিংয়ে অন্য লোক থাকলে আইন অনুযায়ী তাদের সম্মতি নিন।",
    consentNoAutoRecord:
      "HerRoute আপনাকে বা অন্য কারোকে স্বয়ংক্রিয়ভাবে রেকর্ড করে না। আপনাকে নিজেই প্রতিটি ক্যাপচার শুরু করতে হবে।",
    consentLegalReview:
      "এখানে ক্যাপচারকৃত বিষয়বস্তু সার্টিফাইড প্রমাণ নয় এবং এর কোনো স্বয়ংক্রিয় আইনি দড়ি নেই।",
    consentConfirm:
      "আমি নিশ্চিত করছি যে আমি এই রেকর্ডিংಗೆ সম্মতি দিচ্ছি এবং এই বিষয়বস্তু রেকর্ড করার অধিকার আমার আছে।",
    consentGivenLabel: "সম্মতি রেকর্ডকৃত",
    consentNotGivenLabel: "কোনো সম্মতি নেই",
    btnCapturePhoto: "ছবি তোলা",
    btnCaptureVideo: "ভিডিও রেকর্ড করুন",
    btnCaptureAudio: "অডিও রেকর্ড করুন",
    btnStopRecording: "রেকর্ডিং বন্ধ করুন",
    btnRetry: "পুনর চেষ্টা করুন",
    vaultEmptyTitle: "আপনার প্রমাণ ভাল্ট খালি",
    vaultEmptySub:
      "ক্যাপচারকৃত প্রমাণ এখানে দেখাবে। সব বিষয়বস্তু আপনার ডিভাইসে এনক্রিপ্টেড এবং শুধু আপনি অ্যাক্সেস ও ডিলিট নিয়ন্ত্রণ করেন।",
    typePhoto: "ছবি",
    typeVideo: "ভিডিও",
    typeAudio: "অডিও",
    lblRetention: "সংরক্ষণকাল",
    lblTitle: "শিরোনাম",
    lblDescription: "বর্ণনা",
    lblRecordedAt: "রেকর্ড করা সময়",
    lblFileSize: "ফাইলের আকার",
    lblFileType: "ফাইলের ধরন",
    lblConsent: "সম্মতি",
    btnShare: "শেয়ার",
    btnDelete: "মুছে ফেলা",
    btnSetRetention: "সংরক্ষণকাল সেট করুন",
    btnConfirmDelete: "স্থায়ীভাবে মুছে ফেলুন",
    btnCancel: "বাতিল",
    btnClose: "বন্ধ করুন",
    shareTitle: "প্রমাণ শেয়ার করুন",
    shareWithLabel: "কिसের সাথে শেয়ার করবেন",
    shareWithPlaceholder: "বিশ্বস্ত পরিচিতি বা ফোন নম্বর",
    shareExpiresLabel: "শেয়ার মেয়াদ",
    shareExpiresPlaceholder: "যেমন: 7 দিন",
    btnShareConfirm: "শেয়ার করুন",
    retentionTitle: "সংরক্ষণকাল",
    retention30: "30 দিন",
    retention90: "90 দিন",
    retention1y: "1 বছর",
    retentionIndefinite: "অসীমিত (ম্যানুয়াল মুছে ফেলা)",
    retentionSet: "সংরক্ষণকাল আপডেট করা হলো",
    evidenceDeleted: "প্রমাণ স্থায়ীভাবে মুছে ফেলা হলো",
    evidenceShared: "প্রমাণ সফলভাবে শেয়ার করা হলো",
    evidenceSaved: "প্রমাণ আপনার ভাল্টে সেভ করা হলো",
    errAuth: "প্রমাণ ভাল্ট ব্যবহার করতে সাইন ইন করুন।",
    errConsentRequired: "রেকর্ড করার আগে আপনাকে স্পষ্ট সম্মতি দিতে হবে।",
    errGeneric: "কিছু সমস্যা হয়েছে। আবার চেষ্টা করুন।",
    errCaptureFailed:
      "মিডিয়া ক্যাপচার করতে ব্যর্থ হয়েছে। ক্যামেরা/মাইক্রোফোন অনুমতি পরীক্ষা করুন।",
    errDecryptFailed:
      "প্রমাণ ডিক্রিপ্ট করতে ব্যর্থ হয়েছে। এটি পরিবর্তন করা হতে পারে অথবা কী उपलब्ध নেই।",
    navLabel: "প্রমাণ ভাল্ট",
  },
  hi: {
    pageTitle: "सुरक्षित प्रमाण वॉल्ट",
    pageSubtitle:
      "अपनी स्पष्ट सहमति से फोटो, वीडियो और ऑडियो कैप्चर करें। सामग्री आपके डिवाइस पर एनक्रिप्टेड है और केवल आप इसे नियंत्रित करते हैं।",
    disclaimerTitle: "महत्वपूर्ण कानूनी अस्वीकरण",
    disclaimerText:
      "यह एक आधिकारिक एफआईआर नहीं है और कानूनी स्वीकार्यता की गारंटी नहीं देता। संग्रहीत प्रमाण केवल व्यक्तिगत रिकॉर्ड है, यह पुलिस रिपोर्ट या कानूनी समीक्षा का विकल्प नहीं है।",
    notLegalAdvice:
      "HerRoute तय नहीं करता कि रिकॉर्ड की गई सामग्री अदालत में स्वीकार्य है या नहीं। किसी रिकॉर्डिंग को प्रमाण के रूप में इस्तेमाल करने से पहले एक योग्य कानूनी पेशेवर से परामर्श लें।",
    consentTitle: "रिकॉर्डिंग सहमति आवश्यक",
    consentText:
      "HerRoute आपकी स्पष्ट सहमति के बिना कभी ऑडियो, वीडियो या फोटो रिकॉर्ड नहीं करेगा। दूसरों को उनकी सहमति और उपयुक्त कानूनी समीक्षा के बिना रिकॉर्ड न करें।",
    consentRecordOthers:
      "यदि आपकी रिकॉर्डिंग में अन्य लोग शामिल हैं, तो कानून द्वारा आवश्यक होने पर उनकी सहमति लें।",
    consentNoAutoRecord:
      "HerRoute स्वचालित रूप से आपको या दूसरों को रिकॉर्ड नहीं करता। आपको स्वयं प्रत्येक कैप्चर शुरू करना होगा।",
    consentLegalReview:
      "यहां कैप्चर की गई सामग्री प्रमाणित प्रमाण नहीं है और इसका कोई स्वचालित कानूनी दर्जा नहीं है।",
    consentConfirm:
      "मैं पुष्टि करता हूं कि मैं इस रिकॉर्डिंग के लिए सहमति देता हूं और इस सामग्री को रिकॉर्ड करने का मेरा अधिकार है।",
    consentGivenLabel: "सहमति दर्ज की गई",
    consentNotGivenLabel: "कोई सहमति नहीं",
    btnCapturePhoto: "फोटो कैप्चर करें",
    btnCaptureVideo: "वीडियो रिकॉर्ड करें",
    btnCaptureAudio: "ऑडियो रिकॉर्ड करें",
    btnStopRecording: "रिकॉर्डिंग रोकें",
    btnRetry: "पुनः प्रयास करें",
    vaultEmptyTitle: "आपका प्रमाण वॉल्ट खाली है",
    vaultEmptySub:
      "कैप्चर किया गया प्रमाण यहां दिखाई देगा। सभी सामग्री आपके डिवाइस पर एनक्रिप्टेड है और केवल आप पहुंच और हटाने को नियंत्रित करते हैं।",
    typePhoto: "फोटो",
    typeVideo: "वीडियो",
    typeAudio: "ऑडियो",
    lblRetention: "संरक्षण अवधि",
    lblTitle: "शीर्षक",
    lblDescription: "विवरण",
    lblRecordedAt: "रिकॉर्ड किया गया",
    lblFileSize: "फाइल आकार",
    lblFileType: "फाइल प्रकार",
    lblConsent: "सहमति",
    btnShare: "शेयर करें",
    btnDelete: "डिलीट करें",
    btnSetRetention: "रिटेंशन सेट करें",
    btnConfirmDelete: "स्थायी रूप से हटाएं",
    btnCancel: "रद्द करें",
    btnClose: "बंद करें",
    shareTitle: "प्रमाण शेयर करें",
    shareWithLabel: "किसके साथ शेयर करें",
    shareWithPlaceholder: "विश्वसनीय संपर्क या फोन नंबर",
    shareExpiresLabel: "शेयर समाप्ति",
    shareExpiresPlaceholder: "उदाहरण: 7 दिन",
    btnShareConfirm: "शेयर करें",
    retentionTitle: "रिटेंशन अवधि",
    retention30: "30 दिन",
    retention90: "90 दिन",
    retention1y: "1 वर्ष",
    retentionIndefinite: "अनिश्चित (मैनुअल हटाएं)",
    retentionSet: "रिटेंशन अवधि अपडेट की गई",
    evidenceDeleted: "प्रमाण स्थायी रूप से हटा दिया गया",
    evidenceShared: "प्रमाण सफलतापूर्वक शेयर किया गया",
    evidenceSaved: "प्रमाण आपके वॉल्ट में सेव किया गया",
    errAuth: "प्रमाण वॉल्ट का उपयोग करने के लिए साइन इन करें।",
    errConsentRequired: "रिकॉर्डिंग से पहले आपको स्पष्ट सहमति देनी होगी।",
    errGeneric: "कुछ गलत हुआ। कृपया पुनः प्रयास करें।",
    errCaptureFailed:
      "मीडिया कैप्चर करने में विफल। कृपया कैमरा/माइक्रोफोन अनुमति जांचें।",
    errDecryptFailed:
      "प्रमाण डिक्रिप्ट करने में विफल। यह छेड़छाड़ किया गया हो सकता है या कुंजी उपलब्ध नहीं है।",
    navLabel: "प्रमाण वॉल्ट",
  },
} as const;

export function getEvidenceVaultMessages(lang: AppLang): EvidenceVaultMessages {
  return MESSAGES[lang] ?? MESSAGES.en;
}

export type EvidenceVaultMessageKey = keyof EvidenceVaultMessages;

export function tEvidence(
  lang: AppLang,
  key: EvidenceVaultMessageKey
): string {
  return MESSAGES[lang]?.[key] ?? MESSAGES.en[key];
}
