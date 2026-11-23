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
    // Log error to monitoring if configured
    console.error("HerRoute Application Error:", error);
  }, [error]);

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4 bg-[#090D16] text-white text-center">
      <div className="w-16 h-16 rounded-2xl bg-amber-950/50 border border-amber-800/40 flex items-center justify-center mb-6 text-amber-500">
        <AlertOctagon className="w-8 h-8" />
      </div>
      <h1 className="text-2xl font-bold mb-2">Something Went Wrong</h1>
      <p className="text-sm text-gray-400 max-w-sm mb-6">
        An unexpected error occurred while loading this view. Your saved emergency data and check-ins remain secure.
      </p>
      <button
        onClick={() => reset()}
        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gray-800 hover:bg-gray-700 border border-gray-700 text-white text-sm font-semibold transition cursor-pointer"
      >
        <RotateCcw className="w-4 h-4" /> Try Again
      </button>
    </div>
  );
}
