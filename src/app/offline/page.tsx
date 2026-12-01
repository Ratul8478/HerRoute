"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  WifiOff,
  PhoneCall,
  Send,
  Train,
  HeartPulse,
  Compass,
  CheckCircle2,
  RotateCcw,
  Users,
  ShieldAlert,
  MapPin,
  Clock,
  Copy,
  Check,
  Scale,
} from "lucide-react";
import { BrandMark } from "@/components/layout/BrandMark";
import { EmergencyAudioSiren } from "@/features/emergency/components/EmergencyAudioSiren";
import { FakeCallSimulator } from "@/features/emergency/components/FakeCallSimulator";
import { StealthDisguiseModal } from "@/features/emergency/components/StealthDisguiseModal";
import { buildClientSosMessage, findNearestOfflineResources } from "@/lib/offline/sos";
import {
  getVaultSnapshot,
  saveLastKnownGpsToVault,
  type OfflineVaultSnapshot,
} from "@/lib/offline/vault";
import {
  enqueueOfflineAction,
  listPendingOfflineActions,
  type OfflineOutboxItem,
} from "@/lib/offline/outbox";
import type { NearbyResource } from "@/features/map/types";

const OFFLINE_HELPLINES = [
  { label: "National Emergency & Police", number: "112", urgent: true, icon: PhoneCall },
  { label: "Women Power Line", number: "1090", urgent: false, icon: PhoneCall },
  { label: "National Women's Helpline", number: "181", urgent: false, icon: PhoneCall },
  { label: "Women in Distress Desk", number: "1091", urgent: false, icon: PhoneCall },
  { label: "Rail Madad (RPF Escort)", number: "139", urgent: false, icon: Train },
  { label: "Emergency Ambulance", number: "108", urgent: false, icon: HeartPulse },
];

