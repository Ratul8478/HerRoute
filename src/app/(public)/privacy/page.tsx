import Link from "next/link";
import { ArrowLeft, Shield } from "lucide-react";
import { BrandMark } from "@/components/layout/BrandMark";

export default function PrivacyNoticePage() {
  return (
    <div className="min-h-screen bg-[#F5EFE6] text-[#1F1B16]">
      <header className="border-b border-white/12 bg-[#0E4D52] text-[#FDFBF7]">
        <div className="max-w-[960px] mx-auto px-4 sm:px-8 h-16 flex items-center justify-between">
          <BrandMark href="/" size="sm" variant="onDark" />
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-[13.5px] font-medium text-[#D7F2EE] hover:text-[#FFFFFF]"
          >
            <ArrowLeft className="w-4 h-4" strokeWidth={1.5} />
            <span>Back to atlas</span>
          </Link>
        </div>
      </header>

      <main className="max-w-[760px] mx-auto px-4 sm:px-8 py-12 space-y-6">
        <div className="inline-flex items-center gap-2 text-[12px] font-mono text-[#0E4D52] bg-[#E6F4F4] border border-[#0F6D72]/25 px-3 py-1 rounded-[6px]">
          <Shield className="w-3.5 h-3.5" strokeWidth={1.6} />
          <span>India DPDP Act, 2023 compliance</span>
        </div>

        <h1 className="font-display text-[36px] leading-[1.12] tracking-[-0.02em] text-[#09363A]">
          DPDP privacy notice
        </h1>

        <div className="rounded-[16px] bg-[#FFFFFF] border border-[rgba(31,27,22,0.1)] border-t-[3px] border-t-[#0F6D72] p-6 sm:p-8 space-y-5 text-[14.5px] leading-[1.65] text-[#5E554A] shadow-[0_2px_8px_rgba(14,77,82,0.06)]">
          <p>
            HerRoute processes only the traveler details required to operate scheduled safety check-ins, trusted contact alerts, and voluntary emergency medical passes under the Digital Personal Data Protection Act, 2023.
          </p>
          <p>
            Phone numbers used for pseudonymized contact verification are protected via salted cryptographic hashing (<span className="font-mono text-[13px] text-[#0E4D52] bg-[#E6F4F4] px-1.5 py-0.5 rounded">HMAC-SHA256</span>), session cookies are signed server-side, and shareable trip or medical links use high-entropy revocable tokens.
          </p>
          <p>
            You can update or permanently delete your account, check-in history, and medical pass data at any time from your{" "}
            <Link href="/profile" className="text-[#B8332A] font-medium hover:underline">
              Account settings
            </Link>
            .
          </p>
        </div>
      </main>
    </div>
  );
}
