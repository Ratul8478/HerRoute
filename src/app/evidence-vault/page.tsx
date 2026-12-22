"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  PhoneCall,
  ShieldAlert,
  ChevronRight,
  RotateCcw,
  Plus,
  Delete,
  AlertCircle,
} from "lucide-react";
import {
  registerEvidence,
  getEvidenceVault,
  deleteEvidenceItem,
} from "@/features/evidence-vault/actions";
import type { RegisterEvidenceInput } from "@/features/evidence-vault/schemas";
import { useAppLanguage } from "@/lib/i18n/LanguageContext";

const VAULT_I18N = {
  bn: {
    title: "সুরক্ষা প্রমাণ ভল্ট",
    subtitle: "সहमতির সাথে অডিও/ভিডিও/ফটো সুরক্ষিতভাবে সংরক্ষণ করুন",
    subtitle2:
      "এটি যেকোনো hivatalাল প্রমাণ নয় এবং আইনগত গ্রহণযোগ্যতার নিশ্চিতকরণ দেয় না",
    title2: "আপনার প্রমাণ ভল্ট",
    empty: "এখনও কোনো প্রমাণ নেই",
    emptySub: "আপনার কোনো সুরক্ষিত প্রমাণ নেই। ন princes প্রমাণ সংগ্রহ করতে নিচে এর/use দিন।",
    addEvidence: "প্রমাণ সংগ্রহ করুন",
    type: "প্রমাণের ধরন",
    typePlaceholder: "প্রমাণের ধরন নির্বাচন করুন",
    formTitle: "শিরোনাম",
    titlePlaceholder: "প্রমাণের শিরোনাম দিন",
    description: "বিবরণ",
    descriptionPlaceholder: "বিবরণ দি accurate করুন",
    file: "ফাইল",
    filePlaceholder: "ফাইল নির্বাচন করুন",
    consent: "রেকর্ডিং সম্মতি",
    consentLabel:
      "আমি ব্যক্তিগতlys রেকর্ড করার সম্মতি দিচ্ছি। এই প্রমাণ যেকোনো সরকারি এজেন্সি নয়।",
    consentTimestamp: "সম্মতি timestamp",
    consentNote: "কনসেন্ট নোট",
    consentNotePlaceholder: "কনসেন্ট নোট দিন",
    submit: "সংরক্ষণ করুন",
    submitting: "সংরক্ষণ করা হচ্ছে...",
    delete: "মুছে ফেলুন",
    deleted: "মুছে ফেলা হয়েছে",
    deletedMsg: "আপনার প্রমাণ মুছে ফেলা হয়েছে।",
    backToHome: "হোমে ফিরুন",
  },
  hi: {
    title: "सुरक्षित प्रमाण वॉल्ट",
    subtitle: "सहमति के साथ ऑडियो/वीडियो/फोटो सुरक्षित रूप से संग्रहित करें",
    subtitle2:
      "यह आधिकारिक प्रमाण नहीं है और कानूनी स्वीकार्यता की गारंटी नहीं देता",
    title2: "आपका प्रमाण वॉल्ट",
    empty: "कोई प्रमाण नहीं है",
    emptySub: "आपके पास कोई सुरक्षित प्रमाण नहीं है। नए प्रमाण संग्रह करने के लिए नीचे जोड़ें।",
    addEvidence: "प्रमाण जोड़ें",
    type: "प्रमाण का प्रकार",
    typePlaceholder: "प्रमाण का प्रकार चुनें",
    formTitle: "शीर्षक",
    titlePlaceholder: "प्रमाण का शीर्षक दर्ज करें",
    description: "विवरण",
    descriptionPlaceholder: "विवरण दर्ज करें",
    file: "फ़ाइल",
    filePlaceholder: "फ़ाइल चुनें",
    consent: "रिकॉर्डिंग सहमति",
    consentLabel:
      "मैं व्यक्तिगत रिकॉर्डिंग की सहमति देता हूँ। यह प्रमाण किसी सरकारी एजेंसी नहीं है।",
    consentTimestamp: "सहमति टाइमस्टैम्प",
    consentNote: "सहमति नोट",
    consentNotePlaceholder: "सहमति नोट दर्ज करें",
    submit: "संग्रह करें",
    submitting: "संग्रह किया जा रहा है...",
    delete: "हटाएं",
    deleted: "हटा दिया गया है",
    deletedMsg: "आपका प्रमाण हटा दिया गया है।",
    backToHome: "होम पर वापस जाएं",
  },
  en: {
    title: "Secure Evidence Vault",
    subtitle: "Securely store audio/video/photo with explicit consent",
    subtitle2:
      "This is NOT officially authenticated legal evidence and does not guarantee legal admissibility",
    title2: "Your Evidence Vault",
    empty: "No evidence yet",
    emptySub: "You don't have any secured evidence yet. Collect evidence using the form below.",
    addEvidence: "Collect Evidence",
    type: "Evidence Type",
    typePlaceholder: "Select evidence type",
    formTitle: "Title",
    titlePlaceholder: "Enter evidence title",
    description: "Description",
    descriptionPlaceholder: "Enter description",
    file: "File",
    filePlaceholder: "Select file",
    consent: "Recording Consent",
    consentLabel:
      "I consent to personal recording. This evidence is NOT a government agency.",
    consentTimestamp: "Consent Timestamp",
    consentNote: "Consent Note",
    consentNotePlaceholder: "Enter consent note",
    submit: "Store Evidence",
    submitting: "Storing evidence...",
    delete: "Delete",
    deleted: "Deleted",
    deletedMsg: "Your evidence has been deleted.",
    backToHome: "Back to Home",
  },
} as const;

