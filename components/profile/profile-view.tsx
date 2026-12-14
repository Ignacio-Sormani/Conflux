import { Bell, KeyRound, Trash2, UserRound } from "lucide-react";
import { ChangePasswordForm } from "@/components/profile/change-password-form";
import { DeleteAccountSection } from "@/components/profile/delete-account-section";
import { EmailNotificationsToggle } from "@/components/profile/email-notifications-toggle";
import { PersonalDataForm } from "@/components/profile/personal-data-form";
import { ProfileSection } from "@/components/profile/profile-section";
import { UserInitials } from "@/components/user-initials";
import { PlanBadge, RoleBadge } from "@/components/users/user-badges";
import type { Profile } from "@/lib/data/profile";
import { UserRole } from "@/lib/enums";

interface ProfileViewProps {
  profile: Profile;
  // Why the account cannot be deleted yet, or null when it can.
  deletionBlockedReason: string | null;
}

export function ProfileView({ profile, deletionBlockedReason }: ProfileViewProps) {
  return (
    <div className="mx-auto max-w-3xl space-y-5 md:space-y-6">
      <h1 className="font-heading text-2xl font-bold text-neutral-900 sm:text-3xl">Mi Perfil</h1>

      <section className="flex flex-col items-center gap-4 rounded-2xl bg-white p-5 text-center ring-1 ring-neutral-200 sm:flex-row sm:p-6 sm:text-left">
        <UserInitials firstname={profile.firstname} lastname={profile.lastname} className="size-16 text-lg" />
        <div className="min-w-0 space-y-2">
          <div>
            <p className="truncate font-heading text-xl font-bold text-neutral-900">
              {profile.firstname} {profile.lastname}
            </p>
            <p className="truncate text-sm text-neutral-500">{profile.email}</p>
          </div>
          <div className="flex flex-wrap justify-center gap-1.5 sm:justify-start">
            <RoleBadge role={profile.role} />
            {profile.plan && <PlanBadge plan={profile.plan} />}
          </div>
        </div>
      </section>

      <ProfileSection icon={UserRound} title="Datos personales" description="Tu nombre y tus datos de contacto">
        <PersonalDataForm profile={profile} />
      </ProfileSection>

      <ProfileSection icon={KeyRound} title="Contraseña" description="Para cambiarla, ingresá primero la actual">
        <ChangePasswordForm />
      </ProfileSection>

      <ProfileSection icon={Bell} title="Notificaciones" description="Los avisos siempre aparecen en la plataforma">
        <EmailNotificationsToggle enabled={profile.emailNotifications} role={profile.role} />
      </ProfileSection>

      {profile.role !== UserRole.SUPERADMIN && (
        <ProfileSection
          icon={Trash2}
          title="Eliminar cuenta"
          description="Se borran tus datos personales y ya no vas a poder ingresar"
          danger
        >
          <DeleteAccountSection blockedReason={deletionBlockedReason} />
        </ProfileSection>
      )}
    </div>
  );
}