export default function OfflineEmergencyPage() {
  const [vault, setVault] = useState<OfflineVaultSnapshot | null>(null);
  const [pendingQueue, setPendingQueue] = useState<OfflineOutboxItem[]>([]);
  const [gpsStatus, setGpsStatus] = useState<string | null>(null);
  const [customNote, setCustomNote] = useState("");
  const [smsLink, setSmsLink] = useState<string | null>(null);
  const [sosText, setSosText] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [nearbyHubs, setNearbyHubs] = useState<NearbyResource[]>([]);
  const [checkInNote, setCheckInNote] = useState("");
  const [queueFeedback, setQueueFeedback] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    const loadOfflineState = async () => {
      const [snapshot, pending] = await Promise.all([
        getVaultSnapshot(),
        listPendingOfflineActions(),
      ]);
      if (!active) return;
      setVault(snapshot);
      setPendingQueue(pending);

      if (snapshot.lastKnownGps) {
        const { latitude, longitude, accuracy } = snapshot.lastKnownGps;
        const hubs = findNearestOfflineResources(latitude, longitude, 50000).slice(0, 4);
        setNearbyHubs(hubs);

        const recipientPhones = snapshot.trustedContacts.map((c) => c.phone);
        const built = buildClientSosMessage({
          latitude,
          longitude,
          accuracyMeters: accuracy,
          recipientPhones,
        });
        setSmsLink(built.smsUri);
        setSosText(built.formattedSmsText);
        setGpsStatus(
          `Using last cached GPS: ${latitude.toFixed(5)}, ${longitude.toFixed(5)} (tap button to refresh live satellite lock)`
        );
      }
    };

    void loadOfflineState();
    return () => {
      active = false;
    };
  }, []);

  const handleAcquireOfflineGps = () => {
    if (!navigator.geolocation) {
      setGpsStatus("GPS not supported on this device. Use direct calling below.");
      return;
    }

    setGpsStatus("Acquiring offline GPS satellite coordinates...");

    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const lat = pos.coords.latitude;
        const lng = pos.coords.longitude;
        const accuracy = pos.coords.accuracy;

        await saveLastKnownGpsToVault(lat, lng, accuracy);
        const recipientPhones = vault?.trustedContacts.map((c) => c.phone) ?? [];
        const built = buildClientSosMessage({
          latitude: lat,
          longitude: lng,
          accuracyMeters: accuracy,
          customNote: customNote || undefined,
          recipientPhones,
        });

        setSmsLink(built.smsUri);
        setSosText(built.formattedSmsText);
        setNearbyHubs(findNearestOfflineResources(lat, lng, 50000).slice(0, 4));
        setGpsStatus(`Live satellite GPS locked: ${lat.toFixed(5)}, ${lng.toFixed(5)} (±${Math.round(accuracy)}m)`);
      },
      (err) => {
        setGpsStatus(`GPS unavailable (${err.message}). Cached coordinates or direct 112 calling remain active.`);
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 }
    );
  };

  const handleCopySos = () => {
    if (!sosText) return;
    navigator.clipboard.writeText(sosText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleQueueOfflineCheckIn = async () => {
    const trimmed = checkInNote.trim() || "Safe check-in logged while offline";
    const gps = vault?.lastKnownGps;
    await enqueueOfflineAction("checkin_confirm", {
      note: trimmed,
      latitude: gps?.latitude,
      longitude: gps?.longitude,
    });
    const updated = await listPendingOfflineActions();
    setPendingQueue(updated);
    setCheckInNote("");
    setQueueFeedback("Saved to offline outbox. Will auto-sync when internet returns.");
    setTimeout(() => setQueueFeedback(null), 4000);
  };

  return (
    <div className="min-h-screen bg-[#F5EFE6] text-[#1F1B16] p-4 sm:p-8 flex flex-col items-center">
      <div className="max-w-3xl w-full space-y-6">
        {/* Offline Survival Header */}
        <div className="rounded-[16px] bg-[#0E4D52] border border-[#09363A] p-5 sm:p-6 text-[#FFFFFF] space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <BrandMark href="/" size="sm" variant="onDark" />
            <div className="flex items-center gap-2">
              {pendingQueue.length > 0 && (
                <span className="font-mono text-[11px] font-medium px-2.5 py-1 rounded-full bg-white/15 text-[#FDE68A]">
                  {pendingQueue.length} queued for sync
                </span>
              )}
              <span className="font-mono text-[11.5px] font-medium px-2.5 py-1 rounded-full bg-[#FEF3DC] text-[#92400E] flex items-center gap-1.5">
                <WifiOff className="w-3.5 h-3.5" strokeWidth={1.6} />
                Offline Survival Mode
              </span>
            </div>
          </div>
          <div>
            <h1 className="text-[20px] font-semibold text-[#FFFFFF]">
              Offline safety hub active
            </h1>
            <p className="text-[13px] text-[#E6F4F4]/90 mt-1 leading-[1.55]">
              Mobile data is disconnected. Emergency dialing, satellite GPS SMS to your cached trusted contacts, audio siren, fake call, and safety guides work 100% without internet.
            </p>
          </div>
        </div>

        {/* 1-Tap Official Helplines */}
        <div className="rounded-[16px] bg-[#FFFFFF] border border-[rgba(31,27,22,0.09)] border-t-[3px] border-t-[#B8332A] p-5 sm:p-6 shadow-[0_2px_8px_rgba(31,27,22,0.05)]">
          <h2 className="text-[16px] font-semibold text-[#1F1B16] mb-4">
            1-Tap Indian emergency helplines (no data needed)
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {OFFLINE_HELPLINES.map((item) => {
              const Icon = item.icon;
              return (
                <a
                  key={item.number}
                  href={`tel:${item.number}`}
                  className={`flex items-center justify-between p-3.5 rounded-[10px] border transition-[background-color,border-color] duration-150 ${
                    item.urgent
                      ? "sm:col-span-2 bg-[#B8332A] hover:bg-[#9B271F] border-transparent text-[#FFFFFF]"
                      : "bg-[#FAF7F2] hover:bg-[#E6F4F4] border-[rgba(31,27,22,0.1)] text-[#1F1B16]"
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span
                      className={`w-7 h-7 rounded-[7px] flex items-center justify-center shrink-0 ${
                        item.urgent ? "bg-[#FFFFFF]/15 text-[#FFFFFF]" : "bg-[#E6F4F4] text-[#0E4D52]"
                      }`}
                    >
                      <Icon className="w-4 h-4" strokeWidth={1.6} />
                    </span>
                    <span className="text-[13.5px] font-medium truncate">{item.label}</span>
                  </div>
                  <span
                    className={`font-mono text-[15px] font-semibold tabular-nums ml-3 ${
                      item.urgent ? "text-[#FFFFFF]" : "text-[#B8332A]"
                    }`}
                  >
                    {item.number}
                  </span>
                </a>
              );
            })}
          </div>
        </div>

        {/* Offline GPS SMS Dispatch */}
        <div className="rounded-[16px] bg-[#FFFFFF] border border-[rgba(31,27,22,0.09)] border-t-[3px] border-t-[#D97706] p-5 sm:p-6 shadow-[0_2px_8px_rgba(31,27,22,0.05)] space-y-3.5">
          <div>
            <h2 className="text-[16px] font-semibold text-[#1F1B16]">
              Offline satellite GPS SMS dispatch
            </h2>
            <p className="text-[13px] text-[#5E554A] mt-1 leading-[1.5]">
              Locks onto GPS satellites without mobile data and pre-addresses an emergency SMS to{" "}
              {vault && vault.trustedContacts.length > 0
                ? `${vault.trustedContacts.length} cached trusted contact(s)`
                : "your chosen recipient"}.
            </p>
          </div>

          <input
            type="text"
            value={customNote}
            onChange={(e) => setCustomNote(e.target.value)}
            placeholder="Optional note (e.g. train coach B2, cab plate KA-01-XX)"
            maxLength={140}
            className="w-full h-10 bg-[#FAF7F2] border border-[rgba(31,27,22,0.14)] rounded-[8px] px-3.5 text-[13.5px] text-[#1F1B16] placeholder-[#6E655A] focus:outline-none focus:bg-[#FFFFFF] focus:border-[#D97706]"
          />

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={handleAcquireOfflineGps}
              className="h-10 px-4 rounded-[8px] bg-[#D97706] hover:bg-[#B45309] text-[#FFFFFF] text-[13.5px] font-medium inline-flex items-center gap-2 cursor-pointer transition-[background-color] duration-150"
            >
              <Compass className="w-4 h-4" strokeWidth={1.6} />
              <span>Acquire live GPS</span>
            </button>

            {smsLink && (
              <a
                href={smsLink}
                className="h-10 px-4 rounded-[8px] bg-[#B8332A] hover:bg-[#9B271F] text-[#FFFFFF] text-[13.5px] font-medium inline-flex items-center gap-2 transition-[background-color] duration-150"
              >
                <Send className="w-4 h-4" strokeWidth={1.6} />
                <span>Send SOS SMS</span>
              </a>
            )}

            {sosText && (
              <button
                type="button"
                onClick={handleCopySos}
                className="h-10 px-3.5 rounded-[8px] bg-[#EFE9DF] hover:bg-[#E7E0D3] text-[#1F1B16] text-[13px] font-medium inline-flex items-center gap-1.5 cursor-pointer"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-[#15803D]" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? "Copied" : "Copy text"}</span>
              </button>
            )}
          </div>

          {gpsStatus && (
            <p className="font-mono text-[12px] text-[#0E4D52] bg-[#E6F4F4] border border-[#0F6D72]/20 p-3 rounded-[8px]">
              {gpsStatus}
            </p>
          )}
        </div>

        {/* Offline Personal Deterrent Toolkit */}
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <ShieldAlert className="w-4 h-4 text-[#B8332A]" strokeWidth={1.6} />
            <h2 className="text-[16px] font-semibold text-[#1F1B16]">
              Offline personal deterrent tools
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <EmergencyAudioSiren />
            <FakeCallSimulator />
            <StealthDisguiseModal />
          </div>
        </div>

        {/* Cached Trusted Contacts & Medical Card */}
        {(vault?.trustedContacts.length || vault?.medicalCard) && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {vault.trustedContacts.length > 0 && (
              <div className="rounded-[16px] bg-[#FFFFFF] border border-[rgba(31,27,22,0.09)] border-t-[3px] border-t-[#0E4D52] p-5 shadow-[0_2px_8px_rgba(31,27,22,0.05)] space-y-3">
                <div className="flex items-center gap-2">
                  <Users className="w-4 h-4 text-[#0E4D52]" strokeWidth={1.6} />
                  <h3 className="text-[15px] font-semibold text-[#1F1B16]">
                    Cached trusted contacts
                  </h3>
                </div>
                <div className="space-y-2">
                  {vault.trustedContacts.map((contact) => (
                    <div
                      key={contact.id}
                      className="flex items-center justify-between p-2.5 rounded-[8px] bg-[#FAF7F2] border border-[rgba(31,27,22,0.08)]"
                    >
                      <div className="min-w-0">
                        <p className="text-[13.5px] font-medium text-[#1F1B16] truncate">
                          {contact.name}
                        </p>
                        <p className="text-[11.5px] text-[#5E554A] font-mono">
                          {contact.relationship} &middot; {contact.phone}
                        </p>
                      </div>
                      <a
                        href={`tel:${contact.phone}`}
                        className="h-8 px-3 rounded-[7px] bg-[#0E4D52] text-[#FFFFFF] text-[12px] font-medium inline-flex items-center gap-1 shrink-0"
                      >
                        <PhoneCall className="w-3.5 h-3.5" />
                        <span>Call</span>
                      </a>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {vault.medicalCard && (
              <div className="rounded-[16px] bg-[#FFFFFF] border border-[rgba(31,27,22,0.09)] border-t-[3px] border-t-[#B8332A] p-5 shadow-[0_2px_8px_rgba(31,27,22,0.05)] space-y-2.5">
                <div className="flex items-center gap-2">
                  <HeartPulse className="w-4 h-4 text-[#B8332A]" strokeWidth={1.6} />
                  <h3 className="text-[15px] font-semibold text-[#1F1B16]">
                    Cached medical emergency card
                  </h3>
                </div>
                <div className="text-[13px] text-[#5E554A] space-y-1.5 bg-[#FAF7F2] p-3 rounded-[8px] border border-[rgba(31,27,22,0.08)]">
                  {vault.medicalCard.fullName && (
                    <p><strong className="text-[#1F1B16]">Traveler:</strong> {vault.medicalCard.fullName}</p>
                  )}
                  {vault.medicalCard.bloodGroup && (
                    <p><strong className="text-[#1F1B16]">Blood Group:</strong> {vault.medicalCard.bloodGroup}</p>
                  )}
                  {vault.medicalCard.allergies && (
                    <p><strong className="text-[#1F1B16]">Allergies:</strong> {vault.medicalCard.allergies}</p>
                  )}
                  {vault.medicalCard.emergencyNote && (
                    <p><strong className="text-[#1F1B16]">Notes:</strong> {vault.medicalCard.emergencyNote}</p>
                  )}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Offline Nearest Safe Hubs */}
        {nearbyHubs.length > 0 && (
          <div className="rounded-[16px] bg-[#FFFFFF] border border-[rgba(31,27,22,0.09)] border-t-[3px] border-t-[#2B4C8C] p-5 shadow-[0_2px_8px_rgba(31,27,22,0.05)] space-y-3">
            <div className="flex items-center gap-2">
              <MapPin className="w-4 h-4 text-[#2B4C8C]" strokeWidth={1.6} />
              <h3 className="text-[15px] font-semibold text-[#1F1B16]">
                Nearest verified safe hubs (offline calculation)
              </h3>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {nearbyHubs.map((hub) => (
                <div
                  key={hub.id}
                  className="p-3 rounded-[10px] bg-[#FAF7F2] border border-[rgba(31,27,22,0.08)] space-y-1"
                >
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-[13.5px] font-medium text-[#1F1B16]">{hub.name}</p>
                    <span className="font-mono text-[11.5px] text-[#2B4C8C] shrink-0">
                      {(hub.distanceMeters / 1000).toFixed(1)} km
                    </span>
                  </div>
                  <p className="text-[12px] text-[#5E554A]">{hub.address}</p>
                  {hub.phonePrimary && (
                    <a
                      href={`tel:${hub.phonePrimary}`}
                      className="inline-flex items-center gap-1 text-[12px] font-mono text-[#0E4D52] font-medium pt-1"
                    >
                      <PhoneCall className="w-3 h-3" />
                      <span>{hub.phonePrimary}</span>
                    </a>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Offline Check-In Outbox */}
        <div className="rounded-[16px] bg-[#FFFFFF] border border-[rgba(31,27,22,0.09)] border-t-[3px] border-t-[#15803D] p-5 shadow-[0_2px_8px_rgba(31,27,22,0.05)] space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-[#15803D]" strokeWidth={1.6} />
              <h3 className="text-[15px] font-semibold text-[#1F1B16]">
                Queue offline safety check-in
              </h3>
            </div>
            <span className="font-mono text-[11.5px] text-[#5E554A]">
              {pendingQueue.length} pending
            </span>
          </div>
          <p className="text-[13px] text-[#5E554A]">
            Log your status now; HerRoute will automatically sync it to your account once mobile data returns.
          </p>
          <div className="flex flex-col sm:flex-row gap-2.5">
            <input
              type="text"
              value={checkInNote}
              onChange={(e) => setCheckInNote(e.target.value)}
              placeholder="e.g. Boarded Jaipur Express, Coach B2, safe"
              className="flex-1 h-10 bg-[#FAF7F2] border border-[rgba(31,27,22,0.14)] rounded-[8px] px-3.5 text-[13.5px]"
            />
            <button
              type="button"
              onClick={handleQueueOfflineCheckIn}
              className="h-10 px-4 rounded-[8px] bg-[#15803D] hover:bg-[#166534] text-[#FFFFFF] text-[13px] font-medium cursor-pointer shrink-0"
            >
              Save offline check-in
            </button>
          </div>
          {queueFeedback && (
            <p className="text-[12.5px] text-[#15803D] font-medium">{queueFeedback}</p>
          )}
        </div>

        {/* Offline Legal & Transit Quick Reference */}
        <div className="rounded-[16px] bg-[#FFFFFF] border border-[rgba(31,27,22,0.09)] border-t-[3px] border-t-[#2B4C8C] p-5 shadow-[0_2px_8px_rgba(31,27,22,0.05)]">
          <div className="flex items-center justify-between gap-2 mb-3">
            <h3 className="text-[14.5px] font-semibold text-[#1F1B16] flex items-center gap-2">
              <Scale className="w-4 h-4 text-[#2B4C8C]" />
              <span>When network service drops</span>
            </h3>
            <Link
              href="/legal-rights"
              className="text-[12.5px] font-medium text-[#0E4D52] hover:underline"
            >
              Open Legal Rights &rarr;
            </Link>
          </div>
          <ul className="space-y-2.5 text-[13px] text-[#5E554A] leading-[1.5]">
            <li className="flex items-start gap-2.5 p-2.5 rounded-[8px] bg-[#E7F7EE]/70">
              <CheckCircle2 className="w-4 h-4 text-[#15803D] shrink-0 mt-0.5" strokeWidth={1.6} />
              <span>
                <strong className="font-semibold text-[#115E31]">Zero FIR Right:</strong> Any police station in India must register your complaint regardless of jurisdiction.
              </span>
            </li>
            <li className="flex items-start gap-2.5 p-2.5 rounded-[8px] bg-[#EAEFFA]/70">
              <CheckCircle2 className="w-4 h-4 text-[#2B4C8C] shrink-0 mt-0.5" strokeWidth={1.6} />
              <span>
                <strong className="font-semibold text-[#1E3A6E]">Railway &amp; Transit:</strong> Wait near lit Station Master or RPF booths and dial 139 for on-train assistance.
              </span>
            </li>
          </ul>
        </div>

        <div className="text-center pt-1">
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="inline-flex items-center gap-2 h-10 px-5 rounded-[8px] bg-[#0E4D52] hover:bg-[#09363A] text-[13.5px] font-medium text-[#FFFFFF] cursor-pointer transition-[background-color] duration-150"
          >
            <RotateCcw className="w-4 h-4" strokeWidth={1.5} />
            <span>Retry connection</span>
          </button>
        </div>
      </div>
    </div>
  );
}
