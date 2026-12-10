"use client";

import React, { useState, useEffect, useRef } from "react";
import { Phone, PhoneOff, PhoneCall, User, Clock, ShieldCheck, Mic, Volume2 } from "lucide-react";

type CallStage = "idle" | "countdown" | "ringing" | "connected";

const PRESET_CALLERS = [
  { id: "papa", name: "Papa (Dad)", label: "Mobile · Home" },
  { id: "bhaiya", name: "Bhaiya (Brother)", label: "Mobile · Family" },
  { id: "police", name: "Inspector Sharma", label: "Police Commissionerate Desk" },
];

export function FakeCallSimulator() {
  const [stage, setStage] = useState<CallStage>("idle");
  const [callerName, setCallerName] = useState<string>("Papa (Dad)");
  const [callerLabel, setCallerLabel] = useState<string>("Mobile · Home");
  const [remainingSeconds, setRemainingSeconds] = useState<number>(5);
  const [callDuration, setCallDuration] = useState<number>(0);

  const countdownTimerRef = useRef<NodeJS.Timeout | null>(null);
  const callDurationTimerRef = useRef<NodeJS.Timeout | null>(null);
  const ringAudioCtxRef = useRef<AudioContext | null>(null);
  const ringOscRef = useRef<OscillatorNode | null>(null);

  const startRingtone = () => {
    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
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

      if ("vibrate" in navigator) navigator.vibrate([1000, 500, 1000, 500]);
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
    } catch {}
    if ("vibrate" in navigator) navigator.vibrate(0);
  };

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
    } catch {}
  };

  const triggerCallCountdown = (seconds: number) => {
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
    callDurationTimerRef.current = setInterval(() => setCallDuration((prev) => prev + 1), 1000);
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
    const countdownTimer = countdownTimerRef;
    const durationTimer = callDurationTimerRef;
    const audioCtx = ringAudioCtxRef;
    const osc = ringOscRef;
    return () => {
      try {
        osc.current?.stop();
        osc.current?.disconnect();
        if (audioCtx.current && audioCtx.current.state !== "closed") {
          audioCtx.current.close();
        }
      } catch {}
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
      if (countdownTimer.current) clearInterval(countdownTimer.current);
      if (durationTimer.current) clearInterval(durationTimer.current);
    };
  }, []);

  const formatCallTime = (secs: number) => {
    const mins = Math.floor(secs / 60);
    const s = secs % 60;
    return `${mins.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`;
  };

  return (
    <>
      {stage === "ringing" && (
        <div className="fixed inset-0 z-50 bg-[#141415] flex flex-col justify-between p-8 text-[#EDEDED]">
          <div className="pt-12 text-center space-y-3">
            <div className="w-20 h-20 mx-auto rounded-full bg-[#232325] border border-[rgba(255,255,255,0.12)] flex items-center justify-center">
              <User className="w-9 h-9 text-[#EDEDED]" strokeWidth={1.5} />
            </div>
            <div>
              <h2 className="text-[24px] font-medium tracking-[-0.02em]">{callerName}</h2>
              <p className="text-[14px] text-[#A1A1A6] mt-1">{callerLabel}</p>
            </div>
            <p className="text-[13px] text-[#E5484D] pt-2">Incoming call</p>
          </div>

          <div className="pb-12 flex items-center justify-around max-w-sm mx-auto w-full">
            <button
              type="button"
              onClick={endCall}
              aria-label="Decline call"
              className="w-16 h-16 rounded-full bg-[#DC2626] hover:bg-[#B91C1C] flex items-center justify-center text-white cursor-pointer"
            >
              <PhoneOff className="w-7 h-7" strokeWidth={1.5} />
            </button>

            <button
              type="button"
              onClick={answerCall}
              aria-label="Answer call"
              className="w-16 h-16 rounded-full bg-[#16A34A] hover:bg-[#15803D] flex items-center justify-center text-white cursor-pointer"
            >
              <Phone className="w-7 h-7" strokeWidth={1.5} />
            </button>
          </div>
        </div>
      )}

      {stage === "connected" && (
        <div className="fixed inset-0 z-50 bg-[#141415] flex flex-col justify-between p-8 text-[#EDEDED]">
          <div className="pt-12 text-center space-y-3">
            <div className="w-20 h-20 mx-auto rounded-full bg-[#232325] border border-[rgba(255,255,255,0.1)] flex items-center justify-center">
              <User className="w-9 h-9 text-[#A1A1A6]" strokeWidth={1.5} />
            </div>
            <div>
              <h2 className="text-[24px] font-medium tracking-[-0.02em]">{callerName}</h2>
              <p className="font-mono text-[14px] tabular-nums text-[#4CC38A] mt-1">
                {formatCallTime(callDuration)}
              </p>
            </div>
            <div className="flex items-center justify-center gap-1.5 text-[12.5px] text-[#A1A1A6] pt-2">
              <ShieldCheck className="w-4 h-4 text-[#4CC38A]" strokeWidth={1.5} />
              <span>Voice deterrent active</span>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3 max-w-xs mx-auto w-full py-8 text-center text-[12px] text-[#A1A1A6]">
            <div className="p-3 bg-[#19191B] rounded-[10px] border border-[rgba(255,255,255,0.08)] flex flex-col items-center gap-1.5">
              <Mic className="w-4 h-4 text-[#EDEDED]" strokeWidth={1.5} />
              <span>Mute</span>
            </div>
            <div className="p-3 bg-[#19191B] rounded-[10px] border border-[rgba(255,255,255,0.08)] flex flex-col items-center gap-1.5">
              <Volume2 className="w-4 h-4 text-[#4CC38A]" strokeWidth={1.5} />
              <span>Speaker</span>
            </div>
            <div className="p-3 bg-[#19191B] rounded-[10px] border border-[rgba(255,255,255,0.08)] flex flex-col items-center gap-1.5">
              <PhoneCall className="w-4 h-4 text-[#EDEDED]" strokeWidth={1.5} />
              <span>Keypad</span>
            </div>
          </div>

          <div className="pb-12 flex justify-center">
            <button
              type="button"
              onClick={endCall}
              aria-label="End call"
              className="w-16 h-16 rounded-full bg-[#DC2626] hover:bg-[#B91C1C] flex items-center justify-center text-white cursor-pointer"
            >
              <PhoneOff className="w-7 h-7" strokeWidth={1.5} />
            </button>
          </div>
        </div>
      )}

      <div className="bg-[#FFFFFF] border border-[rgba(31,27,22,0.1)] border-t-[3px] border-t-[#2B4C8C] rounded-[12px] p-4 shadow-[0_2px_6px_rgba(14,77,82,0.05)] flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between gap-2 mb-2">
            <div className="flex items-center gap-2.5">
              <span className="w-8 h-8 rounded-[8px] bg-[#EAEFFA] border border-[#2B4C8C]/25 flex items-center justify-center text-[#2B4C8C]">
                <PhoneCall className="w-4 h-4" strokeWidth={1.6} />
              </span>
              <h3 className="text-[14.5px] font-medium text-[#1F1B16]">Fake call companion</h3>
            </div>
            {stage === "countdown" && (
              <span className="flex items-center gap-1 font-mono text-[11px] font-medium text-[#92400E] bg-[#FEF3DC] border border-[#D97706]/30 px-2 py-0.5 rounded-[5px] tabular-nums">
                <Clock className="w-3 h-3" strokeWidth={1.5} />
                {remainingSeconds}s
              </span>
            )}
          </div>
          <p className="text-[13px] text-[#5E554A] leading-[1.5] mb-3">
            Trigger a simulated incoming call with Hindi/English deterrent voice indicating live family tracking.
          </p>

          <div className="flex items-center gap-1.5 mb-3 flex-wrap">
            {PRESET_CALLERS.map((preset) => (
              <button
                key={preset.id}
                type="button"
                onClick={() => {
                  setCallerName(preset.name);
                  setCallerLabel(preset.label);
                }}
                className={`text-[12px] font-medium h-9 px-3 rounded-[6px] border transition-[background-color,color,border-color] duration-150 cursor-pointer ${
                  callerName === preset.name
                    ? "bg-[#2B4C8C] text-[#FFFFFF] border-[#2B4C8C]"
                    : "bg-[#EAEFFA]/60 text-[#1E3A6E] border-[#2B4C8C]/20 hover:bg-[#EAEFFA]"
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
                type="button"
                onClick={() => triggerCallCountdown(0)}
                className="flex-1 h-11 sm:h-9 px-3 bg-[#2B4C8C] hover:bg-[#1E3A6E] text-[#FFFFFF] font-medium text-[13px] rounded-[8px] transition-[background-color] duration-150 cursor-pointer"
              >
                Call now
              </button>
              <button
                type="button"
                onClick={() => triggerCallCountdown(10)}
                className="h-11 sm:h-9 px-2.5 bg-[#F5EFE6] hover:bg-[#EAEFFA] text-[#1E3A6E] font-mono text-[12px] rounded-[8px] border border-[#2B4C8C]/20 cursor-pointer tabular-nums"
              >
                10s
              </button>
              <button
                type="button"
                onClick={() => triggerCallCountdown(30)}
                className="h-11 sm:h-9 px-2.5 bg-[#F5EFE6] hover:bg-[#EAEFFA] text-[#1E3A6E] font-mono text-[12px] rounded-[8px] border border-[#2B4C8C]/20 cursor-pointer tabular-nums"
              >
                30s
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={endCall}
              className="w-full h-11 sm:h-9 px-3 bg-[#FDECEC] hover:bg-[#FADADA] text-[#99261E] border border-[#B8332A]/25 font-medium text-[13px] rounded-[8px] cursor-pointer tabular-nums"
            >
              Cancel incoming call ({remainingSeconds}s)
            </button>
          )}
        </div>
      </div>
    </>
  );
}
