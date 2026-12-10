"use client";

import React, { useState, useRef, useEffect } from "react";
import { Volume2, VolumeX, ShieldAlert } from "lucide-react";

export function EmergencyAudioSiren() {
  const [isActive, setIsActive] = useState<boolean>(false);
  const [strobeState, setStrobeState] = useState<boolean>(false);

  const audioCtxRef = useRef<AudioContext | null>(null);
  const osc1Ref = useRef<OscillatorNode | null>(null);
  const osc2Ref = useRef<OscillatorNode | null>(null);
  const gainRef = useRef<GainNode | null>(null);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const strobeIntervalRef = useRef<NodeJS.Timeout | null>(null);

  const startSiren = () => {
    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const ctx = new AudioCtx();
      audioCtxRef.current = ctx;

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.85, ctx.currentTime);
      gain.connect(ctx.destination);
      gainRef.current = gain;

      const osc1 = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      osc1.type = "sawtooth";
      osc2.type = "square";
      osc1.frequency.setValueAtTime(800, ctx.currentTime);
      osc2.frequency.setValueAtTime(1200, ctx.currentTime);

      osc1.connect(gain);
      osc2.connect(gain);
      osc1.start();
      osc2.start();

      osc1Ref.current = osc1;
      osc2Ref.current = osc2;

      let highPitch = false;
      intervalRef.current = setInterval(() => {
        if (!audioCtxRef.current) return;
        const now = audioCtxRef.current.currentTime;
        if (highPitch) {
          osc1.frequency.exponentialRampToValueAtTime(750, now + 0.25);
          osc2.frequency.exponentialRampToValueAtTime(1100, now + 0.25);
        } else {
          osc1.frequency.exponentialRampToValueAtTime(1350, now + 0.25);
          osc2.frequency.exponentialRampToValueAtTime(1800, now + 0.25);
        }
        highPitch = !highPitch;
      }, 350);

      strobeIntervalRef.current = setInterval(() => {
        setStrobeState((prev) => !prev);
      }, 150);

      if ("vibrate" in navigator) {
        navigator.vibrate([400, 100, 400, 100, 600]);
      }

      setIsActive(true);
    } catch (err) {
      console.error("AudioContext initialization error:", err);
    }
  };

  const stopSiren = () => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
    if (strobeIntervalRef.current) {
      clearInterval(strobeIntervalRef.current);
      strobeIntervalRef.current = null;
    }

    try {
      if (osc1Ref.current) {
        osc1Ref.current.stop();
        osc1Ref.current.disconnect();
        osc1Ref.current = null;
      }
      if (osc2Ref.current) {
        osc2Ref.current.stop();
        osc2Ref.current.disconnect();
        osc2Ref.current = null;
      }
      if (audioCtxRef.current && audioCtxRef.current.state !== "closed") {
        audioCtxRef.current.close();
        audioCtxRef.current = null;
      }
    } catch (err) {
      console.warn("AudioContext closing notice:", err);
    }

    if ("vibrate" in navigator) navigator.vibrate(0);

    setIsActive(false);
    setStrobeState(false);
  };

  useEffect(() => {
    return () => {
      stopSiren();
    };
  }, []);

  return (
    <>
      {isActive && (
        <div
          className={`fixed inset-0 z-50 pointer-events-none ${
            strobeState ? "bg-red-600/65" : "bg-white/75"
          }`}
          style={{ mixBlendMode: "screen" }}
        />
      )}

      <div className="bg-[#FFFFFF] border border-[rgba(31,27,22,0.1)] border-t-[3px] border-t-[#B8332A] rounded-[12px] p-4 shadow-[0_2px_6px_rgba(14,77,82,0.05)] flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between gap-2 mb-2">
            <div className="flex items-center gap-2.5">
              <span className="w-8 h-8 rounded-[8px] bg-[#FDECEC] border border-[#B8332A]/25 flex items-center justify-center text-[#B8332A]">
                <ShieldAlert className="w-4 h-4" strokeWidth={1.6} />
              </span>
              <h3 className="text-[14.5px] font-medium text-[#1F1B16]">Deterrent siren</h3>
            </div>
            {isActive && (
              <span className="font-mono text-[11px] font-medium text-[#99261E] bg-[#FDECEC] border border-[#B8332A]/20 px-2 py-0.5 rounded-[5px]">
                Active
              </span>
            )}
          </div>
          <p className="text-[13px] text-[#5E554A] leading-[1.5] mb-4">
            Dual-tone alarm and high-contrast screen flash to draw nearby bystander or police attention.
          </p>
        </div>

        {!isActive ? (
          <button
            type="button"
            onClick={startSiren}
            className="w-full h-11 sm:h-9 px-3.5 bg-[#B8332A] hover:bg-[#9B271F] text-[#FDFBF7] font-medium text-[13px] rounded-[8px] flex items-center justify-center gap-2 transition-[background-color] duration-150 cursor-pointer"
          >
            <Volume2 className="w-4 h-4" strokeWidth={1.5} />
            <span>Sound siren + strobe</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={stopSiren}
            className="w-full h-11 sm:h-9 px-3.5 bg-[#1F1B16] hover:bg-[#332D25] text-[#FDFBF7] font-medium text-[13px] rounded-[8px] flex items-center justify-center gap-2 transition-[background-color] duration-150 cursor-pointer"
          >
            <VolumeX className="w-4 h-4" strokeWidth={1.5} />
            <span>Silence siren</span>
          </button>
        )}
      </div>
    </>
  );
}
