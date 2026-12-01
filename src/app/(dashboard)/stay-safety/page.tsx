import type { Metadata } from "next";
import Link from "next/link";
import { Shield, PhoneCall } from "lucide-react";
import { RoomSafetyAuditor } from "@/features/stays/components/RoomSafetyAuditor";
import { HiddenLensDetectorGuide } from "@/features/stays/components/HiddenLensDetectorGuide";
import { HotelSafetyProtocols } from "@/features/stays/components/HotelSafetyProtocols";

export const metadata: Metadata = {
  title: "Safe Accommodations & Room Security Auditor | HerRoute",
  description:
    "10-Point room security audit checklist, hidden camera optical sweep guide, and hotel booking safety protocols for solo female travelers across India.",
};

export default function StaySafetyPage() {
  return (
    <div className="space-y-6 max-w-6xl mx-auto pb-12">
      <header className="flex flex-col lg:flex-row lg:items-center justify-between gap-5 bg-[#115E31] text-[#FFFFFF] p-6 sm:p-7 rounded-[16px] shadow-[0_8px_22px_rgba(17,94,49,0.2)]">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 text-xs font-medium text-[#14532D] bg-[#E7F7EE] px-2.5 py-1 rounded-[6px]">
            <Shield className="w-3.5 h-3.5" strokeWidth={1.6} />
            <span>Accommodation auditor &middot; Arrival inspection</span>
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-normal text-[#FFFFFF] tracking-[-0.02em]">
            Hotel, Guest House &amp; Hostel Safety
          </h1>
          <p className="text-sm text-[#DDF3E6] max-w-2xl leading-relaxed">
            Run a structured five-minute sweep upon check-in: inspect deadbolts and window latches, run optical sweeps for hidden lenses, and test mirrors before unpacking.
          </p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <Link
            href="/emergency"
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#D9382E] hover:bg-[#B8332A] text-[#FFFFFF] font-medium text-xs rounded-[8px] transition-colors"
          >
            <PhoneCall className="w-4 h-4" strokeWidth={1.6} />
            <span className="font-mono tabular-nums">Room SOS 112</span>
          </Link>
        </div>
      </header>

      <section>
        <RoomSafetyAuditor />
      </section>

      <section>
        <HiddenLensDetectorGuide />
      </section>

      <section>
        <HotelSafetyProtocols />
      </section>
    </div>
  );
}
