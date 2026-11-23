"use client";

import React, { useState, useEffect } from "react";
import type { Trip } from "../types";
import { X, Share2, Copy, Check, ShieldCheck, HeartHandshake } from "lucide-react";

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
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // Fallback
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="share-trip-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in"
    >
      <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-slate-200">
        <div className="flex items-center justify-between pb-4 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <span className="p-2 rounded-xl bg-rose-50 text-terracotta">
              <Share2 className="w-5 h-5" />
            </span>
            <div>
              <h2 id="share-trip-modal-title" className="text-lg font-bold text-slate-900">
                Share Trip Itinerary
              </h2>
              <p className="text-xs text-slate-500">For Parents, Partner & Trusted Loved Ones</p>
            </div>
          </div>

          <button
            onClick={onClose}
            type="button"
            aria-label="Close modal"
            className="text-slate-400 hover:text-slate-600 p-1 rounded-full transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-4 my-5">
          <p className="text-xs text-slate-600 leading-relaxed">
            Anyone with this secure link can view your itinerary, current trip status, and local emergency helplines. <strong>No login or app install required</strong> for your loved ones.
          </p>

          {/* Share Link Box */}
          <div className="flex items-center gap-2 p-2 rounded-2xl bg-slate-50 border border-slate-200">
            <input
              type="text"
              readOnly
              value={shareUrl}
              className="flex-1 bg-transparent px-2 text-xs font-mono text-slate-700 outline-none truncate"
            />
            <button
              onClick={handleCopy}
              type="button"
              className="px-3.5 py-2 rounded-xl bg-terracotta hover:bg-terracotta-dark text-white text-xs font-bold transition flex items-center gap-1.5 shadow-sm"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5" />
                  <span>Copied!</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>Copy Link</span>
                </>
              )}
            </button>
          </div>

          {/* Privacy & Safety Guarantee */}
          <div className="bg-sand-light/50 border border-sand rounded-2xl p-4 space-y-2">
            <div className="flex items-center gap-2 text-xs font-bold text-slate-800">
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
              <span>Privacy & Safety Safeguards</span>
            </div>
            <ul className="text-xs text-slate-600 space-y-1 list-disc pl-4">
              <li>Read-only access: Viewers cannot modify your itinerary or check-in timer.</li>
              <li>No personal identifiers: Only your display name and itinerary are shown.</li>
              <li>Instant Revocation: You can delete the trip anytime to immediately break the link.</li>
            </ul>
          </div>
        </div>

        <div className="pt-3 border-t border-slate-100 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2.5 rounded-xl text-xs font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 transition-colors"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
}
