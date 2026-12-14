import { notFound } from "next/navigation";
import { ProfileView } from "@/components/profile/profile-view";
import { canDeleteAccount } from "@/lib/account-deletion";
import { getOwnProfile } from "@/lib/data/profile";

// The same page for the three roles: each role route renders it.
export async function ProfilePage() {
  const profile = await getOwnProfile();
  if (!profile) notFound();

  const deletion = await canDeleteAccount(profile.id, profile.role);

  return <ProfileView profile={profile} deletionBlockedReason={deletion.ok ? null : deletion.reason} />;
}
