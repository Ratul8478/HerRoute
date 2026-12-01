"use client";

import { useState } from "react";
import { User, MapPin, HeartPulse, Loader2, CheckCircle2, AlertCircle } from "lucide-react";
import { updateProfileAction } from "../actions";

interface ProfileFormProps {
  initialData: {
    displayName: string;
    emergencyBio: string | null;
    city: string | null;
  };
}

export function ProfileForm({ initialData }: ProfileFormProps) {
  const [displayName, setDisplayName] = useState(initialData.displayName);
  const [emergencyBio, setEmergencyBio] = useState(initialData.emergencyBio || "");
  const [city, setCity] = useState(initialData.city || "");
  const [isLoading, setIsLoading] = useState(false);
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; message: string } | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    setIsLoading(true);

    try {
      const res = await updateProfileAction({
        displayName,
        emergencyBio: emergencyBio || undefined,
        city: city || undefined,
      });
      setFeedback(
        res.success
          ? { type: "success", message: "Profile updated." }
          : { type: "error", message: res.error.message }
      );
    } catch {
      setFeedback({ type: "error", message: "Network error while saving profile." });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="p-6 rounded-[14px] bg-[#FFFFFF] border border-[rgba(31,27,22,0.09)] border-t-[3px] border-t-[#7C2D56] shadow-[0_2px_6px_rgba(31,27,22,0.04)]">
      <h2 className="text-[16px] font-semibold text-[#1F1B16] mb-1 flex items-center gap-2">
        <span className="w-7 h-7 rounded-[7px] bg-[#F8EAF1] text-[#7C2D56] flex items-center justify-center shrink-0">
          <User className="w-4 h-4" strokeWidth={1.6} />
        </span>
        <span>Traveler identity &amp; emergency bio</span>
      </h2>
      <p className="text-[13px] text-[#5E554A] mb-5">
        Shared with designated trusted contacts only when a check-in escalates or SOS is triggered.
      </p>

      {feedback && (
        <div
          className={`p-3 mb-5 rounded-[8px] text-[13px] flex items-center gap-2 border ${
            feedback.type === "success"
              ? "bg-[#E7F7EE] border-[#15803D]/25 text-[#115E31]"
              : "bg-[#FDECEC] border-[#D9382E]/30 text-[#9B271F]"
          }`}
        >
          {feedback.type === "success" ? (
            <CheckCircle2 className="w-4 h-4 shrink-0" strokeWidth={1.5} />
          ) : (
            <AlertCircle className="w-4 h-4 shrink-0" strokeWidth={1.5} />
          )}
          <span>{feedback.message}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-[13px] font-semibold text-[#1F1B16] mb-1.5">Display name</label>
          <input
            type="text"
            required
            value={displayName}
            onChange={(e) => setDisplayName(e.target.value)}
            className="w-full h-10 px-3.5 rounded-[8px] bg-[#FAF7F2] border border-[rgba(31,27,22,0.14)] text-[14px] text-[#1F1B16] focus:outline-none focus:bg-[#FFFFFF] focus:border-[#7C2D56]"
          />
        </div>

        <div>
          <label className="block text-[13px] font-semibold text-[#1F1B16] mb-1.5">
            Home city (India)
          </label>
          <div className="relative">
            <MapPin className="w-4 h-4 text-[#7C2D56] absolute left-3 top-3 pointer-events-none" strokeWidth={1.5} />
            <input
              type="text"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              placeholder="Bengaluru, Karnataka"
              className="w-full h-10 pl-9 pr-3.5 rounded-[8px] bg-[#FAF7F2] border border-[rgba(31,27,22,0.14)] text-[14px] text-[#1F1B16] placeholder-[#6E655A] focus:outline-none focus:bg-[#FFFFFF] focus:border-[#7C2D56]"
            />
          </div>
        </div>

        <div>
          <label className="text-[13px] font-semibold text-[#1F1B16] mb-1.5 flex items-center justify-between">
            <span className="flex items-center gap-1.5">
              <HeartPulse className="w-4 h-4 text-[#B8332A]" strokeWidth={1.6} />
              <span>Emergency bio &amp; medical notes</span>
            </span>
            <span className="font-mono text-[11.5px] text-[#6E655A] tabular-nums">
              {emergencyBio.length}/300
            </span>
          </label>
          <textarea
            rows={3}
            value={emergencyBio}
            onChange={(e) => setEmergencyBio(e.target.value)}
            placeholder="Blood group, asthma inhaler location, primary emergency contact"
            className="w-full p-3.5 rounded-[8px] bg-[#FAF7F2] border border-[rgba(31,27,22,0.14)] text-[13.5px] text-[#1F1B16] placeholder-[#6E655A] focus:outline-none focus:bg-[#FFFFFF] focus:border-[#7C2D56] resize-none"
          />
        </div>

        <button
          type="submit"
          disabled={isLoading}
          className="h-9 px-4 rounded-[8px] bg-[#5E1D3F] hover:bg-[#47132E] disabled:opacity-50 text-[#FFFFFF] font-medium text-[13px] flex items-center gap-2 cursor-pointer transition-[background-color] duration-150"
        >
          {isLoading && <Loader2 className="w-3.5 h-3.5 animate-spin" strokeWidth={1.5} />}
          <span>Save profile changes</span>
        </button>
      </form>
    </div>
  );
}
