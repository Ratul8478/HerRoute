"use client";

import React, { useState, useRef, useEffect } from "react";
import { Volume2, VolumeX, ShieldAlert, Sparkles } from "lucide-react";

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
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const ctx = new AudioCtx();
      audioCtxRef.current = ctx;

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.85, ctx.currentTime);
      gain.connect(ctx.destination);
      gainRef.current = gain;

      // Two piercing oscillators for maximum deterrent resonance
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

      // Visual Strobe trigger
      strobeIntervalRef.current = setInterval(() => {
        setStrobeState((prev) => !prev);
      }, 150);

      // Hardware vibration pattern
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

    if ("vibrate" in navigator) {
      navigator.vibrate(0);
    }

    setIsActive(false);
    setStrobeState(false);
  };

  // Cleanup on component unmount
  useEffect(() => {
    return () => {
      stopSiren();
    };
  }, []);

  return (
    <>
      {/* Visual Strobe Overlay when active */}
      {isActive && (
        <div
          className={`fixed inset-0 z-50 pointer-events-none transition-colors duration-75 ${
            strobeState ? "bg-red-600/70" : "bg-white/80"
          }`}
          style={{ mixBlendMode: "screen" }}
        />
      )}

      <div className="bg-[#111827] border border-gray-800 rounded-2xl p-4 shadow-xl flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              <span className="w-8 h-8 rounded-lg bg-red-950 border border-red-800 flex items-center justify-center text-red-400">
                <ShieldAlert className="w-4 h-4" />
              </span>
              <h3 className="text-sm font-bold text-white">Emergency Deterrent Siren</h3>
            </div>
            {isActive && (
              <span className="flex items-center gap-1 text-[11px] font-bold text-red-400 bg-red-950/80 px-2 py-0.5 rounded-full border border-red-800 animate-pulse">
                <Sparkles className="w-3 h-3" />
                BLASTING
              </span>
            )}
          </div>
          <p className="text-xs text-gray-400 leading-relaxed mb-4">
            Emits a piercing dual-tone police-frequency audio alarm and visual high-contrast screen strobe to attract public & police attention in threatening situations.
          </p>
        </div>

        <div>
          {!isActive ? (
            <button
              onClick={startSiren}
              className="w-full flex items-center justify-center gap-2 py-2.5 px-4 bg-red-600 hover:bg-red-500 text-white font-bold text-xs rounded-xl shadow-lg shadow-red-950 transition cursor-pointer"
            >
              <Volume2 className="w-4 h-4" />
              <span>Sound Siren + Strobe</span>
            </button>
          ) : (
            <button
              onClick={stopSiren}
              className="w-full flex items-center justify-center gap-2 py-2.5 px-4 bg-gray-200 hover:bg-white text-gray-900 font-black text-xs rounded-xl shadow-2xl transition cursor-pointer"
            >
              <VolumeX className="w-4 h-4 text-red-600" />
              <span>SILENCE SIREN</span>
            </button>
          )}
        </div>
      </div>
    </>
  );
}
