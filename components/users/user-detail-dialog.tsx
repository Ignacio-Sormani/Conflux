"use client";

import { Building2, Crown, UserCheck, UserRound, UserX } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { UserInitials } from "@/components/user-initials";
import { PlanBadge, RoleBadge } from "@/components/users/user-badges";
import { StatusBadge } from "@/components/work-screen/status-badge";
import type { ManagedUser } from "@/lib/data/users";
import { formatLongDate } from "@/lib/date-format";
import { SubscriptionStatus, UserRole } from "@/lib/enums";
import { cn } from "@/lib/utils";

interface UserDetailDialogProps {
  user: ManagedUser | null;
  isPending: boolean;
  onToggle: (user: ManagedUser) => void;
  onClose: () => void;
}

function DetailRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="py-2">
      <dt className="text-xs text-neutral-500">{label}</dt>
      <dd className="mt-0.5 text-sm font-medium break-all text-neutral-900">{children}</dd>
    </div>
  );
}

// A card alone in the dialog spans both columns and lays its rows side by side.
function DetailCard({
  icon: Icon,
  title,
  wide = false,
  children,
}: {
  icon: React.ElementType;
  title: string;
  wide?: boolean;
  children: React.ReactNode;
}) {
  return (
    <section className={cn("rounded-xl bg-neutral-50 p-4 ring-1 ring-neutral-200", wide && "sm:col-span-2")}>
      <h3 className="flex items-center gap-2 font-heading text-sm font-semibold text-neutral-900">
        <span className="flex size-7 items-center justify-center rounded-lg bg-primary-100 text-primary-600">
          <Icon className="size-4" />
        </span>
        {title}
      </h3>
      <dl className={cn("mt-2", wide && "sm:grid sm:grid-cols-2 sm:gap-x-6")}>{children}</dl>
    </section>
  );
}

function PlanCard({ subscription }: { subscription: ManagedUser["subscription"] }) {
  return (
    <DetailCard icon={Crown} title="Plan">
      {subscription ? (
        <>
          <DetailRow label="Plan">
            <PlanBadge plan={subscription.plan} />
          </DetailRow>
          {subscription.status === SubscriptionStatus.CANCELLATION_SCHEDULED ? (
            <DetailRow label="Baja programada, termina el">{formatLongDate(subscription.endDate)}</DetailRow>
          ) : (
            <DetailRow label="Vigente hasta">{formatLongDate(subscription.endDate)}</DetailRow>
          )}
        </>
      ) : (
        <DetailRow label="Plan">Sin plan vigente</DetailRow>
      )}
    </DetailCard>
  );
}

export function UserDetailDialog({ user, isPending, onToggle, onClose }: UserDetailDialogProps) {
  return (
    <Dialog open={user !== null} onOpenChange={(open) => !open && onClose()}>
      <DialogContent size="2xl">
        {user && (
          <>
            <DialogHeader className="pr-10">
              <div className="flex flex-col items-center gap-3 sm:flex-row">
                <UserInitials firstname={user.firstname} lastname={user.lastname} className="size-14 text-base" />
                <div className="min-w-0 space-y-1.5">
                  <DialogTitle className="font-heading text-xl font-bold">
                    {user.firstname} {user.lastname}
                  </DialogTitle>
                  <DialogDescription className="flex flex-wrap justify-center gap-1.5 sm:justify-start">
                    <RoleBadge role={user.role} muted={!user.isActive} />
                    <StatusBadge isActive={user.isActive} pendingActivation={user.isPendingActivation} />
                  </DialogDescription>
                </div>
              </div>
            </DialogHeader>

            <div className="grid gap-3 sm:grid-cols-2">
              <DetailCard
                icon={UserRound}
                title="Cuenta"
                wide={user.role === UserRole.SUPERADMIN || (user.role === UserRole.ADMIN && !user.administration)}
              >
                <DetailRow label="Email">{user.email}</DetailRow>
                {user.role === UserRole.CLIENT && (
                  <DetailRow label="Teléfono">{user.phone ?? "Sin teléfono"}</DetailRow>
                )}
                <DetailRow label="Fecha de alta">{formatLongDate(user.createdAt)}</DetailRow>
              </DetailCard>

              {user.role === UserRole.CLIENT && <PlanCard subscription={user.subscription} />}

              {user.role === UserRole.ADMIN && user.administration && (
                <DetailCard icon={Building2} title="Administración">
                  <DetailRow label="Nombre">{user.administration.name}</DetailRow>
                  <DetailRow label="Estado">
                    <StatusBadge isActive={user.administration.isActive} feminine />
                  </DetailRow>
                </DetailCard>
              )}
            </div>

            <DialogFooter className="gap-2">
              <DialogClose asChild>
                <Button type="button" variant="outline">
                  Cerrar
                </Button>
              </DialogClose>
              {user.role !== UserRole.SUPERADMIN &&
                !user.isPendingActivation &&
                (user.isActive ? (
                  <Button type="button" variant="destructive" onClick={() => onToggle(user)}>
                    <UserX className="size-4" />
                    Desactivar
                  </Button>
                ) : (
                  <Button
                    type="button"
                    variant="gradient"
                    disabled={isPending}
                    loading={isPending}
                    onClick={() => onToggle(user)}
                  >
                    <UserCheck className="size-4" />
                    Activar
                  </Button>
                ))}
            </DialogFooter>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