type VaultLang = "bn" | "hi" | "en";

export default function EvidenceVaultPage() {
  const router = useRouter();
  const { lang } = useAppLanguage();
  const t = VAULT_I18N[lang as VaultLang] || VAULT_I18N.en;

  const [evidence, setEvidence] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [formData, setFormData] = useState<RegisterEvidenceInput>({
    type: "photo",
    title: "",
    description: "",
    file_name: "",
    file_path: "",
    file_size_bytes: 0,
    mime_type: "",
    sha256_hash: "",
    recorded_at: "",
    latitude: null,
    longitude: null,
    accuracy_meters: null,
    encrypted: true,
    encryption_key_id: "",
    retention_period: "90_days",
    auto_delete_at: "",
    consent_given: false,
    consent_timestamp: "",
    consent_note: "",
  });

  const loadEvidence = async () => {
    try {
      const result = await getEvidenceVault();
      if (result.success) {
        setEvidence(result.data);
      }
    } catch {
      // Non-blocking
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadEvidence();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const result = await registerEvidence(formData);
      if (result.success) {
        setEvidence([result.data, ...evidence]);
        setFormData({
          ...formData,
          type: "photo",
          title: "",
          description: "",
          file_name: "",
          file_path: "",
          file_size_bytes: 0,
          mime_type: "",
          sha256_hash: "",
          recorded_at: "",
          latitude: null,
          longitude: null,
          accuracy_meters: null,
          encrypted: true,
          encryption_key_id: "",
          retention_period: "90_days",
          auto_delete_at: "",
          consent_given: false,
          consent_timestamp: "",
          consent_note: "",
        });
      } else {
        setError(result.error?.message || "Failed to store evidence");
        setLoading(false);
      }
    } catch {
      setError("Failed to store evidence. Please try again.");
      setLoading(false);
    }
  };

  const handleDelete = async (evidenceId: string) => {
    if (!confirm("Are you sure you want to delete this evidence?")) return;
    try {
      const result = await deleteEvidenceItem(evidenceId);
      if (result.success) {
        setEvidence(evidence.filter((e) => e.id !== evidenceId));
      } else {
        setError(result.error?.message || "Failed to delete evidence");
      }
    } catch {
      setError("Failed to delete evidence. Please try again.");
    }
  };

  return (
    <div className="min-h-screen bg-[#EDF6FA] text-[#0F172A]">
      <header className="sticky top-0 z-20 border-b border-white/60 bg-white/80 backdrop-blur-sm px-4 sm:px-6 py-3.5">
        <div className="max-w-[1200px] mx-auto flex items-center justify-between">
          <button
            type="button"
            onClick={() => router.back()}
            className="h-9 w-9 rounded-xl border border-slate-200 text-slate-700 flex items-center justify-center hover:bg-slate-50 transition-[background-color] duration-150"
          >
            <RotateCcw className="w-4 h-4 rotate-180" strokeWidth={1.6} />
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
          {/* Warning disclaimer */}
          <div className="rounded-[18px] bg-[#FDFBF7] border border-[rgba(31,27,22,0.08)] p-5 sm:p-6 shadow-sm">
            <div className="flex items-center gap-3 mb-4">
              <AlertCircle className="w-5 h-5 text-[#DC2626]" strokeWidth={1.6} />
              <h2 className="text-[15px] font-bold text-[#1F1B16]">{t.title}</h2>
            </div>
            <p className="text-[13px] text-slate-600 leading-[1.6]">
              {t.subtitle2}
            </p>
          </div>

          {/* Evidence Vault Title */}
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-[18px] font-bold text-[#1F1B16]">{t.title2}</h2>
              <p className="text-[13px] text-slate-600">{t.subtitle}</p>
            </div>
            <button
              type="button"
              onClick={() => setSubmitted(!submitted)}
              className="h-11 px-6 rounded-[10px] bg-[#0E4D52] text-white font-medium text-[13.5px] hover:bg-[#09363A] transition-[background-color] duration-150"
            >
              {submitted ? "Close Form" : t.addEvidence}
            </button>
          </div>

          {/* Evidence List */}
          {loading ? (
            <div className="flex flex-col items-center justify-center py-20">
              <RotateCcw className="w-8 h-8 animate-spin text-[#0E4D52]" strokeWidth={1.5} />
              <p className="text-[13px] text-slate-600 mt-2">Loading evidence vault...</p>
            </div>
          ) : evidence.length === 0 ? (
            <div className="rounded-[18px] bg-[#FFFFFF] border border-[rgba(31,27,22,0.08)] p-8 text-center shadow-sm">
              <AlertCircle className="w-10 h-10 text-slate-400 mx-auto mb-4" strokeWidth={1.6} />
              <h3 className="text-[16px] font-bold text-[#1F1B16] mb-2">{t.empty}</h3>
              <p className="text-[13px] text-[#5E554A]">{t.emptySub}</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {evidence.map((item) => (
                <div key={item.id} className="rounded-[14px] bg-[#FFFFFF] border border-[rgba(31,27,22,0.08)] p-5 shadow-sm">
                  <div className="flex items-start justify-between gap-3 mb-3">
                    <div>
                      <h3 className="text-[15px] font-bold text-[#1F1B16]">{item.title}</h3>
                      <p className="text-[11px] text-slate-500 font-mono">{item.file_name || item.id}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDelete(item.id)}
                      className="text-[#DC2626] hover:text-[#B8332A] hover:bg-[#FDECEC] p-2 rounded-[6px] transition-[background-color] duration-150"
                    >
                      <Delete className="w-4 h-4" strokeWidth={1.6} />
                    </button>
                  </div>
                  <p className="text-[12px] text-slate-600 mb-3">{item.description || "No description"}</p>
                  <div className="flex items-center justify-between text-[11px] text-slate-500">
                    <div>
                      <p className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                        Type
                      </p>
                      <p className="text-[11px] text-slate-600 font-mono">{item.evidence_type}</p>
                    </div>
                    <div>
                      <p className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                        Recorded
                      </p>
                      <p className="text-[11px] text-slate-600 font-mono">
                        {new Date(item.recorded_at).toLocaleString()}
                      </p>
                    </div>
                    <div>
                      <p className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                        Encrypted
                      </p>
                      <p className="text-[11px] text-[#15803D] font-mono">{item.encrypted ? "Yes" : "No"}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>

      {/* Evidence Form */}
      {submitted && (
        <div className="min-h-screen bg-[#EDF6FA] text-[#0F172A]">
          <header className="sticky top-0 z-20 border-b border-white/60 bg-white/80 backdrop-blur-sm px-4 sm:px-6 py-3.5">
            <div className="max-w-[1200px] mx-auto flex items-center justify-between">
              <button
                type="button"
                onClick={() => setSubmitted(false)}
                className="h-9 w-9 rounded-xl border border-slate-200 text-slate-700 flex items-center justify-center hover:bg-slate-50 transition-[background-color] duration-150"
              >
                <RotateCcw className="w-4 h-4 rotate-180" strokeWidth={1.6} />
              </button>
              <span className="font-semibold text-[16px] tracking-tight">
                Collect Evidence
              </span>
            </div>
          </header>

          <main className="flex-1 overflow-y-auto px-4 sm:px-6 py-6">
            <div className="max-w-[1200px] mx-auto space-y-6">
              <div className="rounded-[18px] bg-[#FFFFFF] border border-[rgba(31,27,22,0.08)] p-5 sm:p-6 shadow-sm">
                <div className="flex items-center gap-2 mb-4">
                  <Plus className="w-5 h-5 text-[#0E4D52]" strokeWidth={1.6} />
                  <h1 className="text-[20px] font-bold text-[#1F1B16]">Collect Evidence</h1>
                </div>
                <p className="text-[13px] text-[#5E554A] mb-6">
                  Collect audio, video, or photo evidence securely with explicit consent.
                </p>

                <form onSubmit={handleSubmit} className="space-y-5">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="text-[12px] font-semibold text-slate-500 uppercase tracking-wider">
                        Type
                      </label>
                      <select
                        value={formData.type}
                        onChange={(e) => setFormData({ ...formData, type: e.target.value as any })}
                        className="w-full h-10 bg-[#FAF7F2] border border-[rgba(31,27,22,0.14)] rounded-[8px] px-3 text-[13px] focus:outline-none focus:border-[#0E4D52]"
                      >
                        <option value="photo">Photo</option>
                        <option value="video">Video</option>
                        <option value="audio">Audio</option>
                      </select>
                    </div>
                    <div className="space-y-2">
                      <label className="text-[12px] font-semibold text-slate-500 uppercase tracking-wider">
                        Title
                      </label>
                      <input
                        type="text"
                        value={formData.title}
                        onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                        placeholder={t.titlePlaceholder}
                        className="w-full h-10 bg-[#FAF7F2] border border-[rgba(31,27,22,0.14)] rounded-[8px] px-3 text-[13px] focus:outline-none focus:border-[#0E4D52]"
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label className="text-[12px] font-semibold text-slate-500 uppercase tracking-wider">
                      Description
                    </label>
                    <textarea
                      value={formData.description || ""}
                      onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                      placeholder={t.descriptionPlaceholder}
                      rows={4}
                      className="w-full h-32 bg-[#FAF7F2] border border-[rgba(31,27,22,0.14)] rounded-[8px] px-3 text-[13px] focus:outline-none focus:border-[#0E4D52]"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[12px] font-semibold text-slate-500 uppercase tracking-wider">
                      File
                    </label>
                    <input
                      type="text"
                      value={formData.file_path}
                      onChange={(e) => setFormData({ ...formData, file_path: e.target.value })}
                      placeholder={t.filePlaceholder}
                      className="w-full h-10 bg-[#FAF7F2] border border-[rgba(31,27,22,0.14)] rounded-[8px] px-3 text-[13px] focus:outline-none focus:border-[#0E4D52]"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[12px] font-semibold text-slate-500 uppercase tracking-wider">
                      Recording Timestamp
                    </label>
                    <input
                      type="datetime-local"
                      value={formData.recorded_at}
                      onChange={(e) => setFormData({ ...formData, recorded_at: e.target.value })}
                      className="w-full h-10 bg-[#FAF7F2] border border-[rgba(31,27,22,0.14)] rounded-[8px] px-3 text-[13px] focus:outline-none focus:border-[#0E4D52]"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[12px] font-semibold text-slate-500 uppercase tracking-wider">
                      Consent
                    </label>
                    <div className="flex items-start gap-3">
                      <input
                        type="checkbox"
                        checked={formData.consent_given}
                        onChange={(e) => setFormData({ ...formData, consent_given: e.target.checked })}
                        className="w-4 h-4 rounded text-[#0E4D52] border-[rgba(31,27,22,0.2)] focus:ring-[#0E4D52]"
                      />
                      <label className="text-[13px] text-slate-600">{t.consentLabel}</label>
                    </div>
                    <div className="space-y-2">
                      <label className="text-[12px] font-semibold text-slate-500 uppercase tracking-wider">
                        Consent Note
                      </label>
                      <input
                        type="text"
                        value={formData.consent_note || ""}
                        onChange={(e) => setFormData({ ...formData, consent_note: e.target.value })}
                        placeholder={t.consentNotePlaceholder}
                        className="w-full h-10 bg-[#FAF7F2] border border-[rgba(31,27,22,0.14)] rounded-[8px] px-3 text-[13px] focus:outline-none focus:border-[#0E4D52]"
                      />
                    </div>
                    <button
                      type="submit"
                      disabled={loading}
                      className="w-full h-11 rounded-[10px] bg-[#0E4D52] text-white font-medium text-[13.5px] hover:bg-[#09363A] disabled:opacity-50 transition-[background-color] duration-150 shadow-[0_4px_12px_rgba(14,77,82,0.2)]"
                    >
                      {loading ? t.submitting : t.submit}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </main>
        </div>
      )}
    </div>
  );
}