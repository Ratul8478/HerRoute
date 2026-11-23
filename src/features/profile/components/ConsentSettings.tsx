"use client";

import { useState } from "react";
import { ShieldCheck, Clock, Share2, MapPin, Bell, Loader2 } from "lucide-react";
import { toggleConsentAction } from "../actions";

interface ConsentItem {
  purposeCode: "scheduled_checkin" | "trusted_contact_share" | "community_reporting" | "push_notifications";
  title: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
  isGranted: boolean;
}

export function ConsentSettings({
  activeConsents,
}: {
  activeConsents: string[];
}) {
  const [consents, setConsents] = useState<ConsentItem[]>([
    {
      purposeCode: "scheduled_checkin",
      title: "Scheduled Trip Check-In Alerts",
      description: "Allow HerRoute to monitor check-in schedules and automatically dispatch alert notifications if you miss a grace period.",
      icon: Clock,
      isGranted: activeConsents.includes("scheduled_checkin"),
    },
    {
      purposeCode: "trusted_contact_share",
      title: "Trusted Contacts Data Access",
      description: "Permit designated emergency contacts to view your active trip itinerary and check-in confirmation logs.",
      icon: Share2,
      isGranted: activeConsents.includes("trusted_contact_share"),
    },
    {
      purposeCode: "community_reporting",
      title: "Community Safety Contributions",
      description: "Store fuzzed geographic coordinates when you submit ground observations (street lighting, safe havens, harassment warnings).",
      icon: MapPin,
      isGranted: activeConsents.includes("community_reporting"),
    },
    {
      purposeCode: "push_notifications",
      title: "Web Push & Mobile Notifications",
      description: "Receive high-priority check-in reminders and local safety advisories directly on your device.",
      icon: Bell,
      isGranted: activeConsents.includes("push_notifications"),
    },
  ]);

  const [loadingCode, setLoadingCode] = useState<string | null>(null);

  const handleToggle = async (purposeCode: ConsentItem["purposeCode"], currentStatus: boolean) => {
    setLoadingCode(purposeCode);
    try {
      const nextStatus = !currentStatus;
      const res = await toggleConsentAction({
        purposeCode,
        granted: nextStatus,
      });

      if (res.success) {
        setConsents((prev) =>
          prev.map((item) =>
            item.purposeCode === purposeCode
              ? { ...item, isGranted: nextStatus }
              : item
          )
        );
      }
    } finally {
      setLoadingCode(null);
    }
  };

  return (
    <div className="p-6 rounded-2xl bg-gray-900/80 border border-gray-800 shadow-xl">
      <div className="flex items-center gap-2 mb-1">
        <ShieldCheck className="w-5 h-5 text-emerald-400" />
        <h2 className="text-lg font-bold text-white">DPDP Privacy & Consent Controls</h2>
      </div>
      <p className="text-xs text-gray-400 mb-6 leading-relaxed">
        Under India&apos;s <strong>Digital Personal Data Protection (DPDP) Act, 2023</strong>, you retain full ownership of your data. You may grant or withdraw specific processing consents at any time.
      </p>

      <div className="space-y-4">
        {consents.map((item) => {
          const Icon = item.icon;
          const isLoading = loadingCode === item.purposeCode;

          return (
            <div
              key={item.purposeCode}
              className="p-4 rounded-xl bg-gray-950/60 border border-gray-800 flex items-start justify-between gap-4"
            >
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-lg bg-gray-800 flex items-center justify-center shrink-0 text-gray-300 mt-0.5">
                  <Icon className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-white">{item.title}</h3>
                  <p className="text-xs text-gray-400 mt-0.5 leading-relaxed">{item.description}</p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => handleToggle(item.purposeCode, item.isGranted)}
                disabled={isLoading}
                className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                  item.isGranted ? "bg-rose-700" : "bg-gray-800"
                } ${isLoading ? "opacity-50" : ""}`}
              >
                <span
                  className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                    item.isGranted ? "translate-x-5" : "translate-x-0"
                  }`}
                />
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
