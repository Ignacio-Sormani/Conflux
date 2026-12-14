import { AlertCircle } from "lucide-react";
import { ListEmptyState } from "@/components/list-empty-state";
import { ProfileView } from "@/components/profile/profile-view";
import { canDeleteAccount } from "@/lib/account-deletion";
import { getOwnProfile } from "@/lib/data/profile";

// The same page for the three roles: each role route renders it.
export async function ProfilePage() {
  const { data: profile, message } = await getOwnProfile();
  if (!profile) {
    return <ListEmptyState icon={AlertCircle} title="No pudimos mostrar tu perfil" description={message} />;
  }

  const deletion = await canDeleteAccount(profile.id, profile.role);

  return <ProfileView profile={profile} deletionBlockedReason={deletion.ok ? null : deletion.reason} />;
}
