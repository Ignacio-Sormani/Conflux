"use client";

import { useEffect, useState, useTransition } from "react";
import Link from "next/link";
import { AlertCircle, ArrowLeft } from "lucide-react";
import { FieldError } from "@/components/auth/field-error";
import { BookingBreakdown } from "@/components/bookings/booking-breakdown";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { calculateBookingPrice, registerBooking } from "@/lib/actions/bookings";
import { formatArs, withoutNationalTaxes } from "@/lib/currency";
import type { BookingFormData } from "@/lib/data/bookings";
import { formatTimeRange, formatWeekdayDate } from "@/lib/date-format";
import type { BookingBreakdown as BreakdownData } from "@/lib/pricing/booking-pricing";
import { cn } from "@/lib/utils";

const PRICE_DELAY_MS = 300;

function Block({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="rounded-2xl bg-white p-5 ring-1 ring-neutral-200">
      <h2 className="font-heading text-xs font-bold tracking-[0.14em] text-neutral-500 uppercase">{title}</h2>
      <div className="mt-3">{children}</div>
    </section>
  );
}

interface BookingFormProps {
  form: BookingFormData;
  initialBreakdown: BreakdownData | null;
  spaceHref: string;
}

// CU-002-002 and CU-002-007, prototype P-003.
export function BookingForm({ form, initialBreakdown, spaceHref }: BookingFormProps) {
  const [serviceIds, setServiceIds] = useState<string[]>([]);
  const [packIds, setPackIds] = useState<string[]>([]);
  const [breakdown, setBreakdown] = useState(initialBreakdown);
  const [error, setError] = useState<string>();
  const [isPending, startTransition] = useTransition();
  const [pendingAction, setPendingAction] = useState<"later" | "now">();

  // calcularPrecioTotal: the control calculates the total of each selection.
  useEffect(() => {
    const timer = setTimeout(async () => {
      setBreakdown(await calculateBookingPrice({ slotId: form.slot.id, serviceIds, packIds }));
    }, PRICE_DELAY_MS);
    return () => clearTimeout(timer);
  }, [form.slot.id, serviceIds, packIds]);

  // A chosen pack disables its services, and a chosen service disables the packs that include it.
  const servicesInChosenPacks = new Set(
    form.packs.filter((pack) => packIds.includes(pack.id)).flatMap((pack) => pack.componentIds)
  );
  const isPackDisabled = (componentIds: string[]) => componentIds.some((id) => serviceIds.includes(id));

  function toggle(list: string[], id: string, checked: boolean) {
    return checked ? [...list, id] : list.filter((item) => item !== id);
  }

  function book(payNow: boolean) {
    setPendingAction(payNow ? "now" : "later");
    setError(undefined);
    startTransition(async () => {
      const result = await registerBooking({ slotId: form.slot.id, serviceIds, packIds }, payNow);
      if (!result.success) setError(result.message);
    });
  }

  const header = (
    <>
      <Link
        href={spaceHref}
        className="inline-flex min-h-12 items-center gap-1.5 text-sm font-medium text-neutral-600 hover:text-primary-600 md:min-h-8"
      >
        <ArrowLeft className="size-4" />
        Volver al espacio
      </Link>
      <h1 className="font-heading text-2xl font-bold text-neutral-900 sm:text-3xl">Reservar Espacio</h1>
    </>
  );

  if (!form.isAvailable) {
    return (
      <div className="mx-auto max-w-5xl space-y-5">
        {header}
        <p className="flex items-start gap-2 rounded-xl bg-error-50 p-4 text-sm font-medium text-error-700 ring-1 ring-error-200">
          <AlertCircle className="mt-0.5 size-4 shrink-0" />
          El slot ya no está disponible. Seleccioná otro horario.
        </p>
      </div>
    );
  }

  const rows = [
    ...form.services.map((service) => ({
      id: service.id,
      label: service.name,
      finalPrice: service.finalPrice,
      checked: serviceIds.includes(service.id),
      disabled: servicesInChosenPacks.has(service.id),
      onChange: (checked: boolean) => setServiceIds((ids) => toggle(ids, service.id, checked)),
    })),
    ...form.packs.map((pack) => ({
      id: pack.id,
      label: `${pack.name} (${pack.componentNames.join(" + ")} -${pack.discount}%)`,
      finalPrice: pack.finalPrice,
      checked: packIds.includes(pack.id),
      disabled: !packIds.includes(pack.id) && isPackDisabled(pack.componentIds),
      onChange: (checked: boolean) => setPackIds((ids) => toggle(ids, pack.id, checked)),
    })),
  ];

  return (
    <div className="mx-auto max-w-5xl space-y-5">
      {header}

      <div className="grid items-start gap-5 lg:grid-cols-[1fr_360px]">
        <div className="space-y-5">
          <Block title="Espacio seleccionado">
            <p className="font-heading text-base font-semibold text-neutral-900">{form.space.name}</p>
            <p className="text-sm text-neutral-600">
              {form.space.street} {form.space.number}, {form.space.city}
            </p>
          </Block>

          <Block title="Slot seleccionado">
            <p className="flex flex-wrap gap-x-3 gap-y-1 text-sm text-neutral-700">
              <span className="font-semibold text-neutral-900">{formatWeekdayDate(form.slot.startsAt)}</span>
              <span>|</span>
              <span className="tabular-nums">
                {formatTimeRange(form.slot.startsAt, form.slot.endsAt).replace(" a ", " - ")}
              </span>
              <span>|</span>
              <span>
                Precio final: <span className="font-semibold text-neutral-900 tabular-nums">{formatArs(form.slot.finalPrice)}</span>
              </span>
              <span>|</span>
              <span>
                Sin imp. nac.: <span className="tabular-nums">{formatArs(withoutNationalTaxes(form.slot.finalPrice))}</span>
              </span>
            </p>
          </Block>

          <Block title="Servicios opcionales">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="border-b border-neutral-200 text-left text-xs text-neutral-500">
                  <tr>
                    <th className="pb-2 font-medium">Servicio</th>
                    <th className="pb-2 pl-3 text-right font-medium">Precio final</th>
                    <th className="pb-2 pl-3 text-right font-medium">Sin imp. nac.</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-100">
                  {rows.map((row) => (
                    <tr key={row.id} className={cn(row.disabled && "opacity-50")}>
                      <td className="py-2.5">
                        <label className={cn("flex min-h-10 items-center gap-3", row.disabled ? "cursor-not-allowed" : "cursor-pointer")}>
                          <Checkbox
                            checked={row.checked}
                            disabled={row.disabled}
                            onCheckedChange={(checked) => row.onChange(checked === true)}
                          />
                          <span className={cn(row.checked ? "font-medium text-neutral-900" : "text-neutral-700")}>
                            {row.label}
                          </span>
                        </label>
                      </td>
                      <td className="py-2.5 pl-3 text-right font-semibold whitespace-nowrap text-neutral-900 tabular-nums">
                        {formatArs(row.finalPrice)}
                      </td>
                      <td className="py-2.5 pl-3 text-right whitespace-nowrap text-neutral-500 tabular-nums">
                        {formatArs(withoutNationalTaxes(row.finalPrice))}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="mt-3 text-xs text-neutral-500">
              Al seleccionar un pack, los servicios individuales incluidos se deshabilitan. Al seleccionar un servicio
              individual, los packs que lo contienen se deshabilitan.
            </p>
          </Block>
        </div>

        <aside className="space-y-4 rounded-2xl bg-white p-5 shadow-lg ring-1 shadow-brand-night/5 ring-neutral-200 lg:sticky lg:top-6">
          <h2 className="font-heading text-xs font-bold tracking-[0.14em] text-neutral-500 uppercase">Resumen</h2>
          <BookingBreakdown breakdown={breakdown} totalLabel="Total" />

          <div className="space-y-2 rounded-lg bg-neutral-50 p-3 text-xs text-neutral-600 ring-1 ring-neutral-200">
            <p>
              Al confirmar, la reserva queda pendiente de pago. Podés pagarla ahora o más tarde: tenés 24 horas, o menos
              si falta poco para la fecha.
            </p>
            <p>Una vez pagada, podés arrepentirte sin costo dentro de los 10 días corridos, con el reintegro del total.</p>
          </div>

          {error && <FieldError message={error} />}

          <div className="flex flex-col gap-2">
            <Button
              type="button"
              variant="gradient"
              size="lg"
              disabled={isPending || !breakdown}
              loading={isPending && pendingAction === "now"}
              onClick={() => book(true)}
            >
              Reservar y pagar ahora
            </Button>
            <Button
              type="button"
              variant="outline"
              disabled={isPending || !breakdown}
              loading={isPending && pendingAction === "later"}
              onClick={() => book(false)}
            >
              Reservar y pagar más tarde
            </Button>
            <Button asChild variant="ghost">
              <Link href={spaceHref}>Cancelar</Link>
            </Button>
          </div>
        </aside>
      </div>
    </div>
  );
}
