import type { Metadata } from "next";
import Link from "next/link";
import { BrandMark } from "@/components/layout/BrandMark";
import { MapPin, Navigation, PhoneCall, Clock, ExternalLink, Shield } from "lucide-react";

export const metadata: Metadata = {
  title: "Live Journey Share — HerRoute",
  description: "Trusted contact live GPS coordinate snapshot shared via HerRoute.",
};

interface LiveSharePageProps {
  searchParams: Promise<{
    lat?: string;
    lng?: string;
    dest?: string;
    speed?: string;
    ts?: string;
    name?: string;
  }>;
}

export default async function LiveSharePage({ searchParams }: LiveSharePageProps) {
  const params = await searchParams;
  const latNum = params.lat ? Number(params.lat) : NaN;
  const lngNum = params.lng ? Number(params.lng) : NaN;
  const hasCoords = Number.isFinite(latNum) && Number.isFinite(lngNum);
  const travelerName = params.name?.slice(0, 60) || "HerRoute Traveler";
  const destination = params.dest?.slice(0, 120) || "Active transit route";
  const speed = params.speed ? `${params.speed} km/h` : "Live";
  const sharedAt = params.ts
    ? new Date(Number(params.ts) || params.ts).toLocaleString("en-IN")
    : "Just now";

  const mapsHref = hasCoords
    ? `https://maps.google.com/?q=${latNum.toFixed(6)},${lngNum.toFixed(6)}`
    : "https://maps.google.com";

  return (
    <div className="min-h-screen bg-[#F5EFE6] text-[#1F1B16] pb-14">
      <header className="bg-[#0E4D52] border-b border-[#09363A] px-4 py-4">
        <div className="max-w-2xl mx-auto flex flex-wrap items-center justify-between gap-3">
          <BrandMark href="/" size="md" variant="onDark" />
          <span className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-[#115E31] bg-[#E7F7EE] px-3 py-1 rounded-full">
            <span className="w-2 h-2 rounded-full bg-[#15803D]" aria-hidden="true" />
            Live Journey Share
          </span>
        </div>
      </header>

      <main className="max-w-2xl mx-auto px-4 pt-8 space-y-5">
        <section className="bg-[#FFFFFF] rounded-[16px] border border-[rgba(31,27,22,0.1)] border-t-[3px] border-t-[#0E4D52] p-6 shadow-[0_4px_14px_rgba(14,77,82,0.06)] space-y-5">
          <div className="flex items-start justify-between gap-3 pb-4 border-b border-[rgba(31,27,22,0.08)]">
            <div>
              <p className="text-[12px] font-semibold text-[#0E4D52] flex items-center gap-1.5">
                <Navigation className="w-3.5 h-3.5" strokeWidth={1.6} />
                <span>{travelerName} shared a live transit check-in</span>
              </p>
              <h1 className="font-display text-[24px] sm:text-[28px] text-[#1F1B16] mt-1 leading-tight">
                En route to {destination}
              </h1>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="p-3.5 rounded-[10px] bg-[#E6F4F4] border border-[#0F6D72]/20">
              <div className="text-[11.5px] font-medium text-[#0E4D52] flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5" strokeWidth={1.6} />
                <span>Coordinates</span>
              </div>
              <div className="font-mono text-[13px] font-semibold text-[#1F1B16] mt-1 tabular-nums">
                {hasCoords ? `${latNum.toFixed(5)}, ${lngNum.toFixed(5)}` : "Awaiting GPS fix"}
              </div>
            </div>

            <div className="p-3.5 rounded-[10px] bg-[#FEF3DC] border border-[#D97706]/25">
              <div className="text-[11.5px] font-medium text-[#92400E]">Ground speed</div>
              <div className="font-mono text-[14px] font-semibold text-[#1F1B16] mt-1 tabular-nums">
                {speed}
              </div>
            </div>

            <div className="p-3.5 rounded-[10px] bg-[#FAF7F2] border border-[rgba(31,27,22,0.1)]">
              <div className="text-[11.5px] font-medium text-[#5E554A] flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5" strokeWidth={1.6} />
                <span>Timestamp</span>
              </div>
              <div className="font-mono text-[12px] font-medium text-[#1F1B16] mt-1">
                {sharedAt}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <a
              href={mapsHref}
              target="_blank"
              rel="noopener noreferrer"
              className="h-10 px-4 rounded-[8px] bg-[#0E4D52] hover:bg-[#09363A] text-[#FFFFFF] text-[13.5px] font-medium inline-flex items-center gap-2 transition-[background-color] duration-150"
            >
              <ExternalLink className="w-4 h-4" strokeWidth={1.6} />
              <span>Open exact pin in Google Maps</span>
            </a>

            <a
              href="tel:112"
              className="h-10 px-4 rounded-[8px] bg-[#B8332A] hover:bg-[#9B271F] text-[#FFFFFF] text-[13.5px] font-mono font-medium inline-flex items-center gap-2 transition-[background-color] duration-150"
            >
              <PhoneCall className="w-4 h-4" strokeWidth={1.6} />
              <span>Call 112 Emergency</span>
            </a>
          </div>
        </section>

        <div className="p-4 rounded-[12px] bg-[#FFFFFF] border border-[rgba(31,27,22,0.09)] flex items-center justify-between gap-3 text-[13px] text-[#5E554A]">
          <div className="flex items-center gap-2">
            <Shield className="w-4 h-4 text-[#0E4D52] shrink-0" strokeWidth={1.6} />
            <span>Powered by HerRoute India solo travel safety network.</span>
          </div>
          <Link href="/" className="font-semibold text-[#0E4D52] hover:text-[#D97706] shrink-0">
            Explore HerRoute
          </Link>
        </div>
      </main>
    </div>
  );
}
