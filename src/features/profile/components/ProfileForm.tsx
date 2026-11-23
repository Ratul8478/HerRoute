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

      if (!res.success) {
        setFeedback({ type: "error", message: res.error.message });
      } else {
        setFeedback({ type: "success", message: "Profile updated successfully." });
      }
    } catch {
      setFeedback({ type: "error", message: "An unexpected network error occurred." });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="p-6 rounded-2xl bg-gray-900/80 border border-gray-800 shadow-xl">
      <h2 className="text-lg font-bold text-white mb-1 flex items-center gap-2">
        <User className="w-5 h-5 text-rose-500" /> Traveler Identity & Emergency Bio
      </h2>
      <p className="text-xs text-gray-400 mb-6">
        This information is shared with your designated trusted contacts only when a check-in is missed or an emergency shortcut is triggered.
      </p>

      {feedback && (
        <div
          className={`p-3.5 mb-6 rounded-xl text-xs flex items-center gap-2 ${
            feedback.type === "success"
              ? "bg-emerald-950/40 border border-emerald-800/40 text-emerald-300"
              : "bg-rose-950/40 border border-rose-800/40 text-rose-300"
          }`}
        >
          {feedback.type === "success" ? (
            <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-400" />
          ) : (
            <AlertCircle className="w-4 h-4 shrink-0 text-rose-400" />
          )}
          <span>{feedback.message}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-xs font-semibold text-gray-300 mb-1.5">Display Name</label>
          <input
            type="text"
            required
            value={displayName}
            onChange={(e) => setDisplayName(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl bg-gray-950 border border-gray-800 text-sm text-white placeholder-gray-600 focus:outline-none focus:border-rose-500 transition"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-gray-300 mb-1.5">Home City (India)</label>
          <div className="relative">
            <MapPin className="w-4 h-4 text-gray-500 absolute left-3 top-3 pointer-events-none" />
            <input
              type="text"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              placeholder="e.g. Bengaluru, Karnataka"
              className="w-full pl-9 pr-3.5 py-2.5 rounded-xl bg-gray-950 border border-gray-800 text-sm text-white placeholder-gray-600 focus:outline-none focus:border-rose-500 transition"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-gray-300 mb-1.5 flex items-center justify-between">
            <span className="flex items-center gap-1.5">
              <HeartPulse className="w-3.5 h-3.5 text-rose-400" /> Emergency Bio & Critical Medical Notes
            </span>
            <span className="text-[11px] text-gray-500">{emergencyBio.length}/300</span>
          </label>
          <textarea
            rows={3}
            value={emergencyBio}
            onChange={(e) => setEmergencyBio(e.target.value)}
            placeholder="e.g. Blood Group O+, Asthma inhaler in backpack, Emergency contact: Sister Priya (+91 9876543210)"
            className="w-full px-3.5 py-2.5 rounded-xl bg-gray-950 border border-gray-800 text-sm text-white placeholder-gray-600 focus:outline-none focus:border-rose-500 transition resize-none"
          />
          <span className="text-[11px] text-gray-500 block mt-1">
            Crucial context for first responders or family if you trigger an emergency alert.
          </span>
        </div>

        <button
          type="submit"
          disabled={isLoading}
          className="px-6 py-2.5 rounded-xl bg-rose-700 hover:bg-rose-600 disabled:opacity-50 text-white font-semibold text-xs shadow-md shadow-rose-950 transition flex items-center gap-2 cursor-pointer"
        >
          {isLoading && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
          Save Profile Changes
        </button>
      </form>
    </div>
  );
}
