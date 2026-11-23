import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { ProfileForm } from "@/features/profile/components/ProfileForm";
import { ConsentSettings } from "@/features/profile/components/ConsentSettings";
import { DeleteAccountModal } from "@/features/profile/components/DeleteAccountModal";

export const metadata: Metadata = {
  title: "Profile & Privacy — HerRoute",
  description: "Manage traveler profile, DPDP consent preferences, and account privacy.",
};

export default async function ProfilePage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login?next=/profile");
  }

  // Fetch profile
  const { data: profile } = await supabase
    .from("profiles")
    .select("display_name, emergency_bio, city")
    .eq("id", user.id)
    .single();

  // Fetch active consents
  const { data: consents } = await supabase
    .from("user_consents")
    .select("purpose_code")
    .eq("user_id", user.id)
    .is("withdrawn_at", null);

  const activeConsentCodes = (consents || []).map((c) => c.purpose_code);

  // Fetch pending deletion request if any
  const { data: deletionRequest } = await supabase
    .from("deletion_requests")
    .select("scheduled_purge_at")
    .eq("user_id", user.id)
    .eq("status", "pending")
    .single();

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
          displayName: profile?.display_name || user.email?.split("@")[0] || "Traveler",
          emergencyBio: profile?.emergency_bio || null,
          city: profile?.city || null,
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
