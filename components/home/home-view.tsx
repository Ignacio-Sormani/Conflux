import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  Bell,
  CalendarCheck,
  Check,
  CreditCard,
  ListChecks,
  Mail,
  Search,
  Wallet,
} from "lucide-react";
import { OwnerRequestDialog } from "@/components/home/owner-request-dialog";
import { PublicFooter } from "@/components/public/public-footer";
import {
  PublicHeader,
  type PublicAccount,
  type PublicNavLinks,
} from "@/components/public/public-header";
import { PriceTag } from "@/components/price-tag";
import { SpaceCard, type FavoriteAccess } from "@/components/spaces/space-card";
import { SpaceSearchPanel } from "@/components/spaces/space-search-panel";
import { Button, buttonVariants } from "@/components/ui/button";
import { formatUsd, formatUsdAsArs } from "@/lib/currency";
import { EMPTY_FILTERS } from "@/lib/space-search";
import { FREE_TRIAL_DAYS, type PlanDetails } from "@/lib/plans";
import type { PublicSpaceCard } from "@/lib/data/spaces";
import { cn } from "@/lib/utils";

interface HomeViewProps {
  featuredSpaces: PublicSpaceCard[];
  favorite?: FavoriteAccess | null;
  cities: string[];
  plans: PlanDetails[];
  minDate: string;
  detailHrefBase: string;
  links: PublicNavLinks;
  account?: PublicAccount | null;
}

const HIGHLIGHTS = [
  { icon: Wallet, text: "Precio final en pesos, sin sorpresas" },
  { icon: CreditCard, text: "Pago seguro, en cuotas con tarjeta" },
  { icon: BadgeCheck, text: "Confirmación inmediata" },
];

const STEPS = [
  {
    icon: Search,
    title: "Encontrá el espacio",
    text: "Filtrá por zona, categoría, invitados, fecha y precio. Mirá fotos, servicios y opiniones de otros clientes.",
  },
  {
    icon: CalendarCheck,
    title: "Reservá y pagá",
    text: "Elegí el horario y los servicios. Ves el total antes de pagar y la reserva queda confirmada en cuanto la pagás.",
  },
  {
    icon: ListChecks,
    title: "Organizá el evento",
    text: "Checklist por fecha, invitados, invitaciones por correo y control de costos, con un plan.",
  },
];

const OWNER_BENEFITS = [
  "Publicar tu espacio es gratis.",
  "Cada reserva se paga completa, sin seña.",
  "Recibís el aviso de cada reserva al instante.",
  "Recibís el precio completo de tu espacio: el cargo por servicio lo paga el cliente.",
  "Te acompañamos a cargar tu espacio.",
];

