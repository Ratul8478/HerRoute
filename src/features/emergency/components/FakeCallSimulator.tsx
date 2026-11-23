"use client";

import React, { useState, useEffect, useRef } from "react";
import { Phone, PhoneOff, PhoneCall, User, Clock, ShieldCheck, Mic, Volume2 } from "lucide-react";

type CallStage = "idle" | "countdown" | "ringing" | "connected";

const PRESET_CALLERS = [
  { id: "papa", name: "Papa (Dad)", label: "Mobile • Home" },
  { id: "bhaiya", name: "Bhaiya (Brother)", label: "Mobile • Family" },
  { id: "police", name: "Inspector Sharma", label: "Police Commissionerate Desk" },
];

export function FakeCallSimulator() {
  const [stage, setStage] = useState<CallStage>("idle");
  const [callerName, setCallerName] = useState<string>("Papa (Dad)");
  const [callerLabel, setCallerLabel] = useState<string>("Mobile • Home");
  const [delaySeconds, setDelaySeconds] = useState<number>(5);
  const [remainingSeconds, setRemainingSeconds] = useState<number>(5);
  const [callDuration, setCallDuration] = useState<number>(0);

  const countdownTimerRef = useRef<NodeJS.Timeout | null>(null);
  const callDurationTimerRef = useRef<NodeJS.Timeout | null>(null);
  const ringAudioCtxRef = useRef<AudioContext | null>(null);
  const ringOscRef = useRef<OscillatorNode | null>(null);

  // Play synthetic telephone ringtone
  const startRingtone = () => {
    try {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const ctx = new AudioCtx();
      ringAudioCtxRef.current = ctx;

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = "sine";
      osc.frequency.setValueAtTime(440, ctx.currentTime);

      gain.gain.setValueAtTime(0.3, ctx.currentTime);
      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start();
      ringOscRef.current = osc;

      if ("vibrate" in navigator) {
        navigator.vibrate([1000, 500, 1000, 500]);
      }
    } catch (e) {
      console.warn("Ringtone audio notice:", e);
    }
  };

  const stopRingtone = () => {
    try {
      if (ringOscRef.current) {
        ringOscRef.current.stop();
        ringOscRef.current.disconnect();
        ringOscRef.current = null;
      }
      if (ringAudioCtxRef.current && ringAudioCtxRef.current.state !== "closed") {
        ringAudioCtxRef.current.close();
        ringAudioCtxRef.current = null;
      }
    } catch {
      // Audio cleanup
    }
    if ("vibrate" in navigator) {
      navigator.vibrate(0);
    }
  };

  // Speak deterrent line through browser speech synthesis
  const speakDeterrentVoice = () => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    try {
      window.speechSynthesis.cancel();
      const text =
        "Haan beta, kahan pohnche? Auto ka number aur live location track ho raha hai. Main gate pe khada hoon, jaldi pohncho.";
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 0.95;
      utterance.pitch = 0.9;
      utterance.lang = "hi-IN";
      window.speechSynthesis.speak(utterance);
    } catch {
      // Voice synthesis optional
    }
  };

  const triggerCallCountdown = (seconds: number) => {
    setDelaySeconds(seconds);
    setRemainingSeconds(seconds);
    setStage("countdown");

    if (countdownTimerRef.current) clearInterval(countdownTimerRef.current);

    if (seconds === 0) {
      setStage("ringing");
      startRingtone();
      return;
    }

    let left = seconds;
    countdownTimerRef.current = setInterval(() => {
      left -= 1;
      setRemainingSeconds(left);
      if (left <= 0) {
        if (countdownTimerRef.current) clearInterval(countdownTimerRef.current);
        setStage("ringing");
        startRingtone();
      }
    }, 1000);
  };

  const answerCall = () => {
    stopRingtone();
    setStage("connected");
    setCallDuration(0);
    speakDeterrentVoice();

    callDurationTimerRef.current = setInterval(() => {
      setCallDuration((prev) => prev + 1);
    }, 1000);
  };

  const endCall = () => {
    stopRingtone();
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    if (countdownTimerRef.current) clearInterval(countdownTimerRef.current);
    if (callDurationTimerRef.current) clearInterval(callDurationTimerRef.current);
    setStage("idle");
    setCallDuration(0);
  };

  useEffect(() => {
    return () => {
      endCall();
    };
  }, []);

  const formatCallTime = (secs: number) => {
    const mins = Math.floor(secs / 60);
    const s = secs % 60;
    return `${mins.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`;
  };

  return (
    <>
      {/* Full-Screen Ringing Overlay */}
      {stage === "ringing" && (
        <div className="fixed inset-0 z-50 bg-[#0c101b] flex flex-col justify-between p-8 text-white">
          <div className="pt-12 text-center space-y-3">
            <div className="w-24 h-24 mx-auto rounded-full bg-rose-600/30 border-2 border-rose-500 flex items-center justify-center text-white shadow-2xl animate-pulse">
              <User className="w-12 h-12" />
            </div>
            <div>
              <h2 className="text-2xl font-black tracking-tight">{callerName}</h2>
              <p className="text-sm text-gray-400 mt-1">{callerLabel}</p>
            </div>
            <p className="text-xs text-rose-400 font-semibold tracking-wide uppercase pt-2 animate-bounce">
              Incoming Call...
            </p>
          </div>

          <div className="pb-12 flex items-center justify-around">
            <button
              onClick={endCall}
              className="w-18 h-18 rounded-full bg-red-600 hover:bg-red-700 flex items-center justify-center text-white shadow-xl shadow-red-950 transition cursor-pointer"
            >
              <PhoneOff className="w-8 h-8" />
            </button>

            <button
              onClick={answerCall}
              className="w-18 h-18 rounded-full bg-emerald-600 hover:bg-emerald-500 flex items-center justify-center text-white shadow-xl shadow-emerald-950 transition cursor-pointer animate-pulse"
            >
              <Phone className="w-8 h-8" />
            </button>
          </div>
        </div>
      )}

      {/* Full-Screen Active Call Overlay */}
      {stage === "connected" && (
        <div className="fixed inset-0 z-50 bg-[#0c101b] flex flex-col justify-between p-8 text-white">
          <div className="pt-12 text-center space-y-3">
            <div className="w-20 h-20 mx-auto rounded-full bg-gray-800 border border-gray-700 flex items-center justify-center text-white shadow-xl">
              <User className="w-10 h-10 text-gray-300" />
            </div>
            <div>
              <h2 className="text-2xl font-black tracking-tight">{callerName}</h2>
              <p className="text-sm font-semibold text-emerald-400 mt-1">
                {formatCallTime(callDuration)}
              </p>
            </div>
            <div className="flex items-center justify-center gap-1.5 text-xs text-gray-400 pt-2">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              <span>Deterrent Audio Channel Active</span>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4 max-w-xs mx-auto py-8 text-center text-xs text-gray-400">
            <div className="p-3 bg-gray-900/60 rounded-xl border border-gray-800 flex flex-col items-center gap-1">
              <Mic className="w-5 h-5 text-gray-300" />
              <span>Mute</span>
            </div>
            <div className="p-3 bg-gray-900/60 rounded-xl border border-gray-800 flex flex-col items-center gap-1">
              <Volume2 className="w-5 h-5 text-emerald-400" />
              <span>Speaker</span>
            </div>
            <div className="p-3 bg-gray-900/60 rounded-xl border border-gray-800 flex flex-col items-center gap-1">
              <PhoneCall className="w-5 h-5 text-gray-300" />
              <span>Keypad</span>
            </div>
          </div>

          <div className="pb-12 flex justify-center">
            <button
              onClick={endCall}
              className="w-18 h-18 rounded-full bg-red-600 hover:bg-red-700 flex items-center justify-center text-white shadow-xl shadow-red-950 transition cursor-pointer"
            >
              <PhoneOff className="w-8 h-8" />
            </button>
          </div>
        </div>
      )}

      {/* Main Toolkit Card */}
      <div className="bg-[#111827] border border-gray-800 rounded-2xl p-4 shadow-xl flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              <span className="w-8 h-8 rounded-lg bg-pink-950 border border-pink-800 flex items-center justify-center text-pink-400">
                <PhoneCall className="w-4 h-4" />
              </span>
              <h3 className="text-sm font-bold text-white">Fake Call Companion</h3>
            </div>
            {stage === "countdown" && (
              <span className="flex items-center gap-1 text-[11px] font-bold text-amber-400 bg-amber-950/80 px-2 py-0.5 rounded-full border border-amber-800">
                <Clock className="w-3 h-3" />
                Ringing in {remainingSeconds}s
              </span>
            )}
          </div>
          <p className="text-xs text-gray-400 leading-relaxed mb-3">
            Simulate an authentic incoming call in uneasy taxi/auto rides. Playing deterrent dialog to driver establishes that your live GPS is monitored by family or police.
          </p>

          {/* Caller Presets */}
          <div className="flex items-center gap-1.5 mb-3">
            {PRESET_CALLERS.map((preset) => (
              <button
                key={preset.id}
                onClick={() => {
                  setCallerName(preset.name);
                  setCallerLabel(preset.label);
                }}
                className={`text-[11px] font-semibold px-2 py-1 rounded-lg border transition cursor-pointer ${
                  callerName === preset.name
                    ? "bg-rose-950 text-rose-300 border-rose-800"
                    : "bg-gray-800/80 text-gray-400 border-gray-700 hover:text-white"
                }`}
              >
                {preset.name.split(" ")[0]}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-2">
          {stage !== "countdown" ? (
            <>
              <button
                onClick={() => triggerCallCountdown(0)}
                className="flex-1 py-2 px-3 bg-pink-700 hover:bg-pink-600 text-white font-bold text-xs rounded-xl shadow-md transition cursor-pointer text-center"
              >
                Call Now
              </button>
              <button
                onClick={() => triggerCallCountdown(10)}
                className="py-2 px-3 bg-gray-800 hover:bg-gray-700 text-gray-200 font-bold text-xs rounded-xl border border-gray-700 transition cursor-pointer"
              >
                In 10s
              </button>
              <button
                onClick={() => triggerCallCountdown(30)}
                className="py-2 px-3 bg-gray-800 hover:bg-gray-700 text-gray-200 font-bold text-xs rounded-xl border border-gray-700 transition cursor-pointer"
              >
                In 30s
              </button>
            </>
          ) : (
            <button
              onClick={endCall}
              className="w-full py-2 px-3 bg-red-950/80 hover:bg-red-900 text-red-200 border border-red-800 font-bold text-xs rounded-xl transition cursor-pointer text-center"
            >
              Cancel Fake Call ({remainingSeconds}s)
            </button>
          )}
        </div>
      </div>
    </>
  );
}
