"use client";

import * as React from "react";
import Link from "next/link";
import { ChevronLeft, Info, Package } from "lucide-react";
import { BookingBreakdownTable } from "@/components/bookings/booking-breakdown-table";
import { BookingSpaceSummary } from "@/components/bookings/booking-space-summary";
import { BookingSteps } from "@/components/bookings/booking-steps";
import { WithdrawalNotice } from "@/components/bookings/withdrawal-notice";
import { PriceTag } from "@/components/price-tag";
import { Button, buttonVariants } from "@/components/ui/button";
import { selectionToQuery } from "@/lib/mocks/booking";
import { buildMockServiceTree, pickComponents } from "@/lib/mocks/service-tree";
import { applyCharge, calculateBookingTotal } from "@/lib/pricing/booking-pricing";
import type { AvailabilitySlot, Space } from "@/lib/mocks/types";
import { cn } from "@/lib/utils";

interface BookSpaceViewProps {
  space: Space;
  slot: AvailabilitySlot;
  initialServiceIds: string[];
  initialPackIds: string[];
  spaceHref: string;
  paymentHref: string;
}

export function BookSpaceView({
  space,
  slot,
  initialServiceIds,
  initialPackIds,
  spaceHref,
  paymentHref,
}: BookSpaceViewProps) {
  const [serviceIds, setServiceIds] = React.useState(initialServiceIds);
  const [packIds, setPackIds] = React.useState(initialPackIds);

  const serviceTree = buildMockServiceTree(space);
  const breakdown = calculateBookingTotal(
    slot.basePriceUsd,
    pickComponents(serviceTree, [...packIds, ...serviceIds])
  );
  const finalPrice = (id: string) => {
    const component = serviceTree.get(id);
    return component ? applyCharge(component.calculatePrice()) : 0;
  };

  // A service already inside a chosen pack cannot be added again, and a pack
  // cannot be chosen if one of its services is already selected.
  const servicesInChosenPacks = new Set(
    space.packs.filter((p) => packIds.includes(p.id)).flatMap((p) => p.componentIds)
  );
  const isPackBlocked = (packComponentIds: string[]) =>
    packComponentIds.some((id) => serviceIds.includes(id));

  function toggle(list: string[], id: string): string[] {
    return list.includes(id) ? list.filter((item) => item !== id) : [...list, id];
  }

  const query = selectionToQuery({
    spaceId: space.id,
    slotId: slot.id,
    serviceIds,
    packIds,
  });

  return (
    <div className="mx-auto max-w-5xl space-y-5">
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

      <div className="grid items-start gap-5 lg:grid-cols-[1fr_360px]">
        <div className="space-y-5">
          <BookingSpaceSummary space={space} slot={slot} changeHref={spaceHref} />

          <section className="rounded-2xl bg-white p-5 ring-1 ring-neutral-200">
            <h2 className="font-heading text-xs font-bold uppercase tracking-[0.14em] text-neutral-500">
              Servicios opcionales
            </h2>
            {space.services.length === 0 ? (
              <p className="mt-3 text-sm text-neutral-500">Este espacio no ofrece servicios opcionales.</p>
            ) : (
              <ul className="mt-3 space-y-2">
                {space.packs.map((pack) => {
                  const checked = packIds.includes(pack.id);
                  const disabled = !checked && isPackBlocked(pack.componentIds);
                  const included = space.services.filter((s) => pack.componentIds.includes(s.id));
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
                            Incluye: {included.map((s) => s.name).join(" + ")}
                          </span>
                        </span>
                        <PriceTag
                          amountUsd={finalPrice(pack.id)}
                          size="sm"
                          align="end"
                        />
                      </label>
                    </li>
                  );
                })}
                {space.services.map((service) => {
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
                        <PriceTag amountUsd={finalPrice(service.id)} size="sm" align="end" />
                      </label>
                    </li>
                  );
                })}
              </ul>
            )}
            {space.packs.length > 0 && (
              <p className="mt-3 flex items-start gap-2 text-xs text-neutral-500">
                <Info className="mt-0.5 size-3.5 shrink-0" />
                Al elegir un pack, sus servicios no se pueden sumar por separado. Al elegir un
                servicio, los packs que lo incluyen quedan deshabilitados.
              </p>
            )}
          </section>
        </div>

        <aside className="rounded-2xl bg-white p-5 shadow-lg shadow-brand-night/5 ring-1 ring-neutral-200 lg:sticky lg:top-6">
          <h2 className="font-heading text-xs font-bold uppercase tracking-[0.14em] text-neutral-500">
            Resumen
          </h2>
          <BookingBreakdownTable breakdown={breakdown} className="mt-2" />
          <p className="mt-4 rounded-lg bg-neutral-50 p-3 text-xs text-neutral-600 ring-1 ring-neutral-200">
            Al confirmar, la reserva queda pendiente de pago. Podés pagarla ahora o más tarde: tenés
            24 horas, o menos si falta poco para la fecha. Se paga completa, sin seña.
          </p>
          <WithdrawalNotice className="mt-3" />
          <div className="mt-4 flex flex-col gap-2">
            <Link
              href={`${paymentHref}?${query}`}
              className={cn(buttonVariants({ variant: "gradient", size: "lg" }), "w-full")}
            >
              Reservar y pagar ahora
            </Link>
            <Button variant="outline" className="w-full">
              Reservar y pagar más tarde
            </Button>
            <Link href={spaceHref} className={cn(buttonVariants({ variant: "ghost" }), "w-full")}>
              Cancelar
            </Link>
          </div>
        </aside>
      </div>
    </div>
  );
}