export function HomeView({
  featuredSpaces,
  favorite = null,
  cities,
  plans,
  minDate,
  detailHrefBase,
  links,
  account,
}: HomeViewProps) {
  return (
    <div className="min-h-screen bg-neutral-50">
      <section className="relative overflow-hidden bg-brand pb-28 sm:pb-32">
        <div className="brand-glow absolute -right-24 top-0 size-[34rem]" />
        <div className="brand-glow absolute -left-40 bottom-0 size-80 opacity-60" />
        <PublicHeader links={links} account={account} />
        <div className="relative mx-auto max-w-6xl px-4 pt-8 sm:px-6 sm:pt-14">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary-400">
            Espacios en Rosario · Eventos en todo el país
          </p>
          <h1 className="mt-3 max-w-3xl font-heading text-3xl font-bold leading-tight text-white sm:text-5xl">
            El espacio y la organización de tu evento,{" "}
            <span className="bg-gradient-to-r from-primary-400 to-secondary-400 bg-clip-text text-transparent">
              en un mismo lugar.
            </span>
          </h1>
          <p className="mt-4 max-w-xl text-base text-neutral-300 sm:text-lg">
            Salones, quintas y quinchos con fechas disponibles, precios claros y
            opiniones de otros clientes. Reservá y pagá en el momento.
          </p>
          <ul className="mt-6 flex flex-wrap gap-x-6 gap-y-2">
            {HIGHLIGHTS.map(({ icon: Icon, text }) => (
              <li key={text} className="inline-flex items-center gap-2 text-sm text-neutral-200">
                <Icon className="size-4 text-primary-400" />
                {text}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <div className="relative z-10 mx-auto -mt-20 max-w-6xl px-4 sm:px-6">
        <SpaceSearchPanel
          cities={cities}
          initialFilters={EMPTY_FILTERS}
          resultsHref={links.explore}
          minDate={minDate}
        />
      </div>

      <section className="mx-auto max-w-6xl px-4 pb-16 pt-12 sm:px-6">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 className="font-heading text-xl font-bold text-neutral-900 sm:text-2xl">
              Los mejor calificados
            </h2>
            <p className="mt-1 text-sm text-neutral-500">
              Elegidos por quienes ya hicieron su evento.
            </p>
          </div>
          <Link
            href={links.explore}
            className="hidden items-center gap-1.5 text-sm font-semibold text-primary-700 hover:text-primary-800 sm:inline-flex"
          >
            Ver todos los espacios
            <ArrowRight className="size-4" />
          </Link>
        </div>
        <ul className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {featuredSpaces.map((space) => (
            <li key={space.id} className="flex">
              <SpaceCard space={space} href={`${detailHrefBase}/${space.id}`} favorite={favorite} />
            </li>
          ))}
        </ul>
        <Link
          href={links.explore}
          className={cn(buttonVariants({ variant: "outline" }), "mt-6 w-full sm:hidden")}
        >
          Ver todos los espacios
        </Link>
      </section>

      <section id="planes" className="mx-auto max-w-6xl scroll-mt-6 px-4 pb-16 sm:px-6">
        <div className="max-w-2xl">
          <h2 className="font-heading text-xl font-bold text-neutral-900 sm:text-2xl">
            Organizá tus eventos, con o sin reserva
          </h2>
          <p className="mt-2 text-sm text-neutral-600 sm:text-base">
            Checklist, invitados, invitaciones por correo y control de costos, también si tu
            evento es en un espacio que no reservaste acá. Para reservar no hace falta un plan.
          </p>
        </div>
        <div className="mt-8 grid gap-5 md:grid-cols-2">
          {plans.map((plan) => (
            <article
              key={plan.plan}
              className={cn(
                "relative flex flex-col rounded-2xl bg-white p-6 shadow-sm ring-1",
                plan.hasFreeTrial ? "ring-2 ring-secondary-500/70" : "ring-neutral-200"
              )}
            >
              {plan.hasFreeTrial && (
                <span className="absolute -top-3 left-6 rounded-full bg-gradient-to-r from-primary-500 to-secondary-500 px-3 py-1 text-xs font-semibold text-white">
                  {FREE_TRIAL_DAYS} días gratis
                </span>
              )}
              <h3 className="font-heading text-lg font-bold text-neutral-900">Plan {plan.name}</h3>
              <div className="mt-3 flex items-end gap-2">
                <PriceTag amountUsd={plan.monthlyPriceUsd} size="lg" />
                <span className="pb-6 text-sm text-neutral-500">por mes</span>
              </div>
              {plan.package && (
                <p className="mt-1 text-sm text-neutral-600">
                  o {plan.package.months} meses por {formatUsdAsArs(plan.package.priceUsd)} (
                  {formatUsd(plan.package.priceUsd)}), en un solo pago
                </p>
              )}
              <ul className="mb-6 mt-5 space-y-2.5">
                {plan.features.map((feature) => (
                  <li key={feature} className="flex items-start gap-2.5 text-sm text-neutral-700">
                    <Check className="mt-0.5 size-4 shrink-0 text-primary-500" />
                    {feature}
                  </li>
                ))}
              </ul>
              <Button
                variant={plan.hasFreeTrial ? "gradient" : "outline"}
                className="mt-auto w-full"
              >
                {plan.hasFreeTrial
                  ? `Probá Premium ${FREE_TRIAL_DAYS} días gratis`
                  : `Elegir ${plan.name}`}
              </Button>
            </article>
          ))}
        </div>
        <p className="mt-4 text-xs text-neutral-500">
          Precios con IVA incluido. Podés dar de baja el plan cuando quieras.
        </p>
      </section>

      <section className="border-y border-neutral-200/70 bg-white">
        <ol className="mx-auto grid max-w-6xl gap-8 px-4 py-14 sm:px-6 md:grid-cols-3">
          {STEPS.map(({ icon: Icon, title, text }, index) => (
            <li key={title} className="flex gap-4">
              <div className="relative flex size-12 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-primary-50 to-secondary-50 ring-1 ring-primary-100">
                <Icon className="size-5 text-primary-600" />
                <span className="absolute -right-1.5 -top-1.5 flex size-5 items-center justify-center rounded-full bg-secondary-500 text-[10px] font-bold text-white">
                  {index + 1}
                </span>
              </div>
              <div>
                <h3 className="font-heading text-base font-semibold text-neutral-900">{title}</h3>
                <p className="mt-1 text-sm text-neutral-600">{text}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section id="propietarios" className="relative scroll-mt-6 overflow-hidden bg-brand-navy">
        <div className="brand-glow absolute -left-20 top-1/2 size-96 -translate-y-1/2" />
        <div className="relative mx-auto grid max-w-6xl gap-10 px-4 py-16 sm:px-6 md:grid-cols-2 md:items-center">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-secondary-300">
              Para dueños de espacios
            </p>
            <h2 className="mt-2 font-heading text-2xl font-bold text-white sm:text-3xl">
              ¿Tenés un salón, una quinta o un quincho?
            </h2>
            <p className="mt-3 text-neutral-300">
              Mostralo a quienes buscan espacios en Rosario y recibí reservas pagas, sin
              llamados ni idas y vueltas.
            </p>
            <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
              <OwnerRequestDialog
                triggerClassName={cn(buttonVariants({ variant: "gradient", size: "lg" }))}
              >
                <Mail className="size-4" />
                Solicitar el alta
              </OwnerRequestDialog>
              <span className="text-sm text-neutral-400">
                Sin registro: te contactamos por correo.
              </span>
            </div>
          </div>
          <ul className="space-y-3">
            {OWNER_BENEFITS.map((benefit, index) => (
              <li
                key={benefit}
                className="flex items-start gap-3 rounded-xl bg-white/5 p-4 text-sm text-neutral-100 ring-1 ring-white/10"
              >
                {index === 2 ? (
                  <Bell className="mt-0.5 size-4 shrink-0 text-primary-400" />
                ) : (
                  <Check className="mt-0.5 size-4 shrink-0 text-primary-400" />
                )}
                {benefit}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <PublicFooter links={links} />
    </div>
  );
}
