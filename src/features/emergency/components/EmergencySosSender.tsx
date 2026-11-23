"use client";

import { useState } from "react";
import { Navigation, MapPin, Send, MessageSquare, Copy, Check, AlertOctagon, RefreshCw } from "lucide-react";
import { generateSosMessageAction } from "../actions";
import type { SosMessageData } from "../types";

export function EmergencySosSender() {
  const [loadingLocation, setLoadingLocation] = useState(false);
  const [coordinates, setCoordinates] = useState<{ lat: number; lng: number; accuracy?: number } | null>(null);
  const [sosData, setSosData] = useState<SosMessageData | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [customNote, setCustomNote] = useState("");

  const detectLocationAndGenerate = () => {
    if (!navigator.geolocation) {
      setErrorMsg("Geolocation is not supported by your browser. Please dial 112 directly.");
      return;
    }

    setLoadingLocation(true);
    setErrorMsg(null);

    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const lat = pos.coords.latitude;
        const lng = pos.coords.longitude;
        const accuracy = pos.coords.accuracy;

        setCoordinates({ lat, lng, accuracy });

        const res = await generateSosMessageAction({
          latitude: lat,
          longitude: lng,
          accuracyMeters: accuracy,
          customNote: customNote || undefined,
        });

        setLoadingLocation(false);
        if (res.success) {
          setSosData(res.data);
        } else {
          setErrorMsg(res.error.message);
        }
      },
      (err) => {
        setLoadingLocation(false);
        // Fallback to approximate default coordinates if permission denied or error
        setErrorMsg("Unable to retrieve exact GPS location. Dial 112 directly or provide location manually.");
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 30000,
      }
    );
  };

  const handleCopyAlert = () => {
    if (!sosData) return;
    navigator.clipboard.writeText(sosData.formattedSmsText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="rounded-2xl border border-red-900/60 bg-gradient-to-br from-[#1c0d12] via-gray-900 to-[#120a10] p-5 shadow-2xl relative overflow-hidden">
      <div className="absolute top-0 right-0 -mr-10 -mt-10 w-44 h-44 bg-rose-600/10 rounded-full blur-3xl pointer-events-none" />

      <div className="flex items-center gap-2.5 mb-3">
        <span className="w-8 h-8 rounded-lg bg-red-600/20 border border-red-500/40 flex items-center justify-center text-red-400">
          <AlertOctagon className="w-4 h-4" />
        </span>
        <div>
          <h3 className="font-bold text-white text-base">
            Instant SOS Location Dispatch
          </h3>
          <p className="text-xs text-rose-300/80">
            Send your live GPS coordinates & distress message to trusted contacts in 1 tap
          </p>
        </div>
      </div>

      {errorMsg && (
        <div className="mb-4 p-3 rounded-xl bg-red-950/60 border border-red-800 text-xs text-red-200">
          {errorMsg}
        </div>
      )}

      {/* Action / Trigger State */}
      {!sosData ? (
        <div className="space-y-3">
          <div className="p-3.5 rounded-xl bg-gray-900/80 border border-gray-800 text-xs text-gray-300 leading-relaxed">
            When you tap below, HerRoute uses your phone&apos;s GPS to build an instant emergency message with a Google Maps pin ready to send via SMS or WhatsApp to your family or emergency contacts.
          </div>

          <div className="flex items-center gap-2">
            <input
              type="text"
              value={customNote}
              onChange={(e) => setCustomNote(e.target.value)}
              placeholder="Optional: What is happening? (e.g. Cab driver took wrong turn)"
              maxLength={140}
              className="flex-1 bg-gray-950 border border-gray-800 rounded-xl px-3 py-2 text-xs text-gray-200 placeholder-gray-500 focus:outline-none focus:border-rose-500"
            />
          </div>

          <button
            onClick={detectLocationAndGenerate}
            disabled={loadingLocation}
            className="w-full flex items-center justify-center gap-2 py-3.5 px-4 rounded-xl bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-500 hover:to-rose-500 text-white font-bold text-sm shadow-lg shadow-rose-950 transition cursor-pointer disabled:opacity-50"
          >
            {loadingLocation ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin" />
                <span>Detecting Live GPS Location...</span>
              </>
            ) : (
              <>
                <Navigation className="w-4 h-4 fill-current" />
                <span>Detect GPS & Prepare Emergency Alert</span>
              </>
            )}
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="p-3.5 rounded-xl bg-gray-950 border border-rose-900/40 text-xs">
            <div className="flex items-center justify-between text-gray-400 mb-1.5 font-medium">
              <span className="flex items-center gap-1 text-emerald-400">
                <MapPin className="w-3.5 h-3.5" />
                GPS Locked: {coordinates?.lat.toFixed(5)}, {coordinates?.lng.toFixed(5)}
              </span>
              {coordinates?.accuracy && (
                <span className="text-gray-500 text-[11px]">
                  Accuracy: ±{Math.round(coordinates.accuracy)}m
                </span>
              )}
            </div>
            <pre className="text-gray-200 font-mono text-[11px] whitespace-pre-wrap leading-relaxed bg-black/40 p-2.5 rounded-lg border border-gray-900">
              {sosData.formattedSmsText}
            </pre>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <a
              href={sosData.whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs transition shadow-md shadow-emerald-950"
            >
              <Send className="w-3.5 h-3.5" />
              <span>Send WhatsApp</span>
            </a>

            <a
              href={sosData.smsUri}
              className="flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl bg-sky-600 hover:bg-sky-500 text-white font-semibold text-xs transition shadow-md shadow-sky-950"
            >
              <MessageSquare className="w-3.5 h-3.5" />
              <span>Send SMS</span>
            </a>

            <button
              onClick={handleCopyAlert}
              className="flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl bg-gray-800 hover:bg-gray-700 text-gray-200 font-semibold text-xs border border-gray-700 transition cursor-pointer"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                  <span className="text-emerald-400">Copied!</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>Copy Text</span>
                </>
              )}
            </button>
          </div>

          <div className="flex justify-end">
            <button
              onClick={detectLocationAndGenerate}
              className="text-[11px] text-rose-400 hover:text-rose-300 flex items-center gap-1 transition cursor-pointer"
            >
              <RefreshCw className="w-3 h-3" />
              <span>Update GPS coordinates</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
