"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { MapPin, RotateCcw, ShieldCheck } from "lucide-react";
import { registerPartner } from "@/features/partners/actions";
import { useAppLanguage } from "@/lib/i18n/LanguageContext";

const REGISTER_I18N = {
  bn: {
    title: "ওয়েতিফিকৃত সেফ পয়েন্ট নেটওয়ার্কে যোগদান করুন",
    subtitle: "পশ্চিমবঙ্গের নারীরা নিরাপদে যাতায়াত করতে পারেন, সে জন্য একটি ভেরিফায়েড সেফ পয়েন্টে যোগ দিন",
    formTitle: "পার্টনার রেজিস্ট্রেশন",
    orgName: "প্রতিষ্ঠানের নাম",
    orgNamePlaceholder: "প্রতিষ্ঠানের পূর্ণ নাম দিন",
    contactPerson: "যোগাযোগকারী ব্যক্তির নাম",
    contactPersonPlaceholder: "যোগাযোগকারী ব্যক্তির নাম দিন",
    contactEmail: "ইমেল ঠিকানা",
    contactEmailPlaceholder: "ইমেল ঠিকানা দিন",
    contactPhone: "ফোন নম্বর",
    contactPhonePlaceholder: "ফোন নম্বর দিন",
    address: "ঠিকানা",
    addressPlaceholder: "পুরো ঠিকানা দিন",
    destination: "অঞ্চল / গন্তব্য",
    destinationPlaceholder: "অঞ্চল বা গন্তব্য নির্বাচন করুন",
    coordinates: "জি-পিএস কোঅর্ডিনেট",
    coordinatesPlaceholder: "জি-পিএস কোঅর্ডিনেট দিন",
    operatingHours: "অপারেটিং Hours",
    operatingHoursPlaceholder: "অপারেটিং Hours দিন",
    open24x7: "২৪×৭ খোলা আছে",
    assistanceGuidelines: "সহায়তা নির্দেশনা",
    assistanceGuidelinesPlaceholder: "সহায়তা নির্দেশনা লিখুন",
    submit: "নিবন্ধন করুন",
    submitting: "নিবন্ধন করা হচ্ছে...",
    success: "নিবন্ধন সফল!",
    successMsg: "আপনার রেজিস্ট্রেশন সফলভাবে জমা দিয়েছে। যাচাইকরণের পর আপনার সেফ পয়েন্টটি তালিকাভুক্ত হবে।",
    backToHome: "হোমে ফিরুন",
  },
  hi: {
    title: "সत्यापিত সেফ পয়েন্ট নেটওয়ার্কে যোগ দিন",
    subtitle: "পশ্চিমবঙ্গের মহিলারা নিরাপদে যাত্রা করতে পারেন, তার জন্য একটি ভেরিফায়েড সেফ পয়েন্টে যোগ দিন",
    formTitle: "পার্টনার রেজিস্ট্রেশন",
    orgName: "প্রতিষ্ঠান দ্বারা নাম",
    orgNamePlaceholder: "প্রতিষ্ঠান দ্বারা পূর্ণ নাম দিন",
    contactPerson: "যোগাযোগকারী ব্যক্তির নাম",
    contactPersonPlaceholder: "যোগাযোগকারী ব্যক্তির নাম দিন",
    contactEmail: "ইমেইল ঠিকানা",
    contactEmailPlaceholder: "ইমেল ঠিকানা দিন",
    contactPhone: "ফোন নম্বর",
    contactPhonePlaceholder: "ফোন নম্বর দিন",
    address: "ঠিকানা",
    addressPlaceholder: "পুরো ঠিকানা দিন",
    destination: "অঞ্চল / গন্তব্য",
    destinationPlaceholder: "অঞ্চল বা গন্তব্য নির্বাচন করুন",
    coordinates: "জি-পিএস কোঅর্ডিনেট",
    coordinatesPlaceholder: "জি-পিএস কোঅর্ডিনেট দিন",
    operatingHours: "অপারেটিং Hours",
    operatingHoursPlaceholder: "অপারেটিং Hours দিন",
    open24x7: "২৪×৭ খোলা আছে",
    assistanceGuidelines: "সহায়তা নির্দেশনা",
    assistanceGuidelinesPlaceholder: "সহায়তা নির্দেশনা লিখুন",
    submit: "নিবন্ধন করুন",
    submitting: "নিবন্ধন করা হচ্ছে...",
    success: "নিবন্ধন সফল!",
    successMsg: "আপনার রেজিস্ট্রেশন সফলভাবে জমা দিয়েছে। যাচাইকরণের পর আপনার সেফ পয়েন্টটি তালিকাভুক্ত হবে।",
    backToHome: "হোমে ফিরুন",
  },
  en: {
    title: "Join Verified Safe Points Network",
    subtitle: "Join verified safe points so women can travel safely across West Bengal",
    formTitle: "Partner Registration",
    orgName: "Organization Name",
    orgNamePlaceholder: "Enter full organization name",
    contactPerson: "Contact Person Name",
    contactPersonPlaceholder: "Enter contact person name",
    contactEmail: "Email Address",
    contactEmailPlaceholder: "Enter email address",
    contactPhone: "Phone Number",
    contactPhonePlaceholder: "Enter phone number",
    address: "Address",
    addressPlaceholder: "Enter full address",
    destination: "Area / Destination",
    destinationPlaceholder: "Select area or destination",
    coordinates: "GPS Coordinates",
    coordinatesPlaceholder: "Enter GPS coordinates",
    operatingHours: "Operating Hours",
    operatingHoursPlaceholder: "Enter operating hours",
    open24x7: "Open 24x7",
    assistanceGuidelines: "Assistance Guidelines",
    assistanceGuidelinesPlaceholder: "Enter assistance guidelines",
    submit: "Register",
    submitting: "Registering...",
    success: "Registration Successful!",
    successMsg: "Your registration has been submitted successfully. After verification, your safe point will be listed.",
    backToHome: "Back to Home",
  },
} as const;

