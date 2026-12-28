"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { Download, ShieldCheck, Quote, CheckCircle2 } from "lucide-react";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

const TRAVELER_NOTES = [
  {
    quote:
      "Checking the Jaipur corridor lighting notes and sharing a live GPS link with my sister made my late-night train arrival stress-free.",
    author: "Ananya R.",
    route: "Delhi → Jaipur (Rail & Cab)",
  },
  {
    quote:
      "Having 112, 1090, and my medical blood group QR ready offline on my phone lockscreen is something I use on every solo work trip.",
    author: "Meera K.",
    route: "Bengaluru → Kochi (Night Bus)",
  },
  {
    quote:
      "The hotel room security checklist caught a broken balcony latch in Udaipur before I unpacked. Practical and zero fluff.",
    author: "Rhea S.",
    route: "Mumbai → Udaipur (Solo Stay)",
  },
];

export function LandingTrustAndInstall() {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [installed, setInstalled] = useState(false);
  const [showManualHint, setShowManualHint] = useState(false);

  useEffect(() => {
    const handler = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };
    window.addEventListener("beforeinstallprompt", handler);
    return () => window.removeEventListener("beforeinstallprompt", handler);
  }, []);

  const handleInstall = async () => {
    if (deferredPrompt) {
      await deferredPrompt.prompt();
      const choice = await deferredPrompt.userChoice;
      if (choice.outcome === "accepted") {
        setInstalled(true);
      }
      setDeferredPrompt(null);
    } else {
      setShowManualHint((prev) => !prev);
    }
  };

  return (
    <section className="py-12 sm:py-16 border-t border-[rgba(14,77,82,0.12)] bg-[#FAF5EC]">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-8 space-y-10">
        {/* Field Reports / Social Proof */}
        <div>
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
            <div>
              <span className="inline-block font-mono text-[12px] font-medium text-[#0E4D52] bg-[#E6F4F4] border border-[#0F6D72]/25 px-2.5 py-1 rounded-[6px] mb-2">
                Solo traveler field notes
              </span>
              <h2 className="font-display text-[28px] sm:text-[34px] font-normal leading-[1.14] tracking-[-0.02em] text-[#09363A]">
                Built for real Indian rail, metro, and highway corridors
              </h2>
            </div>
            <div className="flex items-center gap-2 text-[12.5px] font-mono text-[#115E31] bg-[#E7F7EE] border border-[#15803D]/25 px-3 py-1.5 rounded-[8px] shrink-0">
              <ShieldCheck className="w-4 h-4 text-[#15803D]" strokeWidth={1.6} />
              <span>DPDP 2023 Compliant · Zero Ad Tracking</span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {TRAVELER_NOTES.map((item) => (
              <article
                key={item.author}
                className="p-5 rounded-[14px] bg-[#FFFFFF] border border-[rgba(31,27,22,0.1)] shadow-[0_2px_6px_rgba(14,77,82,0.04)] flex flex-col justify-between gap-4"
              >
                <div>
                  <Quote className="w-4 h-4 text-[#D97706] mb-2.5" strokeWidth={1.6} />
                  <p className="text-[13.5px] leading-[1.6] text-[#3E372F]">{item.quote}</p>
                </div>
                <div className="pt-3 border-t border-[rgba(31,27,22,0.08)] flex items-center justify-between text-[12px]">
                  <span className="font-semibold text-[#1F1B16]">{item.author}</span>
                  <span className="font-mono text-[#0E4D52]">{item.route}</span>
                </div>
              </article>
            ))}
          </div>
        </div>

        {/* PWA Install Banner */}
        <div className="p-6 rounded-[14px] bg-[#FFFFFF] border border-[#0F6D72]/25 shadow-[0_4px_14px_rgba(14,77,82,0.07)] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <Image
              src="/icons/mobile-logo.png"
              alt="HerRoute mobile app icon"
              width={44}
              height={44}
              unoptimized
              className="w-11 h-11 rounded-[12px] shadow-sm shrink-0 object-cover"
            />
            <div>
              <h3 className="text-[16px] font-semibold text-[#1F1B16]">
                Install HerRoute as an offline-ready mobile app
              </h3>
              <p className="text-[13.5px] text-[#5E554A] mt-0.5">
                Access 112/1090 dialers, SMS coordinate links, and saved state dossiers even in low-signal transit zones.
              </p>
              {showManualHint && (
                <p className="text-[12.5px] text-[#0E4D52] bg-[#E6F4F4] px-3 py-1.5 rounded-[7px] mt-2 inline-block">
                  In Chrome/Edge tap the browser menu (⋮) → &ldquo;Install app&rdquo; or on iOS Safari tap Share → &ldquo;Add to Home Screen&rdquo;.
                </p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            {installed ? (
              <span className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#115E31] bg-[#E7F7EE] px-3.5 py-2 rounded-[8px]">
                <CheckCircle2 className="w-4 h-4" strokeWidth={1.6} />
                <span>App installed</span>
              </span>
            ) : (
              <button
                type="button"
                onClick={handleInstall}
                className="h-10 px-4 rounded-[8px] bg-[#0E4D52] hover:bg-[#09363A] text-[#FFFFFF] text-[13.5px] font-medium inline-flex items-center gap-2 transition-[background-color] duration-150 cursor-pointer"
              >
                <Download className="w-4 h-4" strokeWidth={1.6} />
                <span>Install app</span>
              </button>
            )}
            <Link
              href="/offline"
              className="h-10 px-3.5 rounded-[8px] bg-[#F5EFE6] hover:bg-[#EAE1D3] text-[#1F1B16] text-[13px] font-medium inline-flex items-center transition-[background-color] duration-150"
            >
              Offline kit
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
