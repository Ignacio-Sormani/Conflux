"use client";

import { useActionState, useEffect, useOptimistic, useState, useTransition } from "react";
import { toast } from "sonner";
import { CircleCheck, CircleOff, Plus, UserPlus, Users } from "lucide-react";
import { AdministratorStatusDialog } from "@/components/administration/administrator-status-dialog";
import { FieldError } from "@/components/auth/field-error";
import { FormField, fieldProps } from "@/components/space-management/form-field";
import { FormActions, InlineFormCard } from "@/components/space-management/inline-form-card";
import {
  PANEL_LIST,
  PANEL_LIST_ITEM,
  PANEL_TABLE,
  PANEL_TABLE_HEAD,
  PANEL_TABLE_ROW,
  PanelCard,
} from "@/components/space-management/panel-card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { UserInitials } from "@/components/user-initials";
import { ActionButton } from "@/components/work-screen/action-button";
import { BADGE } from "@/components/work-screen/badge-styles";
import { StatusBadge } from "@/components/work-screen/status-badge";
import { activateAdministrator, addAdministrator, deactivateAdministrator } from "@/lib/actions/administrations";
import type { AdministrationAdmin } from "@/lib/data/administrations";
import { formErrors, newAdministratorSchema, TEXT_MAX_LENGTH } from "@/lib/validations";
import { cn } from "@/lib/utils";

type AdminRow = AdministrationAdmin & { pending?: boolean };

function AddAdministratorForm({ onClose }: { onClose: () => void }) {
  const [state, formAction, isPending] = useActionState(addAdministrator, null);
  const [clientErrors, setClientErrors] = useState<Record<string, string>>({});
  const errors = { ...state?.errors, ...clientErrors };
  const value = (field: string) => state?.fields?.[field] ?? "";

  useEffect(() => {
    if (!state?.success) return;
    toast.success(state.message);
    onClose();
  }, [state, onClose]);

  function validateFields(event: React.FormEvent<HTMLFormElement>) {
    const found = formErrors(newAdministratorSchema, event.currentTarget);
    setClientErrors(found);
    if (Object.keys(found).length > 0) event.preventDefault();
  }

  return (
    <InlineFormCard icon={UserPlus} title="Agregar administrador">
      <form action={formAction} onSubmit={validateFields} noValidate className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <FormField id="firstname" label="Nombre" required error={errors.firstname}>
            <Input {...fieldProps("firstname", errors, value("firstname"))} maxLength={TEXT_MAX_LENGTH} inputSize="lg" />
          </FormField>
          <FormField id="lastname" label="Apellido" required error={errors.lastname}>
            <Input {...fieldProps("lastname", errors, value("lastname"))} maxLength={TEXT_MAX_LENGTH} inputSize="lg" />
          </FormField>
        </div>
        <FormField id="email" label="Email" required error={errors.email}>
          <Input {...fieldProps("email", errors, value("email"))} type="email" inputSize="lg" />
        </FormField>

        {state && !state.success && !state.errors && <FieldError message={state.message} />}

        <FormActions submitLabel="Agregar" isPending={isPending} onCancel={onClose} />
      </form>
    </InlineFormCard>
  );
}

function AdminStatus({ admin }: { admin: AdminRow }) {
  if (admin.isPendingActivation) {
    return (
      <span className={cn(BADGE, "bg-warning-50 text-warning-700 ring-1 ring-warning-200")}>
        <span className="size-1.5 rounded-full bg-warning-500" />
        Pendiente de activación
      </span>
    );
  }
  return <StatusBadge isActive={admin.isActive} />;
}

function AdminName({ admin }: { admin: AdminRow }) {
  return (
    <span className="flex min-w-0 items-center gap-3">
      <UserInitials
        firstname={admin.firstname}
        lastname={admin.lastname}
        className={cn(!admin.isActive && "from-neutral-300 to-neutral-400")}
      />
      <span className={cn("truncate font-medium", admin.isActive ? "text-neutral-900" : "text-neutral-500")}>
        {admin.firstname} {admin.lastname}
        {admin.isCurrentUser && <span className="font-normal text-neutral-500"> (vos)</span>}
      </span>
    </span>
  );
}