type RegisterLang = "bn" | "hi" | "en";

export default function PartnerRegisterPage() {
  const router = useRouter();
  const { lang } = useAppLanguage();
  const t = REGISTER_I18N[lang as RegisterLang] || REGISTER_I18N.en;

  const [formData, setFormData] = useState({
    partner_type: "pharmacy",
    organization_name: "",
    contact_person: "",
    contact_email: "",
    contact_phone: "",
    address: "",
    destination_id: "",
    coordinates: { latitude: 0, longitude: 0 },
    operating_hours: {},
    is_open_24x7: true,
    assistance_guidelines: "",
  });
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const result = await registerPartner(formData);
      if (result.success) {
        setSubmitted(true);
      } else {
        setError(result.error?.message || "Registration failed");
        setLoading(false);
      }
    } catch {
      setError("Registration failed. Please try again.");
      setLoading(false);
    }
  };

  if (submitted) {
    return (
      <div className="min-h-screen bg-[#EDF6FA] text-[#0F172A]">
        <div className="max-w-md w-full p-8">
          <div className="rounded-[18px] bg-[#FFFFFF] border border-[rgba(31,27,22,0.08)] p-8 text-center shadow-sm">
            <ShieldCheck className="w-12 h-12 text-[#15803D] mx-auto mb-4" strokeWidth={1.6} />
            <h2 className="text-[18px] font-bold text-[#1F1B16] mb-2">{t.success}</h2>
            <p className="text-[13px] text-[#5E554A] mb-6">{t.successMsg}</p>
            <button type="button" onClick={() => router.push("/home")} className="h-11 px-6 rounded-[10px] bg-[#0E4D52] text-white font-medium text-[13.5px] hover:bg-[#09363A] transition-[background-color] duration-150">
              {t.backToHome}
            </button>
          </div>
        </div>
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
          <span className="font-semibold text-[16px] tracking-tight">{t.formTitle}</span>
        </div>
      </header>
      <main className="flex-1 overflow-y-auto px-4 sm:px-6 py-6">
        <div className="max-w-[1200px] mx-auto space-y-6">
          <div className="rounded-[18px] bg-[#FFFFFF] border border-[rgba(31,27,22,0.08)] p-5 sm:p-6 shadow-sm">
            <div className="flex items-center gap-2 mb-4">
              <MapPin className="w-5 h-5 text-[#0E4D52]" strokeWidth={1.6} />
              <h1 className="text-[20px] font-bold text-[#1F1B16]">{t.title}</h1>
            </div>
            <p className="text-[13px] text-[#5E554A] mb-6">{t.subtitle}</p>
            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-[12px] font-semibold text-slate-500 uppercase tracking-wider">
                    Partner Type
                  </label>
                  <select value={formData.partner_type} onChange={(e) => setFormData({ ...formData, partner_type: e.target.value as any })} className="w-full h-10 bg-[#FAF7F2] border border-[rgba(31,27,22,0.14)] rounded-[8px] px-3 text-[13px] focus:outline-none focus:border-[#0E4D52]">
                    <option value="pharmacy">Pharmacy</option>
                    <option value="hospital">Hospital (24x7)</option>
                    <option value="participating_shop">Participating Shop</option>
                    <option value="college">College</option>
                    <option value="verified_organisation">Verified Organisation</option>
                    <option value="participating_transport_facility">Transport Facility</option>
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="text-[12px] font-semibold text-slate-500 uppercase tracking-wider">{t.orgName}</label>
                  <input type="text" value={formData.organization_name} onChange={(e) => setFormData({ ...formData, organization_name: e.target.value })} placeholder={t.orgNamePlaceholder} className="w-full h-10 bg-[#FAF7F2] border border-[rgba(31,27,22,0.14)] rounded-[8px] px-3 text-[13px] focus:outline-none focus:border-[#0E4D52]" />
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-[12px] font-semibold text-slate-500 uppercase tracking-wider">{t.contactPerson}</label>
                  <input type="text" value={formData.contact_person} onChange={(e) => setFormData({ ...formData, contact_person: e.target.value })} placeholder={t.contactPersonPlaceholder} className="w-full h-10 bg-[#FAF7F2] border border-[rgba(31,27,22,0.14)] rounded-[8px] px-3 text-[13px] focus:outline-none focus:border-[#0E4D52]" />
                </div>
                <div className="space-y-2">
                  <label className="text-[12px] font-semibold text-slate-500 uppercase tracking-wider">{t.contactEmail}</label>
                  <input type="email" value={formData.contact_email} onChange={(e) => setFormData({ ...formData, contact_email: e.target.value })} placeholder={t.contactEmailPlaceholder} className="w-full h-10 bg-[#FAF7F2] border border-[rgba(31,27,22,0.14)] rounded-[8px] px-3 text-[13px] focus:outline-none focus:border-[#0E4D52]" />
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-[12px] font-semibold text-slate-500 uppercase tracking-wider">{t.contactPhone}</label>
                  <input type="tel" value={formData.contact_phone} onChange={(e) => setFormData({ ...formData, contact_phone: e.target.value })} placeholder={t.contactPhonePlaceholder} className="w-full h-10 bg-[#FAF7F2] border border-[rgba(31,27,22,0.14)] rounded-[8px] px-3 text-[13px] focus:outline-none focus:border-[#0E4D52]" />
                </div>
                <div className="space-y-2">
                  <label className="text-[12px] font-semibold text-slate-500 uppercase tracking-wider">{t.address}</label>
                  <input type="text" value={formData.address} onChange={(e) => setFormData({ ...formData, address: e.target.value })} placeholder={t.addressPlaceholder} className="w-full h-10 bg-[#FAF7F2] border border-[rgba(31,27,22,0.14)] rounded-[8px] px-3 text-[13px] focus:outline-none focus:border-[#0E4D52]" />
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-[12px] font-semibold text-slate-500 uppercase tracking-wider">{t.destination}</label>
                <input type="text" value={formData.destination_id} onChange={(e) => setFormData({ ...formData, destination_id: e.target.value })} placeholder={t.destinationPlaceholder} className="w-full h-10 bg-[#FAF7F2] border border-[rgba(31,27,22,0.14)] rounded-[8px] px-3 text-[13px] focus:outline-none focus:border-[#0E4D52]" />
              </div>
              <div className="space-y-2">
                <label className="text-[12px] font-semibold text-slate-500 uppercase tracking-wider">{t.coordinates}</label>
                <input type="text" value={`${formData.coordinates.latitude}, ${formData.coordinates.longitude}`} placeholder={t.coordinatesPlaceholder} className="w-full h-10 bg-[#FAF7F2] border border-[rgba(31,27,22,0.14)] rounded-[8px] px-3 text-[13px] focus:outline-none focus:border-[#0E4D52]" readOnly />
              </div>
              <div className="space-y-2">
                <label className="text-[12px] font-semibold text-slate-500 uppercase tracking-wider">{t.operatingHours}</label>
                <input type="text" value={formData.is_open_24x7 ? "24x7" : ""} placeholder={t.operatingHoursPlaceholder} className="w-full h-10 bg-[#FAF7F2] border border-[rgba(31,27,22,0.14)] rounded-[8px] px-3 text-[13px] focus:outline-none focus:border-[#0E4D52]" readOnly />
              </div>
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <input type="checkbox" checked={formData.is_open_24x7} onChange={(e) => setFormData({ ...formData, is_open_24x7: e.target.checked })} className="w-4 h-4 rounded text-[#0E4D52] border-[rgba(31,27,22,0.2)] focus:ring-[#0E4D52]" />
                  <span className="text-[13px] text-slate-600">{t.open24x7}</span>
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-[12px] font-semibold text-slate-500 uppercase tracking-wider">{t.assistanceGuidelines}</label>
                <textarea value={formData.assistance_guidelines} onChange={(e) => setFormData({ ...formData, assistance_guidelines: e.target.value })} placeholder={t.assistanceGuidelinesPlaceholder} rows={4} className="w-full h-32 bg-[#FAF7F2] border border-[rgba(31,27,22,0.14)] rounded-[8px] px-3 text-[13px] focus:outline-none focus:border-[#0E4D52]" />
              </div>
              <button type="submit" disabled={loading} className="w-full h-11 rounded-[10px] bg-[#0E4D52] text-white font-medium text-[13.5px] hover:bg-[#09363A] disabled:opacity-50 transition-[background-color] duration-150 shadow-[0_4px_12px_rgba(14,77,82,0.2)]">
                {loading ? t.submitting : t.submit}
              </button>
            </form>
          </div>
        </div>
      </main>
    </div>
  );
}
