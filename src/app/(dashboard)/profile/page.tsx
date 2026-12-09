import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { ProfileForm } from "@/features/profile/components/ProfileForm";
import { ConsentSettings } from "@/features/profile/components/ConsentSettings";
import { DeleteAccountModal } from "@/features/profile/components/DeleteAccountModal";
import { getAuthenticatedUser } from "@/lib/auth/session";

export const metadata: Metadata = {
  title: "Profile & Privacy — HerRoute",
  description: "Manage traveler profile, DPDP consent preferences, and account privacy.",
};

export default async function ProfilePage() {
  const user = await getAuthenticatedUser();
  if (!user) {
    redirect("/login?next=/profile");
  }

  const supabase = await createClient();

  let profileData: { display_name?: string; emergency_bio?: string | null; city?: string | null } = {
    display_name: user.displayName,
    emergency_bio: "Solo traveler. Emergency contacts notified via HerRoute.",
    city: "Kolkata, West Bengal",
  };

  try {
    const { data: profile } = await supabase
      .from("profiles")
      .select("display_name, emergency_bio, city")
      .eq("id", user.id)
      .single();
    if (profile) profileData = profile;
  } catch {}

  let activeConsentCodes = ["account_creation", "safety_alerts", "location_processing"];
  try {
    const { data: consents } = await supabase
      .from("user_consents")
      .select("purpose_code")
      .eq("user_id", user.id)
      .is("withdrawn_at", null);
    if (consents && consents.length > 0) {
      activeConsentCodes = consents.map((c) => c.purpose_code);
    }
  } catch {}

  let deletionRequest = null;
  try {
    const { data: delReq } = await supabase
      .from("deletion_requests")
      .select("scheduled_purge_at")
      .eq("user_id", user.id)
      .eq("status", "pending")
      .single();
    deletionRequest = delReq;
  } catch {}

  return (
    <div className="space-y-6 max-w-4xl">
      <header className="rounded-[16px] bg-[#5E1D3F] text-[#FFFFFF] p-6 sm:p-7 shadow-[0_8px_22px_rgba(94,29,63,0.18)]">
        <p className="inline-block font-mono text-[12px] text-[#5E1D3F] bg-[#F8EAF1] px-2.5 py-1 rounded-[6px] mb-2 font-medium">
          DPDP Act, 2023 controls
        </p>
        <h1 className="font-display text-[32px] font-normal leading-[1.12] tracking-[-0.02em] text-[#FFFFFF]">
          Profile &amp; privacy settings
        </h1>
        <p className="text-[14px] text-[#F8EAF1] mt-1">
          Manage traveler identity, emergency bio notes, and consent permissions
        </p>
      </header>

      <ProfileForm
        initialData={{
          displayName: profileData.display_name || user.email?.split("@")[0] || "Traveler",
          emergencyBio: profileData.emergency_bio || null,
          city: profileData.city || null,
        }}
      />

      <ConsentSettings activeConsents={activeConsentCodes} />

      <DeleteAccountModal
        pendingDeletion={
          deletionRequest ? { scheduledPurgeAt: deletionRequest.scheduled_purge_at } : null
        }
      />
    </div>
  );
}
