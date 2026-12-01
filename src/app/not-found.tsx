import Link from "next/link";
import { AlertCircle, Home, PhoneCall } from "lucide-react";

export default function NotFound() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-6 bg-[#F5EFE6] text-[#1F1B16]">
      <div className="w-full max-w-md rounded-[16px] bg-[#FFFFFF] border border-[rgba(31,27,22,0.09)] border-t-[3px] border-t-[#D97706] p-8 text-center shadow-[0_8px_24px_rgba(31,27,22,0.06)]">
        <div className="w-12 h-12 rounded-[12px] bg-[#FEF3DC] border border-[#D97706]/25 flex items-center justify-center mx-auto mb-5 text-[#B45309]">
          <AlertCircle className="w-5 h-5" strokeWidth={1.6} />
        </div>
        <h1 className="font-display text-[32px] font-normal tracking-[-0.02em] mb-2">
          Page not found
        </h1>
        <p className="text-[14px] text-[#5E554A] mb-6 leading-[1.6]">
          The travel safety page or route you requested does not exist or has moved.
        </p>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
          <Link
            href="/"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 h-10 px-5 rounded-[8px] bg-[#0E4D52] hover:bg-[#09363A] text-[#FFFFFF] text-[14px] font-medium transition-[background-color] duration-150"
          >
            <Home className="w-4 h-4" strokeWidth={1.5} />
            <span>Return to HerRoute</span>
          </Link>
          <Link
            href="/emergency"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 h-10 px-4 rounded-[8px] bg-[#FDECEC] hover:bg-[#FAD6D6] border border-[#D9382E]/25 text-[#9B271F] text-[13.5px] font-medium transition-[background-color] duration-150"
          >
            <PhoneCall className="w-4 h-4" strokeWidth={1.5} />
            <span>112 Helpline</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
