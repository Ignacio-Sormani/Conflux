"use client";

import { useActionState, useEffect, useState, useTransition } from "react";
import { toast } from "sonner";
import { ArrowRight, CalendarClock, CalendarPlus, Plus, Trash2 } from "lucide-react";
import { FieldError } from "@/components/auth/field-error";
import { DeleteDialog } from "@/components/space-management/delete-dialog";
import { FormField, fieldProps } from "@/components/space-management/form-field";
import { FormActions, InlineFormCard } from "@/components/space-management/inline-form-card";
import {
  PANEL_LIST,
  PANEL_LIST_ITEM,
  PANEL_PAGE,
  PANEL_TABLE,
  PANEL_TABLE_HEAD,
  PANEL_TABLE_ROW,
  PanelCard,
} from "@/components/space-management/panel-card";
import { PanelHeader } from "@/components/space-management/panel-header";
import { Price } from "@/components/space-management/price";
import { SlotStatusBadge } from "@/components/space-management/space-badges";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ActionButton } from "@/components/work-screen/action-button";
import { checkSlotStatus, createSlot, deleteSlot } from "@/lib/actions/spaces";
import type { SlotItem } from "@/lib/data/spaces";
import { formatSlotDateTime } from "@/lib/date-format";
import { SlotStatus } from "@/lib/enums";
import { formErrors, slotSchema } from "@/lib/validations";
import { cn } from "@/lib/utils";

const SLOT_NOT_AVAILABLE = "Los slots en estado bloqueado o reservado no pueden eliminarse.";

// Every half hour of the day: "00:00", "00:30" … "23:30".
const TIMES = Array.from({ length: 48 }, (_, index) => {
  const hours = String(Math.floor(index / 2)).padStart(2, "0");
  return `${hours}:${index % 2 === 0 ? "00" : "30"}`;
});

function slotName(slot: SlotItem) {
  return `${formatSlotDateTime(slot.startsAt)} - ${formatSlotDateTime(slot.endsAt)}`;
}

