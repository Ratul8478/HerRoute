"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  WifiOff,
  PhoneCall,
  ShieldAlert,
  Send,
  Train,
  HeartPulse,
  Compass,
  CheckCircle2,
  AlertTriangle,
  RotateCcw,
} from "lucide-react";

export default function OfflineEmergencyPage() {
  const [gpsStatus, setGpsStatus] = useState<string | null>(null);
  const [smsLink, setSmsLink] = useState<string | null>(null);
  const [coords, setCoords] = useState<{ lat: number; lng: number } | null>(null);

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
        setCoords({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        const mapsUrl = `https://maps.google.com/?q=${lat},${lng}`;
        const message = encodeURIComponent(
          `EMERGENCY ALERT: I am traveling and need immediate assistance. My offline GPS coordinates: ${lat}, ${lng} (${mapsUrl}). Please send help or contact police immediately!`
        );
        setSmsLink(`sms:?body=${message}`);
        setGpsStatus(`GPS Acquired: ${lat}, ${lng}`);
      },
      (err) => {
        setGpsStatus(`GPS Error: ${err.message}. Use direct calling buttons below.`);
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 }
    );
  };

  return (
    <div className="min-h-screen bg-[#0a0e17] text-gray-100 p-4 md:p-8 flex flex-col items-center justify-start">
      <div className="max-w-2xl w-full space-y-6">
        {/* Offline Indicator Alert */}
        <div className="bg-amber-950/70 border border-amber-800 rounded-2xl p-4 flex items-center gap-3">
          <WifiOff className="w-8 h-8 text-amber-400 shrink-0" />
          <div>
            <h1 className="text-base font-bold text-amber-200">
              Offline Safety Mode Active
            </h1>
            <p className="text-xs text-amber-300/90 mt-0.5">
              You are currently disconnected from internet data. All direct emergency phone numbers and offline SMS dispatch work normally via telecom cellular network.
            </p>
          </div>
        </div>

        {/* 1-Tap National Indian Emergency Helplines */}
        <div className="bg-[#111827] border border-gray-800 rounded-2xl p-5 shadow-2xl">
          <div className="flex items-center gap-2 mb-4 pb-3 border-b border-gray-800">
            <ShieldAlert className="w-5 h-5 text-rose-500" />
            <h2 className="text-sm font-bold uppercase tracking-wider text-white">
              Official Indian Emergency Helplines (Direct 1-Tap Call)
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <a
              href="tel:112"
              className="flex items-center justify-between p-3.5 bg-rose-600/90 hover:bg-rose-600 text-white font-bold rounded-xl shadow-lg shadow-rose-950/50 transition-all cursor-pointer"
            >
              <div className="flex items-center gap-3">
                <PhoneCall className="w-5 h-5 text-white" />
                <div className="text-left">
                  <div className="text-xs font-semibold text-rose-200 uppercase">National Police & SOS</div>
                  <div className="text-lg font-black tracking-wider">112</div>
                </div>
              </div>
              <span className="text-xs bg-white/20 px-2.5 py-1 rounded-md font-bold">Call Now</span>
            </a>

            <a
              href="tel:1090"
              className="flex items-center justify-between p-3.5 bg-pink-700/80 hover:bg-pink-700 text-white font-bold rounded-xl shadow-lg transition-all cursor-pointer"
            >
              <div className="flex items-center gap-3">
                <PhoneCall className="w-5 h-5 text-pink-200" />
                <div className="text-left">
                  <div className="text-xs font-semibold text-pink-200 uppercase">Women Power Line</div>
                  <div className="text-lg font-black tracking-wider">1090</div>
                </div>
              </div>
              <span className="text-xs bg-white/20 px-2.5 py-1 rounded-md font-bold">Call Now</span>
            </a>

            <a
              href="tel:181"
              className="flex items-center justify-between p-3.5 bg-purple-700/80 hover:bg-purple-700 text-white font-bold rounded-xl shadow-lg transition-all cursor-pointer"
            >
              <div className="flex items-center gap-3">
                <PhoneCall className="w-5 h-5 text-purple-200" />
                <div className="text-left">
                  <div className="text-xs font-semibold text-purple-200 uppercase">National Women's Helpline</div>
                  <div className="text-lg font-black tracking-wider">181</div>
                </div>
              </div>
              <span className="text-xs bg-white/20 px-2.5 py-1 rounded-md font-bold">Call Now</span>
            </a>

            <a
              href="tel:139"
              className="flex items-center justify-between p-3.5 bg-indigo-700/80 hover:bg-indigo-700 text-white font-bold rounded-xl shadow-lg transition-all cursor-pointer"
            >
              <div className="flex items-center gap-3">
                <Train className="w-5 h-5 text-indigo-200" />
                <div className="text-left">
                  <div className="text-xs font-semibold text-indigo-200 uppercase">Rail Madad (Train RPF)</div>
                  <div className="text-lg font-black tracking-wider">139</div>
                </div>
              </div>
              <span className="text-xs bg-white/20 px-2.5 py-1 rounded-md font-bold">Call Now</span>
            </a>

            <a
              href="tel:108"
              className="flex items-center justify-between p-3.5 bg-emerald-700/80 hover:bg-emerald-700 text-white font-bold rounded-xl shadow-lg transition-all cursor-pointer sm:col-span-2"
            >
              <div className="flex items-center gap-3">
                <HeartPulse className="w-5 h-5 text-emerald-200" />
                <div className="text-left">
                  <div className="text-xs font-semibold text-emerald-200 uppercase">Emergency Medical Ambulance</div>
                  <div className="text-lg font-black tracking-wider">108</div>
                </div>
              </div>
              <span className="text-xs bg-white/20 px-2.5 py-1 rounded-md font-bold">Call Now</span>
            </a>
          </div>
        </div>

        {/* Offline GPS Distress SMS Builder */}
        <div className="bg-[#111827] border border-gray-800 rounded-2xl p-5 shadow-2xl">
          <div className="flex items-center gap-2 mb-3 pb-2 border-b border-gray-800">
            <Compass className="w-5 h-5 text-rose-400" />
            <h2 className="text-sm font-bold uppercase tracking-wider text-white">
              Offline GPS SOS SMS Dispatch
            </h2>
          </div>
          <p className="text-xs text-gray-400 mb-4">
            Even without mobile data, your phone's GPS antenna connects directly to satellites. Acquire your exact coordinates and launch an emergency SMS directly to your trusted contacts.
          </p>

          <div className="flex flex-col sm:flex-row items-center gap-3">
            <button
              onClick={handleAcquireOfflineGps}
              className="w-full sm:w-auto px-4 py-2.5 bg-gray-800 hover:bg-gray-700 text-white font-bold text-xs rounded-xl border border-gray-700 flex items-center justify-center gap-2 transition-all cursor-pointer"
            >
              <Compass className="w-4 h-4 text-rose-400" />
              <span>Acquire Satellite GPS</span>
            </button>

            {smsLink && (
              <a
                href={smsLink}
                className="w-full sm:w-auto px-4 py-2.5 bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs rounded-xl flex items-center justify-center gap-2 shadow-lg shadow-rose-950 transition-all cursor-pointer"
              >
                <Send className="w-4 h-4" />
                <span>Launch SOS SMS to Contacts</span>
              </a>
            )}
          </div>

          {gpsStatus && (
            <p className="mt-3 text-xs font-medium text-rose-300 bg-rose-950/40 p-2.5 rounded-lg border border-rose-900/60">
              {gpsStatus}
            </p>
          )}
        </div>

        {/* Transit Survival Guidelines */}
        <div className="bg-[#111827] border border-gray-800 rounded-2xl p-5 shadow-xl">
          <h3 className="text-xs font-bold uppercase tracking-wider text-gray-400 mb-3">
            Essential Indian Transit Safety Rules When Disconnected
          </h3>
          <ul className="space-y-2 text-xs text-gray-300">
            <li className="flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
              <span>
                <strong>At Railway Stations:</strong> Stay in illuminated waiting halls or near the Station Master / RPF post. Dial <strong>139</strong> for on-train escort.
              </span>
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
              <span>
                <strong>Taxis & Autos:</strong> Always insist on government pre-paid booths or active meter. Note the vehicle registration number (e.g. DL-1T-XXXX).
              </span>
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
              <span>
                <strong>Battery Preservation:</strong> Switch your phone to Battery Saver mode. Screen brightness down to preserve power for emergency calls.
              </span>
            </li>
          </ul>
        </div>

        {/* Retry Network Connection */}
        <div className="text-center pt-2">
          <button
            onClick={() => window.location.reload()}
            className="inline-flex items-center gap-2 text-xs text-gray-400 hover:text-white transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Connection restored? Click to refresh HerRoute</span>
          </button>
        </div>
      </div>
    </div>
  );
}
