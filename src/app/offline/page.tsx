"use client";

import React, { useState } from "react";
import {
  WifiOff,
  PhoneCall,
  Send,
  Train,
  HeartPulse,
  Compass,
  CheckCircle2,
  RotateCcw,
} from "lucide-react";
import { BrandMark } from "@/components/layout/BrandMark";

const OFFLINE_HELPLINES = [
  { label: "National Emergency & Police", number: "112", urgent: true, icon: PhoneCall },
  { label: "Women Power Line", number: "1090", urgent: false, icon: PhoneCall },
  { label: "National Women's Helpline", number: "181", urgent: false, icon: PhoneCall },
  { label: "Rail Madad (RPF Escort)", number: "139", urgent: false, icon: Train },
  { label: "Emergency Ambulance", number: "108", urgent: false, icon: HeartPulse },
];

export default function OfflineEmergencyPage() {
  const [gpsStatus, setGpsStatus] = useState<string | null>(null);
  const [smsLink, setSmsLink] = useState<string | null>(null);

  const handleAcquireOfflineGps = () => {
    if (!navigator.geolocation) {
      setGpsStatus("GPS not supported on this device.");
      return;
    }

    setGpsStatus("Acquiring offline GPS satellite coordinates...");

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lat = pos.coords.latitude.toFixed(5);
        const lng = pos.coords.longitude.toFixed(5);
        const mapsUrl = `https://maps.google.com/?q=${lat},${lng}`;
        const message = encodeURIComponent(
          `EMERGENCY ALERT: I am traveling and need assistance. My offline GPS coordinates: ${lat}, ${lng} (${mapsUrl}). Please contact police 112.`
        );
        setSmsLink(`sms:?body=${message}`);
        setGpsStatus(`GPS locked: ${lat}, ${lng}`);
      },
      (err) => {
        setGpsStatus(`GPS unavailable: ${err.message}. Use direct calling below.`);
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 }
    );
  };

  return (
    <div className="min-h-screen bg-[#F5EFE6] text-[#1F1B16] p-4 sm:p-8 flex flex-col items-center">
      <div className="max-w-2xl w-full space-y-6">
        <div className="rounded-[16px] bg-[#0E4D52] border border-[#09363A] p-5 sm:p-6 text-[#FFFFFF] space-y-4">
          <div className="flex items-center justify-between gap-3">
            <BrandMark href="/" size="sm" variant="onDark" />
            <span className="font-mono text-[11.5px] font-medium px-2.5 py-1 rounded-full bg-[#FEF3DC] text-[#92400E] flex items-center gap-1.5">
              <WifiOff className="w-3.5 h-3.5" strokeWidth={1.6} />
              Offline mode
            </span>
          </div>
          <div>
            <h1 className="text-[18px] font-semibold text-[#FFFFFF]">
              Offline safety mode active
            </h1>
            <p className="text-[13px] text-[#E6F4F4]/90 mt-1 leading-[1.55]">
              Mobile data is disconnected. Direct telecom emergency dialing and offline satellite GPS SMS work without internet connectivity.
            </p>
          </div>
        </div>

        <div className="rounded-[16px] bg-[#FFFFFF] border border-[rgba(31,27,22,0.09)] border-t-[3px] border-t-[#B8332A] p-5 sm:p-6 shadow-[0_2px_8px_rgba(31,27,22,0.05)]">
          <h2 className="text-[16px] font-semibold text-[#1F1B16] mb-4">
            Official Indian emergency helplines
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

        <div className="rounded-[16px] bg-[#FFFFFF] border border-[rgba(31,27,22,0.09)] border-t-[3px] border-t-[#D97706] p-5 sm:p-6 shadow-[0_2px_8px_rgba(31,27,22,0.05)]">
          <h2 className="text-[16px] font-semibold text-[#1F1B16] mb-1.5">
            Offline GPS SMS dispatch
          </h2>
          <p className="text-[13.5px] text-[#5E554A] mb-4 leading-[1.5]">
            Your phone&apos;s GPS receiver locks directly onto satellites without mobile data and formats an SMS with a map link.
          </p>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={handleAcquireOfflineGps}
              className="h-10 px-4 rounded-[8px] bg-[#D97706] hover:bg-[#B45309] text-[#FFFFFF] text-[13.5px] font-medium inline-flex items-center gap-2 cursor-pointer transition-[background-color] duration-150"
            >
              <Compass className="w-4 h-4" strokeWidth={1.6} />
              <span>Acquire satellite GPS</span>
            </button>

            {smsLink && (
              <a
                href={smsLink}
                className="h-10 px-4 rounded-[8px] bg-[#B8332A] hover:bg-[#9B271F] text-[#FFFFFF] text-[13.5px] font-medium inline-flex items-center gap-2 transition-[background-color] duration-150"
              >
                <Send className="w-4 h-4" strokeWidth={1.6} />
                <span>Open SMS draft</span>
              </a>
            )}
          </div>

          {gpsStatus && (
            <p className="mt-3 font-mono text-[12.5px] text-[#0E4D52] bg-[#E6F4F4] border border-[#0F6D72]/20 p-3 rounded-[8px]">
              {gpsStatus}
            </p>
          )}
        </div>

        <div className="rounded-[16px] bg-[#FFFFFF] border border-[rgba(31,27,22,0.09)] border-t-[3px] border-t-[#2B4C8C] p-5 shadow-[0_2px_8px_rgba(31,27,22,0.05)]">
          <h3 className="text-[14.5px] font-semibold text-[#1F1B16] mb-3">
            When network service drops
          </h3>
          <ul className="space-y-2.5 text-[13px] text-[#5E554A] leading-[1.5]">
            <li className="flex items-start gap-2.5 p-2.5 rounded-[8px] bg-[#E7F7EE]/70">
              <CheckCircle2 className="w-4 h-4 text-[#15803D] shrink-0 mt-0.5" strokeWidth={1.6} />
              <span>
                <strong className="font-semibold text-[#115E31]">Railway stations:</strong> Wait near lit Station Master or RPF booths and dial 139 for on-train assistance.
              </span>
            </li>
            <li className="flex items-start gap-2.5 p-2.5 rounded-[8px] bg-[#EAEFFA]/70">
              <CheckCircle2 className="w-4 h-4 text-[#2B4C8C] shrink-0 mt-0.5" strokeWidth={1.6} />
              <span>
                <strong className="font-semibold text-[#1E3A6E]">Taxis and autos:</strong> Use government pre-paid booths and save the vehicle registration plate via offline note or SMS.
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