function TimeSelect({ field, label, error, defaultValue }: { field: string; label: string; error?: string; defaultValue?: string }) {
  return (
    <FormField id={field} label={label} required error={error}>
      <Select name={field} defaultValue={defaultValue || undefined}>
        <SelectTrigger
          id={field}
          aria-invalid={error ? true : undefined}
          className={cn("h-12 rounded-lg", error && "border-error-500")}
        >
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {TIMES.map((time) => (
            <SelectItem key={time} value={time} className="min-h-10 tabular-nums">
              {time}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </FormField>
  );
}

function AddSlotForm({ spaceId, onClose }: { spaceId: string; onClose: () => void }) {
  const [state, formAction, isPending] = useActionState(createSlot, null);
  const [clientErrors, setClientErrors] = useState<Record<string, string>>({});
  const errors = { ...state?.errors, ...clientErrors };
  const value = (field: string) => state?.fields?.[field] ?? "";

  useEffect(() => {
    if (state?.success) onClose();
  }, [state, onClose]);

  function validateFields(event: React.FormEvent<HTMLFormElement>) {
    const found = formErrors(slotSchema, event.currentTarget);
    setClientErrors(found);
    if (Object.keys(found).length > 0) event.preventDefault();
  }

  return (
    <InlineFormCard icon={CalendarPlus} title="Agregar slot">
      <form action={formAction} onSubmit={validateFields} noValidate className="space-y-4">
        <input type="hidden" name="spaceId" value={spaceId} />
        <div className="grid gap-4 sm:grid-cols-[1fr_10rem_1fr]">
          <FormField id="startDate" label="Fecha inicio" required error={errors.startDate}>
            <Input {...fieldProps("startDate", errors, value("startDate"))} type="date" inputSize="lg" />
          </FormField>
          <TimeSelect field="startTime" label="Hora inicio" error={errors.startTime} defaultValue={value("startTime")} />
          <FormField id="basePrice" label="Precio base" required error={errors.basePrice}>
            <Input
              {...fieldProps("basePrice", errors, value("basePrice"))}
              type="number"
              min={0}
              step="0.01"
              inputMode="decimal"
              leftIcon={<span className="text-sm text-neutral-500">$</span>}
              inputSize="lg"
            />
          </FormField>
        </div>
        <div className="grid gap-4 sm:grid-cols-[1fr_10rem_1fr]">
          <FormField id="endDate" label="Fecha fin" required error={errors.endDate}>
            <Input {...fieldProps("endDate", errors, value("endDate"))} type="date" inputSize="lg" />
          </FormField>
          <TimeSelect field="endTime" label="Hora fin" error={errors.endTime} defaultValue={value("endTime")} />
        </div>

        {state && !state.success && !state.errors && <FieldError message={state.message} />}

        <FormActions submitLabel="Agregar" isPending={isPending} onCancel={onClose} />
      </form>
    </InlineFormCard>
  );
}

interface AvailabilityPanelProps {
  spaceId: string;
  backHref: string;
  spaceName: string;
  slots: SlotItem[];
}

export function AvailabilityPanel({ spaceId, backHref, spaceName, slots }: AvailabilityPanelProps) {
  const [isAdding, setIsAdding] = useState(false);
  const [slotToDelete, setSlotToDelete] = useState<SlotItem | null>(null);
  const [checkingId, setCheckingId] = useState<string | null>(null);
  const [isDeleting, startDeleting] = useTransition();

  async function askToDelete(slot: SlotItem) {
    setCheckingId(slot.id);
    const available = await checkSlotStatus(slot.id);
    setCheckingId(null);
    if (available) {
      setSlotToDelete(slot);
    } else {
      toast.error(SLOT_NOT_AVAILABLE);
    }
  }

  function confirmDelete() {
    if (!slotToDelete) return;
    startDeleting(async () => {
      const result = await deleteSlot(slotToDelete.id);
      setSlotToDelete(null);
      if (!result.success) toast.error(result.message);
    });
  }

  // Only an available slot offers the delete action.
  const deleteButton = (slot: SlotItem) =>
    slot.status === SlotStatus.AVAILABLE && (
      <ActionButton
        label="Eliminar"
        ariaLabel={`Eliminar el slot ${slotName(slot)}`}
        icon={Trash2}
        tone="error"
        pending={checkingId === slot.id}
        onClick={() => askToDelete(slot)}
      />
    );

  return (
    <div className={PANEL_PAGE}>
      <PanelHeader backHref={backHref} spaceName={spaceName} section="Disponibilidad y Precios" />

      <PanelCard
        icon={CalendarClock}
        title="Slots de disponibilidad"
        className="flex-1"
        action={
          <Button type="button" variant="gradient" className="w-full sm:w-auto" onClick={() => setIsAdding(true)}>
            <Plus className="size-4" />
            Agregar slot
          </Button>
        }
        footer={<p>{SLOT_NOT_AVAILABLE}</p>}
      >
        <table className={PANEL_TABLE}>
          <thead>
            <tr className={PANEL_TABLE_HEAD}>
              <th>Inicio</th>
              <th className="w-44">Fin</th>
              <th className="w-44">Precio</th>
              <th className="w-36">Estado</th>
              <th className="w-28">Acciones</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-100">
            {slots.map((slot) => (
              <tr key={slot.id} className={PANEL_TABLE_ROW}>
                <td className="font-medium text-neutral-900 tabular-nums">{formatSlotDateTime(slot.startsAt)}</td>
                <td className="text-neutral-700 tabular-nums">{formatSlotDateTime(slot.endsAt)}</td>
                <td>
                  <Price amount={slot.basePrice} className="items-center" />
                </td>
                <td>
                  <SlotStatusBadge status={slot.status} />
                </td>
                <td>
                  <span className="flex justify-center">{deleteButton(slot)}</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        <ul className={PANEL_LIST}>
          {slots.map((slot) => (
            <li key={slot.id} className={PANEL_LIST_ITEM}>
              <span className="mt-0.5 flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary-100 text-primary-600">
                <CalendarClock className="size-4" />
              </span>
              <div className="min-w-0 flex-1 space-y-1.5">
                <p className="flex flex-wrap items-center gap-1.5 text-sm font-semibold text-neutral-900 tabular-nums">
                  {formatSlotDateTime(slot.startsAt)}
                  <ArrowRight aria-label="a" className="size-3.5 text-neutral-400" />
                  {formatSlotDateTime(slot.endsAt)}
                </p>
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
                  <Price amount={slot.basePrice} />
                  <SlotStatusBadge status={slot.status} />
                </div>
              </div>
              {deleteButton(slot)}
            </li>
          ))}
        </ul>
      </PanelCard>

      {isAdding && <AddSlotForm spaceId={spaceId} onClose={() => setIsAdding(false)} />}

      <DeleteDialog
        entity="slot"
        name={slotToDelete && slotName(slotToDelete)}
        isPending={isDeleting}
        onConfirm={confirmDelete}
        onClose={() => setSlotToDelete(null)}
      />
    </div>
  );
}
