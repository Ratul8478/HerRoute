"use client";

import { useEffect } from "react";
import { AlertOctagon, RotateCcw } from "lucide-react";

export default function ErrorBoundary({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("HerRoute Application Error:", error);
  }, [error]);

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-6 bg-[#F5EFE6] text-[#1F1B16]">
      <div className="w-full max-w-md rounded-[16px] bg-[#FFFFFF] border border-[rgba(31,27,22,0.09)] border-t-[3px] border-t-[#B8332A] p-8 text-center shadow-[0_8px_24px_rgba(31,27,22,0.06)]">
        <div className="w-12 h-12 rounded-[12px] bg-[#FDECEC] border border-[#D9382E]/25 flex items-center justify-center mx-auto mb-5 text-[#B8332A]">
          <AlertOctagon className="w-5 h-5" strokeWidth={1.6} />
        </div>
        <h1 className="font-display text-[28px] font-normal tracking-[-0.02em] mb-2">
          Unable to load this view
        </h1>
        <p className="text-[14px] text-[#5E554A] mb-6 leading-[1.6]">
          An unexpected error interrupted rendering. Your saved emergency contacts and check-ins remain intact.
        </p>
        <button
          onClick={() => reset()}
          className="inline-flex items-center gap-2 h-10 px-5 rounded-[8px] bg-[#0E4D52] hover:bg-[#09363A] text-[#FFFFFF] text-[14px] font-medium transition-[background-color] duration-150 cursor-pointer"
        >
          <RotateCcw className="w-4 h-4" strokeWidth={1.5} />
          <span>Try again</span>
        </button>
      </div>
    </div>
  );
}
