"use client";

import * as React from "react";
import Link from "next/link";
import { CalendarDays, ChevronLeft, Heart, ShieldCheck } from "lucide-react";
import { PublicFooter } from "@/components/public/public-footer";
import {
  PublicHeader,
  type PublicAccount,
  type PublicNavLinks,
} from "@/components/public/public-header";
import { PriceTag } from "@/components/price-tag";
import { StarRow } from "@/components/spaces/rating-badge";
import { SpaceGallery } from "@/components/spaces/space-gallery";
import { SPACE_CATEGORY_LABELS } from "@/components/spaces/space-labels";
import { Button, buttonVariants } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { buildMockServiceTree } from "@/lib/mocks/service-tree";
import { applyCharge } from "@/lib/pricing/booking-pricing";
import { formatLongDate, formatShortDay, formatTimeRange, localDayKey } from "@/lib/date-format";
import { SlotStatus, UserRole } from "@/lib/enums";
import type { Space } from "@/lib/mocks/types";
import { cn } from "@/lib/utils";

interface SpaceDetailViewProps {
  space: Space;
  links: PublicNavLinks;
  account?: PublicAccount | null;
  backHref: string;
  bookingHref: string;
  minDate: string;
  initialDate?: string;
}

const RATINGS_PREVIEW = 2;

function Section({ title, aside, children }: { title: string; aside?: React.ReactNode; children: React.ReactNode }) {
  return (
    <section className="rounded-2xl bg-white p-5 ring-1 ring-neutral-200 sm:p-6">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="font-heading text-xs font-bold uppercase tracking-[0.14em] text-neutral-500">
          {title}
        </h2>
        {aside}
      </div>
      <div className="mt-4">{children}</div>
    </section>
  );
}

function MissingInfo({ children }: { children: React.ReactNode }) {
  return (
    <p className="rounded-xl border border-dashed border-neutral-300 bg-neutral-50 px-4 py-6 text-center text-sm text-neutral-500">
      {children}
    </p>
  );
}

const decimalFormatter = new Intl.NumberFormat("es-AR", {
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
});

