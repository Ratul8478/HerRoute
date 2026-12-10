"use client";

import { useState } from "react";
import { Navigation, MapPin, Send, MessageSquare, Copy, Check, AlertOctagon, RefreshCw, Camera, Download } from "lucide-react";
import { generateSosMessageAction } from "../actions";
import { buildClientSosMessage } from "@/lib/offline/sos";
import { getVaultSnapshot, saveLastKnownGpsToVault } from "@/lib/offline/vault";
import type { SosMessageData } from "../types";

export function EmergencySosSender() {
  const [loadingLocation, setLoadingLocation] = useState(false);
  const [coordinates, setCoordinates] = useState<{ lat: number; lng: number; accuracy?: number } | null>(null);
  const [sosData, setSosData] = useState<SosMessageData | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [customNote, setCustomNote] = useState("");
  const [evidencePhotoUrl, setEvidencePhotoUrl] = useState<string | null>(null);
  const [capturingEvidence, setCapturingEvidence] = useState(false);

  const captureEvidenceSnapshot = async () => {
    if (typeof navigator === "undefined" || !navigator.mediaDevices?.getUserMedia) {
      setErrorMsg("Camera capture is unavailable on this browser. GPS SOS still works normally.");
      return;
    }

    setCapturingEvidence(true);
    setErrorMsg(null);
    let stream: MediaStream | null = null;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" }, audio: false });
      const video = document.createElement("video");
      video.srcObject = stream;
      video.muted = true;
      await video.play();
      const canvas = document.createElement("canvas");
      canvas.width = video.videoWidth || 640;
      canvas.height = video.videoHeight || 480;
      const ctx = canvas.getContext("2d");
      if (ctx) {
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        setEvidencePhotoUrl(canvas.toDataURL("image/jpeg", 0.85));
      }
    } catch {
      setErrorMsg("Camera permission was denied or unavailable. GPS SOS alert is still ready.");
    } finally {
      if (stream) {
        stream.getTracks().forEach((t) => t.stop());
      }
      setCapturingEvidence(false);
    }
  };

  const detectLocationAndGenerate = () => {
    if (!navigator.geolocation) {
      setErrorMsg("Geolocation is not supported by your browser. Dial 112 directly.");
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
        void saveLastKnownGpsToVault(lat, lng, accuracy);

        const vault = await getVaultSnapshot();
        const recipientPhones = vault.trustedContacts.map((c) => c.phone);

        let resultData: SosMessageData | null = null;
        if (typeof navigator !== "undefined" && navigator.onLine) {
          try {
            const res = await generateSosMessageAction({
              latitude: lat,
              longitude: lng,
              accuracyMeters: accuracy,
              customNote: customNote || undefined,
              recipientPhones: recipientPhones.length > 0 ? recipientPhones : undefined,
            });
            if (res.success) {
              resultData = res.data;
            }
          } catch {
            // Fall back to deterministic client-side SOS builder
          }
        }

        if (!resultData) {
          resultData = buildClientSosMessage({
            latitude: lat,
            longitude: lng,
            accuracyMeters: accuracy,
            customNote: customNote || undefined,
            recipientPhones: recipientPhones.length > 0 ? recipientPhones : undefined,
          });
        }

        setLoadingLocation(false);
        setSosData(resultData);
      },
      () => {
        setLoadingLocation(false);
        setErrorMsg("Unable to acquire exact GPS location. Dial 112 directly or share location manually.");
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 30000,
      }
    );
  };

  const pingBackendTelemetry = () => {
    if (!coordinates) return;
    fetch("/api/telemetry/track", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        latitude: coordinates.lat,
        longitude: coordinates.lng,
        accuracyMeters: coordinates.accuracy,
        source: "sos_dispatch",
      }),
    }).catch(() => {});
  };

  const handleCopyAlert = () => {
    if (!sosData) return;
    navigator.clipboard.writeText(sosData.formattedSmsText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="rounded-[14px] border border-[#B8332A]/25 border-t-[3px] border-t-[#B8332A] bg-[#FFFFFF] p-5 shadow-[0_2px_6px_rgba(184,51,42,0.06)]">
      <div className="flex items-start gap-3 mb-4">
        <span className="w-9 h-9 rounded-[8px] bg-[#FDECEC] border border-[#B8332A]/25 flex items-center justify-center text-[#B8332A] shrink-0 mt-0.5">
          <AlertOctagon className="w-4.5 h-4.5" strokeWidth={1.6} />
        </span>
        <div>
          <h2 className="font-medium text-[#1F1B16] text-[16px]">
            SOS GPS location dispatch
          </h2>
          <p className="text-[13px] text-[#5E554A] mt-0.5">
            Build an emergency SMS or WhatsApp message carrying your live GPS coordinates for trusted contacts
          </p>
        </div>
      </div>

      {errorMsg && (
        <div className="mb-4 p-3 rounded-[8px] bg-[#FDECEC] border border-[#B8332A]/25 text-[13px] text-[#991B1B]">
          {errorMsg}
        </div>
      )}

      {!sosData ? (
        <div className="space-y-3">
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
            <input
              type="text"
              value={customNote}
              onChange={(e) => setCustomNote(e.target.value)}
              placeholder="Optional situation note (e.g. cab vehicle number or route)"
              maxLength={140}
              className="flex-1 h-11 sm:h-10 bg-[#FAF7F2] border border-[rgba(31,27,22,0.14)] rounded-[8px] px-3.5 text-[13.5px] text-[#1F1B16] placeholder-[#6E655A] focus:outline-none focus:bg-[#FFFFFF] focus:border-[#B8332A]"
            />

            <button
              type="button"
              onClick={detectLocationAndGenerate}
              disabled={loadingLocation}
              className="h-11 sm:h-10 px-4 rounded-[8px] bg-[#B8332A] hover:bg-[#9B271F] text-[#FFFFFF] font-medium text-[13.5px] inline-flex items-center justify-center gap-2 transition-[background-color] duration-150 cursor-pointer disabled:opacity-50 shrink-0"
            >
              {loadingLocation ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" strokeWidth={1.5} />
                  <span>Detecting GPS</span>
                </>
              ) : (
                <>
                  <Navigation className="w-4 h-4" strokeWidth={1.5} />
                  <span>Prepare GPS alert</span>
                </>
              )}
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-3.5">
          <div className="p-3.5 rounded-[10px] bg-[#EFE9DF]/70 border border-[rgba(31,27,22,0.08)] text-[13px]">
            <div className="flex items-center justify-between text-[#5E554A] mb-2">
              <span className="flex items-center gap-1.5 font-mono text-[12px] text-[#15803D] tabular-nums">
                <MapPin className="w-3.5 h-3.5" strokeWidth={1.5} />
                GPS locked: {coordinates?.lat.toFixed(5)}, {coordinates?.lng.toFixed(5)}
              </span>
              {coordinates?.accuracy && (
                <span className="font-mono text-[11.5px] text-[#6E655A] tabular-nums">
                  Accuracy ±{Math.round(coordinates.accuracy)}m
                </span>
              )}
            </div>
            <pre className="text-[#1F1B16] font-mono text-[12px] whitespace-pre-wrap leading-[1.55] bg-[#FDFBF7] p-3 rounded-[8px] border border-[rgba(31,27,22,0.08)]">
              {sosData.formattedSmsText}
            </pre>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <a
              href={sosData.whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={pingBackendTelemetry}
              className="h-11 sm:h-9 px-4 rounded-[8px] bg-[#15803D] hover:bg-[#166534] text-[#FDFBF7] font-medium text-[13px] inline-flex items-center gap-2 transition-[background-color] duration-150"
            >
              <Send className="w-3.5 h-3.5" strokeWidth={1.5} />
              <span>Send WhatsApp</span>
            </a>

            <a
              href={sosData.smsUri}
              onClick={pingBackendTelemetry}
              className="h-11 sm:h-9 px-4 rounded-[8px] bg-[#1F1B16] hover:bg-[#332D25] text-[#FDFBF7] font-medium text-[13px] inline-flex items-center gap-2 transition-[background-color] duration-150"
            >
              <MessageSquare className="w-3.5 h-3.5" strokeWidth={1.5} />
              <span>Send SMS</span>
            </a>

            <button
              type="button"
              onClick={handleCopyAlert}
              className="h-11 sm:h-9 px-3.5 rounded-[8px] bg-[#EFE9DF] hover:bg-[#E7E0D3] text-[#1F1B16] font-medium text-[13px] border border-[rgba(31,27,22,0.08)] inline-flex items-center gap-1.5 transition-[background-color] duration-150 cursor-pointer"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-[#15803D]" strokeWidth={1.5} />
                  <span className="text-[#15803D]">Copied</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5 text-[#5E554A]" strokeWidth={1.5} />
                  <span>Copy text</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={captureEvidenceSnapshot}
              disabled={capturingEvidence}
              className="h-11 sm:h-9 px-3.5 rounded-[8px] bg-[#FEF3DC] hover:bg-[#FDE68A] text-[#92400E] font-medium text-[13px] border border-[#D97706]/30 inline-flex items-center gap-1.5 transition-[background-color] duration-150 cursor-pointer disabled:opacity-50"
            >
              <Camera className="w-3.5 h-3.5" strokeWidth={1.5} />
              <span>{capturingEvidence ? "Capturing..." : "Capture photo evidence"}</span>
            </button>

            {evidencePhotoUrl && (
              <a
                href={evidencePhotoUrl}
                download={`herroute-sos-evidence-${Date.now()}.jpg`}
                className="h-11 sm:h-9 px-3.5 rounded-[8px] bg-[#E6F4F4] hover:bg-[#D5ECEC] text-[#0E4D52] font-medium text-[13px] border border-[#0F6D72]/25 inline-flex items-center gap-1.5"
              >
                <Download className="w-3.5 h-3.5" strokeWidth={1.5} />
                <span>Save evidence (.jpg)</span>
              </a>
            )}

            <button
              type="button"
              onClick={detectLocationAndGenerate}
              className="ml-auto min-h-[44px] px-2 text-[12.5px] text-[#99261E] hover:text-[#1F1B16] font-medium inline-flex items-center gap-1 cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" strokeWidth={1.5} />
              <span>Refresh GPS</span>
            </button>
          </div>

          {evidencePhotoUrl && (
            <div className="p-2.5 rounded-[10px] bg-[#FAF7F2] border border-[rgba(31,27,22,0.1)] flex items-center gap-3">
              {/* eslint-disable-next-line @next/next/no-img-element -- captured evidence preview is a blob/data URL; next/image cannot optimize it */}
              <img
                src={evidencePhotoUrl}
                alt="Captured SOS photo evidence"
                className="w-16 h-12 object-cover rounded-[6px] border border-[rgba(31,27,22,0.15)]"
              />
              <div className="text-[12px] text-[#5E554A]">
                <p className="font-semibold text-[#1F1B16]">Timestamped evidence snapshot ready</p>
                <p>Save the JPEG and attach it in WhatsApp/SMS alongside your GPS alert.</p>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
