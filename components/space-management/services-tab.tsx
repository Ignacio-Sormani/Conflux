"use client";

import { useActionState, useEffect, useState, useTransition } from "react";
import { toast } from "sonner";
import { Layers, Pencil, Plus, SquarePen, Trash2 } from "lucide-react";
import { FieldError } from "@/components/auth/field-error";
import { DeleteDialog } from "@/components/space-management/delete-dialog";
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
import { Price } from "@/components/space-management/price";
import { ServiceInPackDialog, type ServiceInPack } from "@/components/space-management/service-in-pack-dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { ActionButton } from "@/components/work-screen/action-button";
import { checkServiceInPack, createService, deleteService, modifyService } from "@/lib/actions/spaces";
import type { ServiceItem } from "@/lib/data/spaces";
import { DESCRIPTION_MAX_LENGTH, formErrors, serviceSchema, TEXT_MAX_LENGTH } from "@/lib/validations";

// Adds a service, or modifies the one given with its current data.
function ServiceForm({ spaceId, service, onClose }: { spaceId: string; service?: ServiceItem; onClose: () => void }) {
  const [state, formAction, isPending] = useActionState(service ? modifyService : createService, null);
  const [clientErrors, setClientErrors] = useState<Record<string, string>>({});
  const errors = { ...state?.errors, ...clientErrors };
  const value = (field: keyof ServiceItem) => state?.fields?.[field] ?? String(service?.[field] ?? "");

  useEffect(() => {
    if (state?.success) onClose();
  }, [state, onClose]);

  function validateFields(event: React.FormEvent<HTMLFormElement>) {
    const found = formErrors(serviceSchema, event.currentTarget);
    setClientErrors(found);
    if (Object.keys(found).length > 0) event.preventDefault();
  }

  return (
    <InlineFormCard icon={SquarePen} title={service ? "Modificar servicio" : "Agregar servicio"}>
      <form action={formAction} onSubmit={validateFields} noValidate className="space-y-4">
        {service ? (
          <input type="hidden" name="serviceId" value={service.id} />
        ) : (
          <input type="hidden" name="spaceId" value={spaceId} />
        )}
        <FormField id="name" label="Nombre" required error={errors.name}>
          <Input {...fieldProps("name", errors, value("name"))} maxLength={TEXT_MAX_LENGTH} inputSize="lg" />
        </FormField>
        <FormField id="description" label="Descripción" error={errors.description}>
          <Textarea {...fieldProps("description", errors, value("description"))} maxLength={DESCRIPTION_MAX_LENGTH} rows={2} />
        </FormField>
        <FormField id="price" label="Precio" required error={errors.price} className="sm:max-w-56">
          <Input
            {...fieldProps("price", errors, value("price"))}
            type="number"
            min={0}
            step="0.01"
            inputMode="decimal"
            leftIcon={<span className="text-sm text-neutral-500">$</span>}
            inputSize="lg"
          />
        </FormField>

        {state && !state.success && !state.errors && <FieldError message={state.message} />}

        <FormActions submitLabel={service ? "Guardar" : "Agregar"} isPending={isPending} onCancel={onClose} />
      </form>
    </InlineFormCard>
  );
}

// null: no form; "new": adding a service; a service: modifying it.
type FormTarget = null | "new" | ServiceItem;

export function ServicesTab({ spaceId, services }: { spaceId: string; services: ServiceItem[] }) {
  const [formTarget, setFormTarget] = useState<FormTarget>(null);
  const [checkingId, setCheckingId] = useState<string | null>(null);
  const [block, setBlock] = useState<ServiceInPack | null>(null);
  const [serviceToDelete, setServiceToDelete] = useState<ServiceItem | null>(null);
  const [isDeleting, startDeleting] = useTransition();

  async function askToDelete(service: ServiceItem) {
    setCheckingId(service.id);
    const packNames = await checkServiceInPack(service.id);
    setCheckingId(null);
    if (packNames === null) {
      toast.error("No se pudo eliminar el servicio");
    } else if (packNames.length > 0) {
      setBlock({ serviceName: service.name, packNames });
    } else {
      setServiceToDelete(service);
    }
  }

  function confirmDelete() {
    if (!serviceToDelete) return;
    startDeleting(async () => {
      const result = await deleteService(serviceToDelete.id);
      setServiceToDelete(null);
      if (!result.success) toast.error(result.message);
    });
  }

  const actions = (service: ServiceItem) => (
    <span className="flex justify-center gap-1">
      <ActionButton
        label="Editar"
        ariaLabel={`Editar ${service.name}`}
        icon={Pencil}
        tone="secondary"
        onClick={() => setFormTarget(service)}
      />
      <ActionButton
        label="Eliminar"
        ariaLabel={`Eliminar ${service.name}`}
        icon={Trash2}
        tone="error"
        pending={checkingId === service.id}
        onClick={() => askToDelete(service)}
      />
    </span>
  );

  return (
    <>
      <PanelCard
        icon={Layers}
        title="Servicios individuales"
        className="flex-1"
        action={
          <Button type="button" variant="gradient" className="w-full sm:w-auto" onClick={() => setFormTarget("new")}>
            <Plus className="size-4" />
            Agregar servicio
          </Button>
        }
      >
        <table className={PANEL_TABLE}>
          <thead>
            <tr className={PANEL_TABLE_HEAD}>
              <th className="w-[28%]">Nombre</th>
              <th>Descripción</th>
              <th className="w-44">Precio</th>
              <th className="w-32">Acciones</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-100">
            {services.map((service) => (
              <tr key={service.id} className={PANEL_TABLE_ROW}>
                <td className="truncate font-medium text-neutral-900">{service.name}</td>
                <td className="text-left text-neutral-600">{service.description}</td>
                <td>
                  <Price amount={service.price} className="items-center" />
                </td>
                <td>{actions(service)}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <ul className={PANEL_LIST}>
          {services.map((service) => (
            <li key={service.id} className={PANEL_LIST_ITEM}>
              <span className="mt-0.5 flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary-100 text-primary-600">
                <Layers className="size-4" />
              </span>
              <div className="min-w-0 flex-1 space-y-1">
                <p className="truncate text-sm font-semibold text-neutral-900">{service.name}</p>
                {service.description && <p className="line-clamp-2 text-xs text-neutral-500">{service.description}</p>}
                <Price amount={service.price} />
              </div>
              {actions(service)}
            </li>
          ))}
        </ul>
      </PanelCard>

      {formTarget && (
        <ServiceForm
          key={formTarget === "new" ? "new" : formTarget.id}
          spaceId={spaceId}
          service={formTarget === "new" ? undefined : formTarget}
          onClose={() => setFormTarget(null)}
        />
      )}

      <ServiceInPackDialog block={block} onClose={() => setBlock(null)} />
      <DeleteDialog
        entity="servicio"
        name={serviceToDelete?.name ?? null}
        isPending={isDeleting}
        onConfirm={confirmDelete}
        onClose={() => setServiceToDelete(null)}
      />
    </>
  );
}
