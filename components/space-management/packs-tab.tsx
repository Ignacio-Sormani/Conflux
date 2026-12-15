"use client";

import { useActionState, useEffect, useState, useTransition } from "react";
import Big from "big.js";
import { toast } from "sonner";
import { Package, PackagePlus, Pencil, Plus, Trash2 } from "lucide-react";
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
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { ActionButton } from "@/components/work-screen/action-button";
import { BADGE } from "@/components/work-screen/badge-styles";
import {
  calculatePackPreview,
  deletePack,
  getAvailableServices,
  registerPack,
  registerPackChanges,
} from "@/lib/actions/spaces";
import { formatArs } from "@/lib/currency";
import type { PackItem, ServiceItem } from "@/lib/data/spaces";
import {
  DESCRIPTION_MAX_LENGTH,
  fieldErrors,
  PACK_DISCOUNT_MAX,
  packDiscountSchema,
  packSchema,
  TEXT_MAX_LENGTH,
} from "@/lib/validations";
import { cn } from "@/lib/utils";

const PREVIEW_DELAY_MS = 300;

function readPackForm(form: HTMLFormElement) {
  const formData = new FormData(form);
  return { ...Object.fromEntries(formData), components: formData.getAll("components") };
}

interface PackFormProps {
  spaceId: string;
  services: ServiceItem[];
  pack?: PackItem;
  onClose: () => void;
}

