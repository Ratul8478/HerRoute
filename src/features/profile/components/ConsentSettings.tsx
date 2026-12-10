"use client";

import { useState } from "react";
import { ShieldCheck, Clock, Share2, MapPin, Bell } from "lucide-react";
import { toggleConsentAction } from "../actions";

interface ConsentItem {
  purposeCode: "scheduled_checkin" | "trusted_contact_share" | "community_reporting" | "push_notifications";
  title: string;
  description: string;
  icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
  isGranted: boolean;
}

export function ConsentSettings({ activeConsents }: { activeConsents: string[] }) {
  const [consents, setConsents] = useState<ConsentItem[]>([
    {
      purposeCode: "scheduled_checkin",
      title: "Scheduled trip check-in alerts",
      description: "Monitor check-in deadlines and alert trusted contacts if a grace window expires.",
      icon: Clock,
      isGranted: activeConsents.includes("scheduled_checkin"),
    },
    {
      purposeCode: "trusted_contact_share",
      title: "Trusted contacts data access",
      description: "Permit designated emergency contacts to view active itinerary stops and check-in timestamps.",
      icon: Share2,
      isGranted: activeConsents.includes("trusted_contact_share"),
    },
    {
      purposeCode: "community_reporting",
      title: "Community safety contributions",
      description: "Store fuzzed coordinates when submitting public street-lighting or safe-haven notes.",
      icon: MapPin,
      isGranted: activeConsents.includes("community_reporting"),
    },
    {
      purposeCode: "push_notifications",
      title: "Device alerts & reminders",
      description: "Deliver check-in countdown reminders and regional weather alerts.",
      icon: Bell,
      isGranted: activeConsents.includes("push_notifications"),
    },
  ]);

  const [loadingCode, setLoadingCode] = useState<string | null>(null);

  const handleToggle = async (purposeCode: ConsentItem["purposeCode"], currentStatus: boolean) => {
    setLoadingCode(purposeCode);
    try {
      const nextStatus = !currentStatus;
      const res = await toggleConsentAction({ purposeCode, granted: nextStatus });
      if (res.success) {
        setConsents((prev) =>
          prev.map((item) =>
            item.purposeCode === purposeCode ? { ...item, isGranted: nextStatus } : item
          )
        );
      }
    } finally {
      setLoadingCode(null);
    }
  };

  return (
    <div className="p-6 rounded-[14px] bg-[#FFFFFF] border border-[rgba(31,27,22,0.09)] border-t-[3px] border-t-[#15803D] shadow-[0_2px_6px_rgba(31,27,22,0.04)]">
      <div className="flex items-center gap-2 mb-1">
        <span className="w-7 h-7 rounded-[7px] bg-[#E7F7EE] text-[#15803D] flex items-center justify-center shrink-0">
          <ShieldCheck className="w-4 h-4" strokeWidth={1.6} />
        </span>
        <h2 className="text-[16px] font-semibold text-[#1F1B16]">
          DPDP privacy &amp; consent controls
        </h2>
      </div>
      <p className="text-[13px] text-[#5E554A] mb-5 leading-[1.55]">
        Under India&apos;s <strong className="font-semibold text-[#1F1B16]">DPDP Act, 2023</strong>, grant or withdraw optional processing consents at any time.
      </p>

      <div className="divide-y divide-[rgba(31,27,22,0.08)] border-t border-[rgba(31,27,22,0.08)]">
        {consents.map((item) => {
          const Icon = item.icon;
          const isLoading = loadingCode === item.purposeCode;

          return (
            <div key={item.purposeCode} className="py-4 first:pt-4 last:pb-0 flex items-start justify-between gap-4">
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-[8px] bg-[#EAEFFA] border border-[#2B4C8C]/20 flex items-center justify-center shrink-0 text-[#2B4C8C] mt-0.5">
                  <Icon className="w-4 h-4" strokeWidth={1.6} />
                </div>
                <div>
                  <h3 className="text-[14px] font-semibold text-[#1F1B16]">{item.title}</h3>
                  <p className="text-[12.5px] text-[#5E554A] mt-0.5 leading-[1.5]">{item.description}</p>
                </div>
              </div>

              <button
                type="button"
                role="switch"
                aria-checked={item.isGranted}
                aria-label={`Toggle ${item.title}`}
                onClick={() => handleToggle(item.purposeCode, item.isGranted)}
                disabled={isLoading}
                className={`relative inline-flex h-8 w-14 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-[background-color] duration-150 ${
                  item.isGranted ? "bg-[#15803D]" : "bg-[#D5CCC0]"
                } ${isLoading ? "opacity-50" : ""}`}
              >
                <span
                  className={`pointer-events-none inline-block h-6 w-6 transform rounded-full bg-[#FFFFFF] shadow-[0_1px_2px_rgba(31,27,22,0.2)] transition-transform duration-150 ${
                    item.isGranted ? "translate-x-6" : "translate-x-0.5"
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
