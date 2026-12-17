"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { ArrowLeft, CircleCheck, CircleOff, House } from "lucide-react";
import { AdministrationDataForm } from "@/components/administration/administration-data-form";
import { AdministrationStatusDialog } from "@/components/administration/administration-status-dialog";
import { AdministratorsCard } from "@/components/administration/administrators-card";
import { PaymentAccountCard } from "@/components/administration/payment-account-card";
import { Button } from "@/components/ui/button";
import { FULL_HEIGHT_PAGE } from "@/components/work-screen/full-height";
import { StatusBadge } from "@/components/work-screen/status-badge";
import { activateAdministration, deactivateAdministration } from "@/lib/actions/administrations";
import { ACTIVATION_REQUIREMENTS } from "@/lib/administration-activation";
import type { AdministrationDetail } from "@/lib/data/administrations";

// The Super Admin manages one administration: its data, its status, its administrators and its spaces.
export function AdministrationDetailView({ administration }: { administration: AdministrationDetail }) {
  const [confirming, setConfirming] = useState(false);
  const [isPending, startTransition] = useTransition();
  const { canActivate } = administration;

  function changeStatus() {
    startTransition(async () => {
      const result = administration.isActive
        ? await deactivateAdministration(administration.id)
        : await activateAdministration(administration.id);
      setConfirming(false);
      if (result.success) {
        toast.success(result.message);
      } else {
        toast.error(result.message);
      }
    });
  }

  return (
    <div className={`${FULL_HEIGHT_PAGE} md:gap-6`}>
      <Link
        href="/superadmin/administrations"
        className="inline-flex min-h-12 items-center gap-1.5 text-sm font-medium text-neutral-600 hover:text-primary-600 md:min-h-8"
      >
        <ArrowLeft className="size-4" />
        Volver a Administraciones
      </Link>

      <header className="flex flex-col gap-4 rounded-2xl bg-white p-5 ring-1 ring-neutral-200 sm:flex-row sm:items-start sm:justify-between sm:p-6">
        <div className="flex min-w-0 flex-wrap items-center gap-3">
          <h1 className="truncate font-heading text-2xl font-bold text-neutral-900">{administration.name}</h1>
          <StatusBadge isActive={administration.isActive} feminine />
        </div>
        <div className="flex flex-col gap-2 sm:items-end">
          <div className="flex flex-wrap gap-2">
            <Button asChild variant="outline">
              <Link href={`/superadmin/spaces?administration=${administration.id}`}>
                <House className="size-4" />
                Ver espacios
              </Link>
            </Button>
            {administration.isActive ? (
              <Button
                type="button"
                variant="ghost"
                className="text-error-600 hover:bg-error-50"
                onClick={() => setConfirming(true)}
              >
                <CircleOff className="size-4" />
                Desactivar
              </Button>
            ) : (
              <Button type="button" variant="success" disabled={!canActivate} onClick={() => setConfirming(true)}>
                <CircleCheck className="size-4" />
                Activar
              </Button>
            )}
          </div>
          {!administration.isActive && !canActivate && (
            <p className="max-w-xs text-xs text-neutral-500 sm:text-right">{ACTIVATION_REQUIREMENTS}</p>
          )}
        </div>
      </header>

      <div className="grid gap-5 md:gap-6 lg:grid-cols-[minmax(0,1fr)_22rem]">
        <AdministrationDataForm administration={administration} bySuperadmin />
        <PaymentAccountCard isLinked={administration.isPaymentAccountLinked} canLink={false} />
      </div>

      <AdministratorsCard admins={administration.admins} administrationId={administration.id} />

      <AdministrationStatusDialog
        administration={confirming ? administration : null}
        isPending={isPending}
        onConfirm={changeStatus}
        onClose={() => setConfirming(false)}
      />
    </div>
  );
}
