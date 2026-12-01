"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { CheckCircle2, Users, Radio, Navigation, X, ArrowRight } from "lucide-react";

const STORAGE_KEY = "herroute_onboarding_dismissed_v1";
const COMPLETED_KEY = "herroute_onboarding_steps_v1";

const STEPS = [
  {
    id: "contacts",
    title: "Add a trusted contact",
    description: "Set up 1–2 family or friend numbers for check-in escalations.",
    href: "/trusted-contacts",
    icon: Users,
  },
  {
    id: "sos",
    title: "Test GPS SOS & Medical QR",
    description: "Verify location lock and generate your emergency medical pass.",
    href: "/emergency",
    icon: Radio,
  },
  {
    id: "guardian",
    title: "Try Live Journey Guardian",
    description: "Start a route monitor and generate a live tracking link.",
    href: "/active-journey",
    icon: Navigation,
  },
] as const;

export function OnboardingChecklist() {
  const [dismissed, setDismissed] = useState(true);
  const [completedIds, setCompletedIds] = useState<string[]>([]);

  useEffect(() => {
    try {
      const isDismissed = localStorage.getItem(STORAGE_KEY) === "1";
      setDismissed(isDismissed);
      const saved = localStorage.getItem(COMPLETED_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) setCompletedIds(parsed);
      }
    } catch {
      setDismissed(false);
    }
  }, []);

  const toggleStep = (id: string) => {
    setCompletedIds((prev) => {
      const next = prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id];
      try {
        localStorage.setItem(COMPLETED_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  };

  const handleDismiss = () => {
    setDismissed(true);
    try {
      localStorage.setItem(STORAGE_KEY, "1");
    } catch {
      // Ignore storage errors
    }
  };

  if (dismissed) return null;

  return (
    <section
      aria-label="First-time safety setup"
      className="rounded-[14px] bg-[#FFFFFF] border border-[#0F6D72]/25 border-t-[3px] border-t-[#D97706] p-5 shadow-[0_2px_8px_rgba(14,77,82,0.06)]"
    >
      <div className="flex items-start justify-between gap-3 mb-4">
        <div>
          <span className="inline-block font-mono text-[11px] font-semibold text-[#92400E] bg-[#FEF3DC] px-2 py-0.5 rounded-[5px] mb-1">
            Quick setup · {completedIds.length}/{STEPS.length} ready
          </span>
          <h2 className="text-[16px] font-semibold text-[#1F1B16]">
            Prepare your travel safety net in 2 minutes
          </h2>
        </div>

        <button
          type="button"
          onClick={handleDismiss}
          aria-label="Dismiss setup checklist"
          className="p-1.5 rounded-[6px] text-[#5E554A] hover:text-[#1F1B16] hover:bg-[#F5EFE6] cursor-pointer"
        >
          <X className="w-4 h-4" strokeWidth={1.6} />
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        {STEPS.map((step) => {
          const Icon = step.icon;
          const isDone = completedIds.includes(step.id);
          return (
            <div
              key={step.id}
              className={`p-3.5 rounded-[10px] border transition-[background-color,border-color] duration-150 flex flex-col justify-between gap-3 ${
                isDone
                  ? "bg-[#E7F7EE]/70 border-[#15803D]/30"
                  : "bg-[#FAF7F2] border-[rgba(31,27,22,0.1)]"
              }`}
            >
              <div className="flex items-start gap-2.5">
                <button
                  type="button"
                  onClick={() => toggleStep(step.id)}
                  aria-label={`Mark ${step.title} as ${isDone ? "incomplete" : "complete"}`}
                  className={`mt-0.5 w-6 h-6 rounded-[6px] flex items-center justify-center shrink-0 cursor-pointer ${
                    isDone
                      ? "bg-[#15803D] text-[#FFFFFF]"
                      : "bg-[#FFFFFF] border border-[#0F6D72]/30 text-[#0E4D52]"
                  }`}
                >
                  {isDone ? (
                    <CheckCircle2 className="w-3.5 h-3.5" strokeWidth={1.8} />
                  ) : (
                    <Icon className="w-3.5 h-3.5" strokeWidth={1.6} />
                  )}
                </button>
                <div>
                  <h3 className="text-[13.5px] font-semibold text-[#1F1B16]">{step.title}</h3>
                  <p className="text-[12px] text-[#5E554A] mt-0.5 leading-[1.45]">
                    {step.description}
                  </p>
                </div>
              </div>

              <Link
                href={step.href}
                onClick={() => {
                  if (!isDone) toggleStep(step.id);
                }}
                className="inline-flex items-center gap-1 text-[12.5px] font-semibold text-[#0E4D52] hover:text-[#D97706] self-start"
              >
                <span>Open</span>
                <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.6} />
              </Link>
            </div>
          );
        })}
      </div>
    </section>
  );
}
