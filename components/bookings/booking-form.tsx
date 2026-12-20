"use client";

import { useEffect, useState, useTransition } from "react";
import Link from "next/link";
import { AlertCircle, ChevronLeft, Info, Package } from "lucide-react";
import { FieldError } from "@/components/auth/field-error";
import { BookingBreakdown } from "@/components/bookings/booking-breakdown";
import { BookingSpaceSummary } from "@/components/bookings/booking-space-summary";
import { BookingSteps } from "@/components/bookings/booking-steps";
import { WithdrawalNotice } from "@/components/bookings/withdrawal-notice";
import { FinalPriceTag } from "@/components/price-tag";
import { Button } from "@/components/ui/button";
import { calculateBookingPrice, registerBooking } from "@/lib/actions/bookings";
import type { BookingFormData } from "@/lib/data/bookings";
import type { BookingBreakdown as BreakdownData } from "@/lib/pricing/booking-pricing";
import { cn } from "@/lib/utils";

const PRICE_DELAY_MS = 300;

interface BookingFormProps {
  form: BookingFormData;
  initialBreakdown: BreakdownData | null;
  spaceHref: string;
}

// CU-002-002 and CU-002-007, prototype P-003, with the look of its mockup.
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

  function toggle(list: string[], id: string) {
    return list.includes(id) ? list.filter((item) => item !== id) : [...list, id];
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
        className="inline-flex min-h-10 items-center gap-1 text-sm font-medium text-neutral-500 hover:text-primary-700"
      >
        <ChevronLeft className="size-4" />
        Volver al espacio
      </Link>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <h1 className="font-heading text-2xl font-bold text-neutral-900 sm:text-3xl">Reservar espacio</h1>
        <BookingSteps current={0} />
      </div>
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

  const hasOptions = form.services.length > 0 || form.packs.length > 0;

  return (
    <div className="mx-auto max-w-5xl space-y-5">
      {header}

      <div className="grid items-start gap-5 lg:grid-cols-[1fr_360px]">
        <div className="space-y-5">
          <BookingSpaceSummary space={form.space} slot={form.slot} changeHref={spaceHref} />

          <section className="rounded-2xl bg-white p-5 ring-1 ring-neutral-200">
            <h2 className="font-heading text-xs font-bold tracking-[0.14em] text-neutral-500 uppercase">
              Servicios opcionales
            </h2>
            {!hasOptions ? (
              <p className="mt-3 text-sm text-neutral-500">Este espacio no ofrece servicios opcionales.</p>
            ) : (
              <ul className="mt-3 space-y-2">
                {form.packs.map((pack) => {
                  const checked = packIds.includes(pack.id);
                  const disabled = !checked && isPackDisabled(pack.componentIds);
                  return (
                    <li key={pack.id}>
                      <label
                        className={cn(
                          "flex cursor-pointer items-start gap-3 rounded-xl border p-3.5 transition",
                          checked
                            ? "border-secondary-500 bg-secondary-50/60 ring-1 ring-secondary-500"
                            : "border-neutral-200 hover:border-secondary-300",
                          disabled && "cursor-not-allowed opacity-50 hover:border-neutral-200"
                        )}
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          disabled={disabled}
                          onChange={() => setPackIds((ids) => toggle(ids, pack.id))}
                          className="mt-0.5 size-5 rounded border-neutral-300 text-secondary-600 focus:ring-secondary-500"
                        />
                        <span className="min-w-0 flex-1">
                          <span className="flex flex-wrap items-center gap-2 font-medium text-neutral-900">
                            <Package className="size-4 text-secondary-500" />
                            {pack.name}
                            <span className="rounded-full bg-secondary-100 px-2 py-0.5 text-[11px] font-semibold text-secondary-700">
                              -{pack.discount}%
                            </span>
                          </span>
                          <span className="mt-0.5 block text-xs text-neutral-500">
                            Incluye: {pack.componentNames.join(" + ")}
                          </span>
                        </span>
                        <FinalPriceTag amount={pack.finalPrice} size="sm" align="end" />
                      </label>
                    </li>
                  );
                })}
                {form.services.map((service) => {
                  const checked = serviceIds.includes(service.id);
                  const disabled = servicesInChosenPacks.has(service.id);
                  return (
                    <li key={service.id}>
                      <label
                        className={cn(
                          "flex cursor-pointer items-start gap-3 rounded-xl border p-3.5 transition",
                          checked
                            ? "border-primary-500 bg-primary-50/60 ring-1 ring-primary-500"
                            : "border-neutral-200 hover:border-primary-300",
                          disabled && "cursor-not-allowed opacity-50 hover:border-neutral-200"
                        )}
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          disabled={disabled}
                          onChange={() => setServiceIds((ids) => toggle(ids, service.id))}
                          className="mt-0.5 size-5 rounded border-neutral-300 text-primary-600 focus:ring-primary-500"
                        />
                        <span className="min-w-0 flex-1">
                          <span className="block font-medium text-neutral-900">{service.name}</span>
                          <span className="mt-0.5 block text-xs text-neutral-500">
                            {disabled ? "Ya está incluido en el pack elegido." : service.description}
                          </span>
                        </span>
                        <FinalPriceTag amount={service.finalPrice} size="sm" align="end" />
                      </label>
                    </li>
                  );
                })}
              </ul>
            )}
            {form.packs.length > 0 && (
              <p className="mt-3 flex items-start gap-2 text-xs text-neutral-500">
                <Info className="mt-0.5 size-3.5 shrink-0" />
                Al elegir un pack, sus servicios no se pueden sumar por separado. Al elegir un servicio, los packs que lo
                incluyen quedan deshabilitados.
              </p>
            )}
          </section>
        </div>

        <aside className="rounded-2xl bg-white p-5 shadow-lg ring-1 shadow-brand-night/5 ring-neutral-200 lg:sticky lg:top-6">
          <h2 className="px-3 font-heading text-xs font-bold tracking-[0.14em] text-neutral-500 uppercase">Resumen</h2>
          <BookingBreakdown breakdown={breakdown} totalLabel="Total" className="mt-2" />
          <p className="mt-4 rounded-lg bg-neutral-50 p-3 text-xs text-neutral-600 ring-1 ring-neutral-200">
            Al confirmar, la reserva queda pendiente de pago. Podés pagarla ahora o más tarde: tenés 24 horas, o menos si
            falta poco para la fecha. Se paga completa, sin seña.
          </p>
          <WithdrawalNotice className="mt-3" />
          {error && (
            <div className="mt-3">
              <FieldError message={error} />
            </div>
          )}
          <div className="mt-4 flex flex-col gap-2">
            <Button
              type="button"
              variant="gradient"
              size="lg"
              className="w-full"
              disabled={isPending || !breakdown}
              loading={isPending && pendingAction === "now"}
              onClick={() => book(true)}
            >
              Reservar y pagar ahora
            </Button>
            <Button
              type="button"
              variant="outline"
              className="w-full"
              disabled={isPending || !breakdown}
              loading={isPending && pendingAction === "later"}
              onClick={() => book(false)}
            >
              Reservar y pagar más tarde
            </Button>
            <Button asChild variant="ghost" className="w-full">
              <Link href={spaceHref}>Cancelar</Link>
            </Button>
          </div>
        </aside>
      </div>
    </div>
  );
}