// Creates a pack, or modifies the one given, with the price breakdown of the selection.
function PackForm({ spaceId, services, pack, onClose }: PackFormProps) {
  const [state, formAction, isPending] = useActionState(pack ? registerPackChanges : registerPack, null);
  const [clientErrors, setClientErrors] = useState<Record<string, string>>({});
  const errors = { ...state?.errors, ...clientErrors };
  const value = (field: "name" | "description") => state?.fields?.[field] ?? pack?.[field] ?? "";

  const [selected, setSelected] = useState<string[]>(pack?.components.map(({ id }) => id) ?? []);
  const [discount, setDiscount] = useState(state?.fields?.discount ?? String(pack?.discount ?? ""));
  // The price of the selection it was calculated for, so a stale one is never shown.
  const [preview, setPreview] = useState<{ selection: string; price: number | null } | null>(null);

  useEffect(() => {
    if (state?.success) onClose();
  }, [state, onClose]);

  const parsedSelection = packSchema.pick({ components: true, discount: true }).safeParse({ components: selected, discount });
  const selection = parsedSelection.success ? JSON.stringify(parsedSelection.data) : null;
  const packPrice = selection !== null && preview?.selection === selection ? preview.price : null;

  // The server calculates the price each time the selection or the discount changes.
  useEffect(() => {
    if (selection === null) return;
    const { components, discount: percentage } = JSON.parse(selection) as { components: string[]; discount: number };
    const timer = setTimeout(async () => {
      setPreview({ selection, price: await calculatePackPreview(components, percentage) });
    }, PREVIEW_DELAY_MS);
    return () => clearTimeout(timer);
  }, [selection]);

  // The discount is checked while it is typed, so an invalid one says why the price is missing.
  const parsedDiscount = packDiscountSchema.safeParse(discount);
  const discountError = errors.discount ?? parsedDiscount.error?.issues[0]?.message;
  const discountPercentage = parsedDiscount.success ? parsedDiscount.data : null;

  const sum = services
    .filter((service) => selected.includes(service.id))
    .reduce((total, service) => total.plus(service.price), new Big(0))
    .toNumber();

  function toggle(serviceId: string, checked: boolean) {
    setSelected((current) => (checked ? [...current, serviceId] : current.filter((id) => id !== serviceId)));
  }

  function validateFields(event: React.FormEvent<HTMLFormElement>) {
    const result = packSchema.safeParse(readPackForm(event.currentTarget));
    const found = result.success ? {} : fieldErrors(result.error);
    setClientErrors(found);
    if (Object.keys(found).length > 0) event.preventDefault();
  }

  return (
    <InlineFormCard icon={PackagePlus} title={pack ? "Modificar pack" : "Crear pack"}>
      <form action={formAction} onSubmit={validateFields} noValidate className="space-y-4">
        {pack ? (
          <input type="hidden" name="packId" value={pack.id} />
        ) : (
          <input type="hidden" name="spaceId" value={spaceId} />
        )}
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_22rem]">
          <div className="space-y-4">
            <FormField id="name" label="Nombre del pack" required error={errors.name}>
              <Input {...fieldProps("name", errors, value("name"))} maxLength={TEXT_MAX_LENGTH} inputSize="lg" />
            </FormField>
            <FormField id="description" label="Descripción" error={errors.description}>
              <Textarea
                {...fieldProps("description", errors, value("description"))}
                maxLength={DESCRIPTION_MAX_LENGTH}
                rows={2}
              />
            </FormField>

            <fieldset className="space-y-2">
              <legend className="text-sm font-semibold text-neutral-700">Seleccionar servicios (mínimo 2):</legend>
              <ul
                className={cn(
                  "divide-y divide-neutral-100 overflow-hidden rounded-xl ring-1",
                  errors.components ? "ring-error-300" : "ring-neutral-200"
                )}
              >
                {services.map((service) => {
                  const isSelected = selected.includes(service.id);
                  return (
                    <li key={service.id}>
                      <label
                        className={cn(
                          "flex min-h-12 cursor-pointer items-center gap-3 px-4 py-2.5 transition-colors",
                          isSelected ? "bg-primary-50/70" : "hover:bg-neutral-50"
                        )}
                      >
                        <Checkbox
                          checked={isSelected}
                          onCheckedChange={(checked) => toggle(service.id, checked === true)}
                        />
                        <span
                          className={cn("flex-1 text-sm", isSelected ? "font-medium text-neutral-900" : "text-neutral-700")}
                        >
                          {service.name}
                        </span>
                        <Price amount={service.price} className="items-end" />
                      </label>
                    </li>
                  );
                })}
              </ul>
              {selected.map((id) => (
                <input key={id} type="hidden" name="components" value={id} />
              ))}
              {errors.components && <p className="text-xs font-medium text-error-600">{errors.components}</p>}
            </fieldset>
          </div>

          <div className="space-y-4 lg:sticky lg:top-4 lg:self-start">
            <FormField id="discount" label="Descuento (%)" error={discountError}>
              <Input
                id="discount"
                name="discount"
                aria-invalid={discountError ? true : undefined}
                aria-describedby={discountError ? "discount-error" : undefined}
                variant={discountError ? "error" : undefined}
                value={discount}
                onChange={(event) => setDiscount(event.target.value)}
                type="number"
                min={0}
                max={PACK_DISCOUNT_MAX}
                inputMode="numeric"
                inputSize="lg"
              />
            </FormField>

            <div className="overflow-hidden rounded-xl bg-white text-sm ring-1 ring-neutral-200">
              <p className="border-b border-neutral-100 bg-neutral-50 px-4 py-2.5 font-heading text-xs font-semibold tracking-wide text-neutral-500 uppercase">
                Desglose de precio
              </p>
              <div className="space-y-2.5 p-4">
                <div className="flex justify-between text-neutral-700">
                  <span>Suma de servicios:</span>
                  <span className="tabular-nums">{formatArs(sum)}</span>
                </div>
                <div
                  className={cn("flex justify-between", packPrice === null ? "text-neutral-400" : "text-success-700")}
                >
                  <span>Descuento ({discountPercentage ?? "—"}%):</span>
                  <span className="tabular-nums">
                    {packPrice === null ? "—" : `-${formatArs(new Big(sum).minus(packPrice).toNumber())}`}
                  </span>
                </div>
              </div>
              <div className="flex items-start justify-between gap-3 border-t border-neutral-100 bg-primary-50/60 px-4 py-3">
                <span className="font-semibold text-neutral-900">Precio del pack:</span>
                {packPrice === null ? (
                  <span className="text-lg font-semibold text-neutral-400">—</span>
                ) : (
                  <Price amount={packPrice} className="items-end text-lg" />
                )}
              </div>
            </div>
          </div>
        </div>

        {state && !state.success && !state.errors && <FieldError message={state.message} />}

        <FormActions submitLabel={pack ? "Guardar" : "Crear pack"} isPending={isPending} onCancel={onClose} />
      </form>
    </InlineFormCard>
  );
}

function DiscountBadge({ discount }: { discount: number }) {
  return <span className={cn(BADGE, "bg-secondary-50 text-secondary-700 ring-1 ring-secondary-200")}>{discount}%</span>;
}

// The services of a pack, one pill each.
function ComponentChips({ pack, align = "center" }: { pack: PackItem; align?: "center" | "start" }) {
  return (
    <span className={cn("flex flex-wrap gap-1", align === "center" ? "justify-center" : "justify-start")}>
      {pack.components.map((component) => (
        <span key={component.id} className={cn(BADGE, "bg-neutral-100 font-medium text-neutral-700")}>
          {component.name}
        </span>
      ))}
    </span>
  );
}

