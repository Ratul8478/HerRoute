"use client";

import { useEffect } from "react";
import Link from "next/link";
import { AlertOctagon, PhoneCall, RotateCcw, WifiOff } from "lucide-react";

export default function ErrorBoundary({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("HerRoute Application Error:", {
      message: error.message,
      digest: error.digest,
    });
  }, [error]);

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-6 text-slate-900">
      <div className="alpine-glass w-full max-w-md rounded-[24px] p-7 sm:p-8 text-center border-t-4 border-t-[#DC2626] space-y-5">
        <div className="w-12 h-12 rounded-2xl bg-[#FEF2F2] border border-[#DC2626]/25 flex items-center justify-center mx-auto text-[#DC2626]">
          <AlertOctagon className="w-6 h-6" strokeWidth={1.7} />
        </div>

        <div>
          <h1 className="font-display text-[26px] font-normal tracking-[-0.02em] text-slate-900">
            Unable to load this view
          </h1>
          <p className="text-[13px] font-semibold text-[#0369A1] mt-1">
            পেজটি লোড হতে সমস্যা হয়েছে — আবার চেষ্টা করুন
          </p>
          <p className="text-[13.5px] text-slate-600 mt-2 leading-relaxed">
            Your saved emergency contacts and check-ins remain safe. Retry below or use offline 112 SOS anytime.
          </p>
          {error.digest && (
            <p className="font-mono text-[11px] text-slate-500 mt-2">
              Ref: {error.digest}
            </p>
          )}
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-2.5">
          <button
            type="button"
            onClick={() => reset()}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 h-10 px-5 rounded-full bg-[#0284C7] hover:bg-[#0369A1] text-white text-[13.5px] font-semibold transition-colors cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" strokeWidth={1.6} />
            <span>Retry / আবার চেষ্টা</span>
          </button>

          <a
            href="tel:112"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 h-10 px-5 rounded-full bg-[#DC2626] hover:bg-[#B91C1C] text-white text-[13.5px] font-semibold transition-colors"
          >
            <PhoneCall className="w-4 h-4" strokeWidth={1.6} />
            <span>112 SOS</span>
          </a>
        </div>

        <Link
          href="/offline"
          className="inline-flex items-center gap-1.5 text-[12.5px] font-medium text-[#0E4D52] hover:underline"
        >
          <WifiOff className="w-3.5 h-3.5" />
          <span>Open Offline Emergency Mode</span>
        </Link>
      </div>
    </div>
  );
}