export function AdministratorsCard({ admins: savedAdmins }: { admins: AdministrationAdmin[] }) {
  const [isAdding, setIsAdding] = useState(false);
  const [adminToConfirm, setAdminToConfirm] = useState<AdministrationAdmin | null>(null);
  const [isChanging, startChanging] = useTransition();

  const [admins, showStatusChange] = useOptimistic<AdminRow[], string>(savedAdmins, (current, adminId) =>
    current.map((admin) => (admin.id === adminId ? { ...admin, isActive: !admin.isActive, pending: true } : admin))
  );

  function changeStatus(admin: AdministrationAdmin) {
    setAdminToConfirm(null);
    startChanging(async () => {
      showStatusChange(admin.id);
      const result = admin.isActive ? await deactivateAdministrator(admin.id) : await activateAdministrator(admin.id);
      if (result.success) {
        toast.success(result.message);
      } else {
        toast.error(result.message);
      }
    });
  }

  // Each administrator manages the others; nothing is offered on their own row
  // or on one who has not activated the account yet.
  const actions = (admin: AdminRow) => {
    if (admin.isCurrentUser || admin.isPendingActivation) return null;
    const name = `${admin.firstname} ${admin.lastname}`;
    return admin.isActive ? (
      <ActionButton
        label="Desactivar"
        ariaLabel={`Desactivar a ${name}`}
        icon={CircleOff}
        tone="error"
        pending={admin.pending}
        onClick={() => setAdminToConfirm(admin)}
      />
    ) : (
      <ActionButton
        label="Activar"
        ariaLabel={`Activar a ${name}`}
        icon={CircleCheck}
        tone="success"
        pending={admin.pending}
        onClick={() => setAdminToConfirm(admin)}
      />
    );
  };

  return (
    <>
      <PanelCard
        icon={Users}
        title="Administradores"
        action={
          <Button type="button" variant="gradient" className="w-full sm:w-auto" onClick={() => setIsAdding(true)}>
            <Plus className="size-4" />
            Agregar administrador
          </Button>
        }
      >
        <table className={PANEL_TABLE}>
          <thead>
            <tr className={PANEL_TABLE_HEAD}>
              <th>Nombre</th>
              <th className="w-[32%]">Email</th>
              <th className="w-52">Estado</th>
              <th className="w-28">Acciones</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-100">
            {admins.map((admin) => (
              <tr key={admin.id} className={PANEL_TABLE_ROW}>
                <td>
                  <AdminName admin={admin} />
                </td>
                <td className={cn("truncate", admin.isActive ? "text-neutral-700" : "text-neutral-400")}>
                  {admin.email}
                </td>
                <td>
                  <AdminStatus admin={admin} />
                </td>
                <td>
                  <span className="flex justify-center">{actions(admin)}</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        <ul className={PANEL_LIST}>
          {admins.map((admin) => (
            <li key={admin.id} className={PANEL_LIST_ITEM}>
              <div className="min-w-0 flex-1 space-y-1.5">
                <AdminName admin={admin} />
                <p className="truncate pl-12 text-xs text-neutral-500">{admin.email}</p>
                <div className="pl-12">
                  <AdminStatus admin={admin} />
                </div>
              </div>
              {actions(admin)}
            </li>
          ))}
        </ul>
      </PanelCard>

      {isAdding && <AddAdministratorForm onClose={() => setIsAdding(false)} />}

      <AdministratorStatusDialog
        admin={adminToConfirm}
        isPending={isChanging}
        onConfirm={changeStatus}
        onClose={() => setAdminToConfirm(null)}
      />
    </>
  );
}
