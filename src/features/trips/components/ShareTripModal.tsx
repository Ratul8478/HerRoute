"use client";

import React, { useState, useEffect } from "react";
import type { Trip } from "../types";
import { X, Share2, Copy, Check, ShieldCheck } from "lucide-react";

interface ShareTripModalProps {
  isOpen: boolean;
  trip: Trip | null;
  onClose: () => void;
}

export function ShareTripModal({ isOpen, trip, onClose }: ShareTripModalProps) {
  const [copied, setCopied] = useState(false);
  const [shareUrl, setShareUrl] = useState("");

  useEffect(() => {
    if (trip && typeof window !== "undefined") {
      setShareUrl(`${window.location.origin}/share/${trip.shareToken}`);
    }
  }, [trip]);

  if (!isOpen || !trip) return null;

  const handleCopy = async () => {
    if (!shareUrl) return;
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback ignored if clipboard blocked
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#1F1B16]/45 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="share-trip-modal-title"
    >
      <div className="bg-[#FFFFFF] border border-[rgba(31,27,22,0.12)] border-t-[3px] border-t-[#D97706] rounded-[16px] w-full max-w-md max-h-[calc(100dvh-2rem)] overflow-y-auto shadow-[0_20px_50px_-16px_rgba(31,27,22,0.24)] overflow-x-hidden">
        <div className="px-6 py-4 border-b border-[#D97706]/20 flex items-center justify-between bg-[#FEF3DC]/70">
          <div className="flex items-center gap-2.5">
            <span className="w-8 h-8 rounded-[8px] bg-[#FEF3DC] border border-[#D97706]/25 flex items-center justify-center text-[#B45309]">
              <Share2 className="w-4 h-4" strokeWidth={1.6} />
            </span>
            <div>
              <h2
                id="share-trip-modal-title"
                className="text-base font-semibold text-[#1F1B16]"
              >
                Share live itinerary
              </h2>
              <p className="text-xs text-[#92400E]">
                Read-only pass for trusted family
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="w-8 h-8 rounded-[8px] flex items-center justify-center text-[#6E655A] hover:text-[#1F1B16] hover:bg-[#FFFFFF] transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" strokeWidth={1.5} />
          </button>
        </div>

        <div className="p-6 space-y-5">
          <p className="text-sm text-[#5E554A] leading-relaxed">
            Anyone with this link can view stops, transit windows, and active check-in status for{" "}
            <strong className="font-semibold text-[#1F1B16]">{trip.title}</strong> without signing in.
          </p>

          <div>
            <label
              htmlFor="share-trip-url"
              className="block text-[13px] font-semibold text-[#1F1B16] mb-1.5"
            >
              Read-only share link
            </label>
            <div className="flex items-center gap-2">
              <input
                id="share-trip-url"
                type="text"
                readOnly
                value={shareUrl}
                className="flex-1 px-3 py-2 rounded-[8px] border border-[rgba(31,27,22,0.14)] bg-[#FAF7F2] text-[#1F1B16] text-xs font-mono select-all focus:outline-none focus:border-[#0E4D52]"
              />
              <button
                type="button"
                onClick={handleCopy}
                className="px-3.5 py-2 rounded-[8px] bg-[#D97706] hover:bg-[#B45309] text-[#FFFFFF] text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer shrink-0"
              >
                {copied ? (
                  <>
                    <Check className="w-3.5 h-3.5" strokeWidth={1.75} />
                    <span>Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" strokeWidth={1.5} />
                    <span>Copy</span>
                  </>
                )}
              </button>
            </div>
          </div>

          <div className="p-4 rounded-[12px] bg-[#E7F7EE] border border-[#15803D]/25 space-y-2">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#115E31]">
              <ShieldCheck className="w-4 h-4 text-[#15803D]" strokeWidth={1.6} />
              <span>Privacy safeguards on shared links</span>
            </div>
            <ul className="text-xs text-[#14532D] space-y-1 pl-6 list-disc">
              <li>Personal email and account credentials stay hidden</li>
              <li>Unauthenticated viewers cannot edit stops or contacts</li>
              <li>Helpline shortcuts (<span className="font-mono font-semibold">112</span> / <span className="font-mono font-semibold">1091</span>) stay one tap away</li>
            </ul>
          </div>

          <div className="flex justify-end pt-1">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-[8px] bg-[#0E4D52] hover:bg-[#09363A] text-[#FFFFFF] text-sm font-medium transition-colors cursor-pointer"
            >
              Done
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
