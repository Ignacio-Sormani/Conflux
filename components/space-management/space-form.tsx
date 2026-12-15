"use client";

import { useActionState, useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { toast } from "sonner";
import { ArrowLeft, CalendarClock, ChevronRight, Image as ImageIcon, Info, Layers } from "lucide-react";
import { FormMessage } from "@/components/profile/form-message";
import { SPACE_CATEGORY_LABELS } from "@/components/spaces/space-labels";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { FormField } from "@/components/space-management/form-field";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { SectionCard } from "@/components/work-screen/section-card";
import { createSpace, modifySpace } from "@/lib/actions/spaces";
import type { SpaceFormData } from "@/lib/data/spaces";
import { SpaceCategory } from "@/lib/enums";
import { ARGENTINE_PROVINCES } from "@/lib/provinces";
import { DESCRIPTION_MAX_LENGTH, formErrors, SPACE_NUMBER_MAX, spaceSchema, TEXT_MAX_LENGTH } from "@/lib/validations";
import { cn } from "@/lib/utils";

interface SpaceFormProps {
  space?: SpaceFormData;
  // The space was just created, so the page announces it once.
  created?: boolean;
}

// Before the space is saved there is nothing to configure, so the row stays disabled.
function ConfigurationRow({ icon: Icon, title, href }: { icon: React.ElementType; title: string; href?: string }) {
  return (
    <li className="flex min-h-14 items-center gap-3 rounded-xl px-4 ring-1 ring-neutral-200">
      <span className="flex size-9 items-center justify-center rounded-lg bg-primary-100 text-primary-600">
        <Icon className="size-4" />
      </span>
      <span className="flex-1 text-sm font-semibold text-neutral-900">{title}</span>
      {href ? (
        <Button asChild variant="ghost" size="icon">
          <Link href={href} aria-label={`Abrir ${title}`}>
            <ChevronRight className="size-4" />
          </Link>
        </Button>
      ) : (
        <Button type="button" variant="ghost" size="icon" disabled aria-label={`Abrir ${title}`}>
          <ChevronRight className="size-4" />
        </Button>
      )}
    </li>
  );
}

export function SpaceForm({ space, created = false }: SpaceFormProps) {
  const router = useRouter();
  const pathname = usePathname();
  const isEditing = space !== undefined;
  const [state, formAction, isPending] = useActionState(isEditing ? modifySpace : createSpace, null);
  const [category, setCategory] = useState<string>(space?.category ?? SpaceCategory.SOCIAL);
  const [province, setProvince] = useState<string>(space?.province ?? "");

  useEffect(() => {
    if (!created) return;
    toast.success("Espacio creado: ya podés configurar su disponibilidad, sus servicios y sus imágenes");
    router.replace(pathname, { scroll: false });
  }, [created, pathname, router]);

  const [clientErrors, setClientErrors] = useState<Record<string, string>>({});
  const errors = { ...state?.errors, ...clientErrors };

  function validateFields(event: React.FormEvent<HTMLFormElement>) {
    const found = formErrors(spaceSchema, event.currentTarget);
    setClientErrors(found);
    if (Object.keys(found).length > 0) event.preventDefault();
  }
  const value = (field: keyof SpaceFormData) => state?.fields?.[field] ?? String(space?.[field] ?? "");
  const inputProps = (field: keyof SpaceFormData) => ({
    id: field,
    name: field,
    defaultValue: value(field),
    "aria-invalid": errors[field] ? true : undefined,
    "aria-describedby": errors[field] ? `${field}-error` : undefined,
    variant: errors[field] ? ("error" as const) : undefined,
  });

  const detailHref = space ? `/admin/spaces/${space.id}` : undefined;

  return (
    <div className="mx-auto max-w-3xl space-y-5 md:space-y-6">
      <Link
        href="/admin/spaces"
        className="inline-flex min-h-12 items-center gap-1.5 text-sm font-medium text-neutral-600 hover:text-primary-600 md:min-h-8"
      >
        <ArrowLeft className="size-4" />
        Volver a Espacios
      </Link>

      <h1 className="font-heading text-2xl font-bold text-neutral-900 sm:text-3xl">
        {isEditing ? "Modificar espacio" : "Crear espacio"}
      </h1>

      <form action={formAction} onSubmit={validateFields} className="space-y-5 md:space-y-6" noValidate>
        {space && <input type="hidden" name="id" value={space.id} />}

        <SectionCard icon={Info} title="Datos generales">
          <div className="space-y-4">
            <FormField id="name" label="Nombre" required error={errors.name}>
              <Input {...inputProps("name")} maxLength={TEXT_MAX_LENGTH} inputSize="lg" />
            </FormField>

            <FormField id="description" label="Descripción" error={errors.description}>
              <Textarea {...inputProps("description")} maxLength={DESCRIPTION_MAX_LENGTH} rows={4} />
            </FormField>

            <div className="grid gap-4 sm:grid-cols-2">
              <FormField id="category" label="Categoría" required error={errors.category}>
                <Select name="category" value={category} onValueChange={setCategory}>
                  <SelectTrigger
                    id="category"
                    aria-invalid={errors.category ? true : undefined}
                    className={cn("h-12 rounded-lg", errors.category && "border-error-500")}
                  >
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.values(SpaceCategory).map((option) => (
                      <SelectItem key={option} value={option} className="min-h-10">
                        {SPACE_CATEGORY_LABELS[option]}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </FormField>

              <FormField id="capacity" label="Capacidad" required error={errors.capacity}>
                <Input {...inputProps("capacity")} type="number" min={1} step={1} inputMode="numeric" inputSize="lg" />
              </FormField>
            </div>
          </div>
          <div className="mt-4 grid gap-4 sm:grid-cols-[1fr_9rem]">
            <FormField id="street" label="Calle" required error={errors.street}>
              <Input {...inputProps("street")} maxLength={TEXT_MAX_LENGTH} inputSize="lg" />
            </FormField>
            <FormField id="number" label="Número" required error={errors.number}>
              <Input {...inputProps("number")} maxLength={SPACE_NUMBER_MAX} inputSize="lg" />
            </FormField>
          </div>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <FormField id="city" label="Localidad" required error={errors.city}>
              <Input {...inputProps("city")} maxLength={TEXT_MAX_LENGTH} inputSize="lg" />
            </FormField>
            <FormField id="province" label="Provincia" required error={errors.province}>
              <Select name="province" value={province} onValueChange={setProvince}>
                <SelectTrigger
                  id="province"
                  aria-invalid={errors.province ? true : undefined}
                  className={cn("h-12 rounded-lg", errors.province && "border-error-500")}
                >
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {ARGENTINE_PROVINCES.map((option) => (
                    <SelectItem key={option} value={option} className="min-h-10">
                      {option}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </FormField>
          </div>
        </SectionCard>

        <section className="space-y-2 rounded-2xl bg-white p-5 ring-1 ring-neutral-200 sm:p-6">
          <ul className="space-y-2">
            <ConfigurationRow
              icon={CalendarClock}
              title="Disponibilidad y Precios"
              href={detailHref && `${detailHref}/availability`}
            />
            <ConfigurationRow icon={Layers} title="Servicios" href={detailHref && `${detailHref}/services`} />
            <ConfigurationRow icon={ImageIcon} title="Imágenes" href={detailHref && `${detailHref}/images`} />
          </ul>
          <p className="pt-1 text-sm text-neutral-500">
            Al crear un espacio, la disponibilidad, los servicios y las imágenes se habilitan después de guardar los
            datos generales.
          </p>
        </section>

        <FormMessage state={state} />

        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Button asChild variant="ghost" size="lg">
            <Link href={detailHref ?? "/admin/spaces"}>Cancelar</Link>
          </Button>
          <Button type="submit" variant="gradient" size="lg" disabled={isPending} loading={isPending}>
            Guardar y continuar
          </Button>
        </div>
      </form>
    </div>
  );
}
