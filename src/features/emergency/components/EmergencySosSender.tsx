"use client";

import { useState } from "react";
import Image from "next/image";
import {
  Navigation,
  MapPin,
  Send,
  MessageSquare,
  Copy,
  Check,
  AlertOctagon,
  RefreshCw,
  Camera,
  Download,
  X,
  CheckCircle2,
  AlertCircle,
  RotateCcw,
  PhoneCall,
} from "lucide-react";
import {
  generateSosMessageAction,
  triggerSosAction,
  cancelSosAction,
} from "../actions";
import { buildClientSosMessage } from "@/lib/offline/sos";
import { getVaultSnapshot, saveLastKnownGpsToVault } from "@/lib/offline/vault";
import type { SosMessageData, TriggerSosResult } from "../types";

const SOS_DELIVERY_LABELS: Record<string, string> = {
  pending: "Pending",
  delivered: "Delivered",
  failed: "Failed",
  unknown: "Not confirmed",
};

export function EmergencySosSender() {
  const [loadingLocation, setLoadingLocation] = useState(false);
  const [coordinates, setCoordinates] = useState<{ lat: number; lng: number; accuracy?: number } | null>(null);
  const [sosData, setSosData] = useState<SosMessageData | null>(null);
  const [sosResult, setSosResult] = useState<TriggerSosResult | null>(null);
  const [sosLoading, setSosLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [customNote, setCustomNote] = useState("");
  const [evidencePhotoUrl, setEvidencePhotoUrl] = useState<string | null>(null);
  const [capturingEvidence, setCapturingEvidence] = useState(false);
  const [cancelDialog, setCancelDialog] = useState<string | null>(null);

  // Silent emergency alert: when enabled, the SOS is logged server-confirmed but
  // no audible siren/outbound notification sound is triggered locally.
  const [silentAlert, setSilentAlert] = useState(false);
  // Escalation preferences
  const [notifyTrustedContacts, setNotifyTrustedContacts] = useState(true);
  const [callEmergencyServices, setCallEmergencyServices] = useState(false);
  const [maxEscalationLevel, setMaxEscalationLevel] = useState(1);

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

  const handleTriggerSos = async () => {
    if (!coordinates) return;

    setSosLoading(true);
    setErrorMsg(null);

    const vault = await getVaultSnapshot();
    const recipientPhones = vault.trustedContacts.map((c) => c.phone);

    try {
      const res = await triggerSosAction({
        latitude: coordinates.lat,
        longitude: coordinates.lng,
        accuracyMeters: coordinates.accuracy ?? null,
        silent: silentAlert,
        escalationPreferences: {
          notifyTrustedContacts,
          callEmergencyServices,
          maxEscalationLevel,
        },
      });

      if (res.success) {
        setSosResult(res.data);
      } else {
        setErrorMsg(res.error.message || "Unable to send emergency alert. Dial 112 directly.");
      }
    } catch {
      setErrorMsg("Network error. Dial 112 directly for emergency assistance.");
    } finally {
      setSosLoading(false);
    }
  };

  const handleCancelSos = async (sosEventId: string) => {
    try {
      const res = await cancelSosAction({ sosEventId });
      if (res.success) {
        setSosResult((prev: TriggerSosResult | null) =>
          prev ? { ...prev, status: "cancelled", deliveryStatus: "failed" } : prev
        );
      }
      setCancelDialog(null);
    } catch {
      // Non-blocking
    }
  };

  const detectLocationAndGenerate = () => {
    if (!navigator.geolocation) {
      setErrorMsg("Geolocation is not supported by your browser. Dial 112 directly.");
      return;
    }

    setLoadingLocation(true);
    setErrorMsg(null);
    setSosResult(null);

    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const lat = pos.coords.latitude;
        const lng = pos.coords.longitude;
        const accuracy = pos.coords.accuracy;

        setCoordinates({ lat, lng, accuracy });
        void saveLastKnownGpsToVault(lat, lng, accuracy);

        // Trigger server-confirmed SOS event
        await handleTriggerSos();

        // Always generate client-side SMS/WhatsApp links for the user to send
        const recipientPhones = (await getVaultSnapshot()).trustedContacts.map((c) => c.phone);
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
            // Fall back to client-side builder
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
            SOS Emergency
          </h2>
          <p className="text-[13px] text-[#5E554A] mt-0.5">
            One-tap emergency alert to trusted contacts with GPS location
          </p>
        </div>
        <a
          href="tel:112"
          className="h-10 px-4 rounded-[10px] bg-[#DC2626] text-white font-medium text-[13px] inline-flex items-center gap-2 shadow-[0_4px_12px_rgba(220,38,38,0.2)] hover:bg-[#B91C1C] transition-[background-color] duration-150 shrink-0"
        >
          <PhoneCall className="w-4 h-4" strokeWidth={1.6} />
          <span>Dial 112</span>
        </a>
      </div>

      {errorMsg && (
        <div className="mb-4 p-3 rounded-[8px] bg-[#FDECEC] border border-[#B8332A]/25 text-[13px] text-[#991B1B]">
          {errorMsg}
        </div>
      )}

      {/* Server-confirmed SOS delivery status */}
      {sosResult && (
        <div className="mb-4 p-3.5 rounded-[10px] border border-[rgba(31,27,22,0.08)] bg-[#FDFBF7]">
          <div className="flex items-center gap-2.5 mb-2">
            <span className="w-2 h-2 rounded-full bg-[#DC2626]" aria-hidden="true" />
            <span className="text-[12px] font-medium text-slate-700">Server-confirmed emergency alert</span>
          </div>
          <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-2 text-[12px]">
            <div className="flex items-center gap-1">
              <span className="font-medium text-slate-600">Status:</span>
              <span className={`font-mono text-[11.5px] font-bold capitalize ${sosResult.deliveryStatus === "delivered" ? "text-[#15803D]" : sosResult.deliveryStatus === "failed" ? "text-[#DC2626]" : "text-[#6B7280]"}`}>
                {SOS_DELIVERY_LABELS[sosResult.deliveryStatus] || sosResult.deliveryStatus}
              </span>
            </div>
            <div className="flex items-center gap-1">
              <span className="font-medium text-slate-600">Contacts:</span>
              <span className="font-mono text-[11.5px] font-bold text-[#1F1B16]">{sosResult.contactsNotified}</span>
            </div>
            <div className="flex items-center gap-1">
              <span className="font-medium text-slate-600">Server:</span>
              <span className={`font-mono text-[11.5px] font-bold ${sosResult.serverConfirmed ? "text-[#15803D]" : "text-[#D97706]"}`}>
                {sosResult.serverConfirmed ? "Confirmed" : "Local only"}
              </span>
            </div>
          </div>
          <p className="text-[12px] text-slate-500 mt-2">{sosResult.message}</p>

          {sosResult.status === "open" && sosResult.serverConfirmed && (
            <div className="mt-3 flex items-center gap-2">
              <button
                type="button"
                onClick={() => setCancelDialog(sosResult.sosEventId)}
                className="h-8 px-2.5 rounded-[6px] border border-[#DC2626]/30 text-[#DC2626] text-[11px] font-medium hover:bg-[#FDECEC] transition-[background-color] duration-150"
              >
                Cancel alert
              </button>
              <p className="text-[11px] text-[#6B7280]">
                Cancelling stops further notifications. Dial 112 directly if you need immediate help.
              </p>
            </div>
          )}
        </div>
      )}

      {!sosData ? (
        <div className="space-y-3">
          {/* Silent alert & escalation preferences */}
          <div className="p-3 rounded-[10px] bg-[#FAF7F2] border border-[rgba(31,27,22,0.08)]">
            <div className="flex items-center gap-2 mb-3">
              <AlertCircle className="w-4 h-4 text-[#92400E]" strokeWidth={1.6} />
              <span className="text-[12px] font-medium text-[#1F1B16]">Alert options</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label className="flex items-center gap-2 cursor-pointer select-none text-[12.5px] text-[#1F1B16]">
                <input
                  type="checkbox"
                  checked={silentAlert}
                  onChange={(e) => setSilentAlert(e.target.checked)}
                  className="w-4 h-4 rounded text-[#B8332A] focus:ring-[#B8332A] border-slate-300"
                />
                <span>Silent emergency alert</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer select-none text-[12.5px] text-[#1F1B16]">
                <input
                  type="checkbox"
                  checked={notifyTrustedContacts}
                  onChange={(e) => setNotifyTrustedContacts(e.target.checked)}
                  className="w-4 h-4 rounded text-[#B8332A] focus:ring-[#B8332A] border-slate-300"
                />
                <span>Notify trusted contacts</span>
              </label>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-3 pt-3 border-t border-[rgba(31,27,22,0.08)]">
              <label className="flex items-center gap-2 cursor-pointer select-none text-[12.5px] text-[#1F1B16]">
                <input
                  type="checkbox"
                  checked={callEmergencyServices}
                  onChange={(e) => setCallEmergencyServices(e.target.checked)}
                  className="w-4 h-4 rounded text-[#B8332A] focus:ring-[#B8332A] border-slate-300"
                />
                <span>Request emergency services</span>
              </label>
              <div className="flex items-end gap-2">
                <span className="text-[12px] text-[#1F1B16]">Max escalation:</span>
                <select
                  value={maxEscalationLevel}
                  onChange={(e) => setMaxEscalationLevel(Number(e.target.value))}
                  className="w-16 h-9 bg-[#FFFFFF] border border-[rgba(31,27,22,0.14)] rounded-[8px] px-2 text-[12px] text-[#1F1B16] focus:outline-none focus:border-[#B8332A]"
                >
                  <option value={1}>1 — Notify</option>
                  <option value={2}>2 — Escalate</option>
                  <option value={3}>3 — Critical</option>
                </select>
              </div>
            </div>
            <p className="text-[11px] text-[#6E655A] mt-2">
              Silent mode logs the alert server-confirmed without triggering local
              notification sounds. Dial 112 directly for immediate help.
            </p>
          </div>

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
              disabled={loadingLocation || sosLoading}
              className="h-11 sm:h-10 px-4 rounded-[8px] bg-[#B8332A] hover:bg-[#9B271F] text-[#FFFFFF] font-medium text-[13.5px] inline-flex items-center justify-center gap-2 transition-[background-color] duration-150 cursor-pointer disabled:opacity-50 shrink-0"
            >
              {loadingLocation || sosLoading ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" strokeWidth={1.5} />
                  <span>Sending alert</span>
                </>
              ) : (
                <>
                  <Navigation className="w-4 h-4" strokeWidth={1.5} />
                  <span>Trigger SOS</span>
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
              <Image
                src={evidencePhotoUrl}
                alt="Captured SOS photo evidence"
                width={64}
                height={48}
                unoptimized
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

      {/* Cancel confirmation dialog */}
      {cancelDialog && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-black/40 backdrop-blur-sm"
            onClick={() => setCancelDialog(null)}
            aria-hidden="true"
          />
          <div className="relative bg-[#FFFFFF] rounded-[18px] p-6 sm:p-8 max-w-md w-full shadow-[0_20px_40px_rgba(15,23,42,0.15)]">
            <div className="flex items-center gap-3 mb-4">
              <span className="w-8 h-8 rounded-full bg-[#FDECEC] text-[#DC2626] flex items-center justify-center">
                <AlertCircle className="w-4 h-4" strokeWidth={1.6} />
              </span>
              <div>
                <h2 className="text-[16px] font-bold text-[#1F1B16]">Cancel emergency alert?</h2>
                <p className="text-[13px] text-[#5E554A]">
                  Cancelling this emergency alert means no further notifications will be sent to your trusted contacts.
                </p>
              </div>
            </div>
            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => setCancelDialog(null)}
                className="flex-1 h-10 rounded-[10px] border border-slate-200 bg-[#FFFFFF] text-slate-700 font-medium text-[13px] hover:bg-slate-50 transition-[background-color] duration-150"
              >
                Keep active
              </button>
              <button
                type="button"
                onClick={() => handleCancelSos(cancelDialog)}
                className="flex-1 h-10 rounded-[10px] bg-[#DC2626] text-white font-medium text-[13px] hover:bg-[#B91C1C] transition-[background-color] duration-150 shadow-[0_4px_12px_rgba(220,38,38,0.2)]"
              >
                Cancel alert
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