// The form is open with the services it can group; pack is set when modifying one.
interface OpenForm {
  services: ServiceItem[];
  pack?: PackItem;
}

export function PacksTab({ spaceId, packs }: { spaceId: string; packs: PackItem[] }) {
  const [openForm, setOpenForm] = useState<OpenForm | null>(null);
  const [loadingId, setLoadingId] = useState<string | null>(null);
  const [packToDelete, setPackToDelete] = useState<PackItem | null>(null);
  const [isDeleting, startDeleting] = useTransition();

  async function showForm(pack?: PackItem) {
    setLoadingId(pack?.id ?? "new");
    const services = await getAvailableServices(spaceId);
    setLoadingId(null);
    if (services === null) {
      toast.error("No se pudieron cargar los servicios");
      return;
    }
    setOpenForm({ services, pack });
  }

  const actions = (pack: PackItem) => (
    <span className="flex justify-center gap-1">
      <ActionButton
        label="Editar"
        ariaLabel={`Editar ${pack.name}`}
        icon={Pencil}
        tone="secondary"
        pending={loadingId === pack.id}
        onClick={() => showForm(pack)}
      />
      <ActionButton
        label="Eliminar"
        ariaLabel={`Eliminar ${pack.name}`}
        icon={Trash2}
        tone="error"
        onClick={() => setPackToDelete(pack)}
      />
    </span>
  );

  function confirmDelete() {
    if (!packToDelete) return;
    startDeleting(async () => {
      const result = await deletePack(packToDelete.id);
      setPackToDelete(null);
      if (!result.success) toast.error(result.message);
    });
  }

  return (
    <>
      <PanelCard
        icon={Package}
        title="Packs de servicios"
        className="flex-1"
        action={
          <Button
            type="button"
            variant="gradient"
            className="w-full sm:w-auto"
            disabled={loadingId === "new"}
            loading={loadingId === "new"}
            onClick={() => showForm()}
          >
            {loadingId !== "new" && <Plus className="size-4" />}
            Crear pack
          </Button>
        }
      >
        <table className={PANEL_TABLE}>
          <thead>
            <tr className={PANEL_TABLE_HEAD}>
              <th className="w-[20%]">Nombre</th>
              <th className="hidden xl:table-cell">Descripción</th>
              <th>Componentes</th>
              <th className="w-28">Descuento</th>
              <th className="w-44">Precio</th>
              <th className="w-32">Acciones</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-100">
            {packs.map((pack) => (
              <tr key={pack.id} className={PANEL_TABLE_ROW}>
                <td className="truncate font-medium text-neutral-900">{pack.name}</td>
                <td className="hidden text-left text-neutral-600 xl:table-cell">{pack.description}</td>
                <td>
                  <ComponentChips pack={pack} />
                </td>
                <td>
                  <DiscountBadge discount={pack.discount} />
                </td>
                <td>
                  <Price amount={pack.price} className="items-center" />
                </td>
                <td>{actions(pack)}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <ul className={PANEL_LIST}>
          {packs.map((pack) => (
            <li key={pack.id} className={PANEL_LIST_ITEM}>
              <span className="mt-0.5 flex size-10 shrink-0 items-center justify-center rounded-lg bg-secondary-100 text-secondary-600">
                <Package className="size-4" />
              </span>
              <div className="min-w-0 flex-1 space-y-1.5">
                <p className="flex flex-wrap items-center gap-2 text-sm font-semibold text-neutral-900">
                  <span className="truncate">{pack.name}</span>
                  <DiscountBadge discount={pack.discount} />
                </p>
                {pack.description && <p className="line-clamp-2 text-xs text-neutral-500">{pack.description}</p>}
                <ComponentChips pack={pack} align="start" />
                <Price amount={pack.price} />
              </div>
              {actions(pack)}
            </li>
          ))}
        </ul>
      </PanelCard>

      {openForm && (
        <PackForm
          key={openForm.pack?.id ?? "new"}
          spaceId={spaceId}
          services={openForm.services}
          pack={openForm.pack}
          onClose={() => setOpenForm(null)}
        />
      )}

      <DeleteDialog
        entity="pack"
        name={packToDelete?.name ?? null}
        isPending={isDeleting}
        onConfirm={confirmDelete}
        onClose={() => setPackToDelete(null)}
      />
    </>
  );
}