export function SpaceDetailView({
  space,
  links,
  account,
  backHref,
  bookingHref,
  minDate,
  initialDate = "",
}: SpaceDetailViewProps) {
  const [dateFilter, setDateFilter] = React.useState(initialDate);
  const [onlyAvailable, setOnlyAvailable] = React.useState(false);
  // Visitors see the client actions too: they lead to the login.
  const canBook = !account || account.role === UserRole.CLIENT;
  const slots = [...space.availability].sort((a, b) => a.startsAt.localeCompare(b.startsAt));
  const visibleSlots = slots.filter(
    (slot) =>
      (!dateFilter || localDayKey(slot.startsAt) === dateFilter) &&
      (!onlyAvailable || slot.status === SlotStatus.AVAILABLE)
  );
  const serviceTree = buildMockServiceTree(space);
  const finalPrice = (id: string) => {
    const component = serviceTree.get(id);
    return component ? applyCharge(component.calculatePrice()) : 0;
  };
  const serviceRows = [
    ...space.services.map((service) => ({
      id: service.id,
      name: service.name,
      type: "Individual",
      priceUsd: finalPrice(service.id),
      isPack: false,
      includes: [] as string[],
    })),
    ...space.packs.map((pack) => ({
      id: pack.id,
      name: pack.name,
      type: `Pack (-${pack.discount}%)`,
      priceUsd: finalPrice(pack.id),
      isPack: true,
      includes: space.services
        .filter((service) => pack.componentIds.includes(service.id))
        .map((service) => service.name),
    })),
  ];

  const facts = [
    { label: "Categoría", value: SPACE_CATEGORY_LABELS[space.category] },
    { label: "Capacidad", value: `${space.capacity} personas` },
    { label: "Calle", value: space.street },
    { label: "Número", value: space.number },
    { label: "Localidad", value: space.city },
    { label: "Provincia", value: space.province },
  ];

  return (
    <div className="min-h-screen bg-neutral-50">
      <section className="relative overflow-hidden bg-brand pb-24">
        <div className="brand-glow absolute -right-20 -top-32 size-[28rem]" />
        <PublicHeader links={links} account={account} active="explore" />
        <div className="relative mx-auto max-w-6xl px-4 sm:px-6">
          <Link
            href={backHref}
            className="inline-flex min-h-10 items-center gap-1 text-sm font-medium text-neutral-300 hover:text-white"
          >
            <ChevronLeft className="size-4" />
            Volver a los resultados
          </Link>
        </div>
      </section>

      <div className="relative z-10 mx-auto -mt-20 grid max-w-6xl gap-6 px-4 pb-16 sm:px-6 lg:grid-cols-[1fr_300px]">
        <div className="min-w-0 space-y-6">
          <SpaceGallery images={space.images} spaceName={space.name} />

          <Section title="Descripción">
            {space.description ? (
              <p className="leading-relaxed text-neutral-700">{space.description}</p>
            ) : (
              <MissingInfo>Este espacio todavía no tiene descripción.</MissingInfo>
            )}
          </Section>

          <Section
            title="Disponibilidad"
            aside={slots.length > 0 && <span className="text-xs text-neutral-500">Precios finales</span>}
          >
            {slots.length > 0 && (
              <div className="mb-3 flex flex-col gap-3 rounded-xl bg-neutral-50 p-3 ring-1 ring-neutral-200 sm:flex-row sm:items-center">
                <label className="relative flex-1 sm:max-w-56">
                  <span className="sr-only">Buscar una fecha</span>
                  <CalendarDays className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-primary-500" />
                  <input
                    type="date"
                    min={minDate}
                    value={dateFilter}
                    onChange={(e) => setDateFilter(e.target.value)}
                    className="h-12 w-full rounded-lg border border-neutral-200 bg-white pl-10 pr-3 text-sm text-neutral-900 outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 md:h-10"
                  />
                </label>
                <label className="flex min-h-10 items-center gap-2 text-sm text-neutral-700">
                  <Switch checked={onlyAvailable} onCheckedChange={setOnlyAvailable} />
                  Solo disponibles
                </label>
                {(dateFilter || onlyAvailable) && (
                  <button
                    type="button"
                    onClick={() => {
                      setDateFilter("");
                      setOnlyAvailable(false);
                    }}
                    className="min-h-10 text-sm font-medium text-primary-700 hover:text-primary-800 sm:ml-auto"
                  >
                    Ver todas las fechas
                  </button>
                )}
              </div>
            )}
            {slots.length > 0 && !canBook && (
              <p className="mb-3 text-sm text-neutral-500">
                Solo los clientes pueden reservar y guardar favoritos.
              </p>
            )}
            {slots.length > 0 && visibleSlots.length === 0 && (
              <MissingInfo>
                No hay horarios {onlyAvailable ? "disponibles " : ""}
                {dateFilter ? `el ${formatShortDay(`${dateFilter}T12:00:00-03:00`)}` : "con ese filtro"}.
              </MissingInfo>
            )}
            {slots.length > 0 ? (
              <ul className="divide-y divide-neutral-100">
                {visibleSlots.map((slot) => {
                  const isAvailable = slot.status === SlotStatus.AVAILABLE;
                  return (
                    <li
                      key={slot.id}
                      className="grid grid-cols-[1fr_auto] items-center gap-x-4 gap-y-1 py-3 sm:grid-cols-[9rem_1fr_9rem_7rem]"
                    >
                      <span className="text-sm font-semibold capitalize text-neutral-900">
                        {formatShortDay(slot.startsAt)}
                      </span>
                      <span className="text-sm text-neutral-600 max-sm:order-3">
                        {formatTimeRange(slot.startsAt, slot.endsAt)}
                      </span>
                      <span className="max-sm:order-4">
                        {isAvailable ? (
                          <PriceTag amountUsd={applyCharge(slot.basePriceUsd)} size="sm" />
                        ) : (
                          <span className="text-sm text-neutral-400">-</span>
                        )}
                      </span>
                      <span className="row-span-2 justify-self-end max-sm:order-2 sm:row-span-1">
                        {isAvailable && !canBook ? (
                          <span className="inline-flex min-w-24 justify-center rounded-full bg-success-50 px-3 py-1.5 text-xs font-medium text-success-700">
                            Disponible
                          </span>
                        ) : isAvailable ? (
                          <Link
                            href={`${bookingHref}?space=${space.id}&slot=${slot.id}`}
                            className={cn(buttonVariants({ variant: "gradient", size: "sm" }), "min-w-24")}
                          >
                            Reservar
                          </Link>
                        ) : (
                          <span className="inline-flex min-w-24 justify-center rounded-full bg-neutral-100 px-3 py-1.5 text-xs font-medium text-neutral-500">
                            Ocupado
                          </span>
                        )}
                      </span>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <MissingInfo>El espacio todavía no publicó fechas ni precios.</MissingInfo>
            )}
          </Section>

          <Section
            title="Servicios"
            aside={
              serviceRows.length > 0 && <span className="text-xs text-neutral-500">Precios finales</span>
            }
          >
            {serviceRows.length > 0 ? (
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-left text-xs text-neutral-500">
                    <th className="pb-2 font-medium">Nombre</th>
                    <th className="pb-2 font-medium max-sm:hidden">Tipo</th>
                    <th className="pb-2 text-right font-medium">Precio</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-100">
                  {serviceRows.map((row) => (
                    <tr key={row.id}>
                      <td className="py-3 pr-3">
                        <span className="font-medium text-neutral-900">{row.name}</span>
                        {row.includes.length > 0 && (
                          <span className="mt-0.5 block text-xs text-neutral-500">
                            Incluye: {row.includes.join(" + ")}
                          </span>
                        )}
                        <span
                          className={cn(
                            "mt-1 block w-fit rounded-full px-2 py-0.5 text-[11px] font-semibold sm:hidden",
                            row.isPack ? "bg-secondary-50 text-secondary-700" : "bg-neutral-100 text-neutral-600"
                          )}
                        >
                          {row.type}
                        </span>
                      </td>
                      <td className="py-3 pr-3 max-sm:hidden">
                        <span
                          className={cn(
                            "rounded-full px-2 py-0.5 text-xs font-semibold",
                            row.isPack ? "bg-secondary-50 text-secondary-700" : "bg-neutral-100 text-neutral-600"
                          )}
                        >
                          {row.type}
                        </span>
                      </td>
                      <td className="py-3">
                        <PriceTag amountUsd={row.priceUsd} size="sm" align="end" />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <MissingInfo>Este espacio no publicó servicios.</MissingInfo>
            )}
          </Section>

          <Section title="Política de cancelación">
            <div className="flex gap-3">
              <ShieldCheck className="size-5 shrink-0 text-primary-500" />
              <p className="text-sm leading-relaxed text-neutral-700">
                Podés arrepentirte sin costo de una reserva confirmada dentro de los 10 días
                posteriores al pago, con reintegro del total. Vencido ese plazo, la
                cancelación la gestiona nuestro equipo de soporte con la administración
                del espacio, según sus condiciones.
              </p>
            </div>
          </Section>

          <Section
            title="Calificaciones"
            aside={
              space.ratingCount > 0 && (
                <span className="flex items-center gap-2 text-sm text-neutral-600">
                  <StarRow score={Math.round(space.ratingAverage)} />
                  Promedio:{" "}
                  <span className="font-semibold text-neutral-900">
                    {decimalFormatter.format(space.ratingAverage)}/5
                  </span>
                  ({space.ratingCount})
                </span>
              )
            }
          >
            {space.ratings.length > 0 ? (
              <>
                <ul className="divide-y divide-neutral-100">
                  {space.ratings.slice(0, RATINGS_PREVIEW).map((rating) => (
                    <li key={rating.id} className="py-3 first:pt-0">
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                        <span className="text-sm font-semibold text-neutral-900">{rating.clientName}</span>
                        <StarRow score={rating.score} />
                        <span className="text-xs text-neutral-400">{formatLongDate(rating.date)}</span>
                      </div>
                      <p className="mt-1.5 text-sm leading-relaxed text-neutral-700">{rating.comment}</p>
                    </li>
                  ))}
                </ul>
                <Button variant="outline" size="sm" className="mt-3">
                  Ver todas las calificaciones
                </Button>
              </>
            ) : (
              <MissingInfo>Todavía no tiene calificaciones.</MissingInfo>
            )}
          </Section>
        </div>

        <aside className="lg:sticky lg:top-6 lg:self-start">
          <div className="overflow-hidden rounded-2xl bg-white shadow-lg shadow-brand-night/10 ring-1 ring-neutral-200">
            <div className="relative overflow-hidden bg-brand-navy px-5 py-4">
              <div className="brand-glow absolute -right-10 -top-10 size-32" />
              <h1 className="relative font-heading text-xl font-bold text-white">{space.name}</h1>
            </div>
            <dl className="divide-y divide-neutral-100 px-5">
              {facts.map((fact) => (
                <div key={fact.label} className="flex justify-between gap-4 py-2.5 text-sm">
                  <dt className="text-neutral-500">{fact.label}</dt>
                  <dd className="text-right font-medium text-neutral-900">{fact.value}</dd>
                </div>
              ))}
            </dl>
            {canBook && (
              <div className="p-5 pt-3">
                <Button variant="outline" className="w-full">
                  <Heart className="size-4" />
                  Agregar a favoritos
                </Button>
              </div>
            )}
          </div>
        </aside>
      </div>

      <PublicFooter links={links} />
    </div>
  );
}
