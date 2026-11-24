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

  // Fetch profile with fallback
  let profileData: { display_name?: string; emergency_bio?: string | null; city?: string | null } = {
    display_name: user.displayName,
    emergency_bio: "Solo Traveler. Emergency contacts notified via HerRoute.",
    city: "Jaipur, Rajasthan",
  };

  try {
    const { data: profile } = await supabase
      .from("profiles")
      .select("display_name, emergency_bio, city")
      .eq("id", user.id)
      .single();

    if (profile) {
      profileData = profile;
    }
  } catch {
    // Graceful fallback
  }

  // Fetch active consents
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
  } catch {
    // Graceful fallback
  }

  // Fetch pending deletion request if any
  let deletionRequest = null;
  try {
    const { data: delReq } = await supabase
      .from("deletion_requests")
      .select("scheduled_purge_at")
      .eq("user_id", user.id)
      .eq("status", "pending")
      .single();
    deletionRequest = delReq;
  } catch {
    // Graceful fallback
  }

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
          Profile & Privacy Controls
        </h1>
        <p className="text-xs sm:text-sm text-gray-400 mt-1">
          Manage your traveler identity, emergency medical notes, and DPDP Act data rights.
        </p>
      </div>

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
          deletionRequest
            ? { scheduledPurgeAt: deletionRequest.scheduled_purge_at }
            : null
        }
      />
    </div>
  );
}
