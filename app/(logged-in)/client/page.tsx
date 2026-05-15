"use client";

import { useSession } from "next-auth/react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  CalendarDays,
  Search,
  ArrowRight,
  MapPin,
  Users,
  Star,
  Heart,
  Clock,
  TrendingUp,
  CalendarClock,
  Sparkles,
  Building2,
  ChevronRight,
} from "lucide-react";
import { cn } from "@/lib/utils";
import Link from "next/link";

function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return "Buenos d\u00edas";
  if (hour < 19) return "Buenas tardes";
  return "Buenas noches";
}

const QUICK_ACTIONS = [
  {
    title: "Explorar Espacios",
    description: "Descubr\u00ed el espacio ideal",
    icon: Search,
    href: "/client/explore",
    gradient: "from-primary-500 to-primary-600",
    shadow: "shadow-primary-500/25",
  },
  {
    title: "Crear Evento",
    description: "Planific\u00e1 tu pr\u00f3ximo evento",
    icon: CalendarDays,
    href: "/client/events/new",
    gradient: "from-secondary-500 to-secondary-600",
    shadow: "shadow-secondary-500/25",
  },
  {
    title: "Mis Reservas",
    description: "Gestion\u00e1 tus reservas",
    icon: CalendarClock,
    href: "/client/bookings",
    gradient: "from-primary-600 to-secondary-500",
    shadow: "shadow-primary-500/20",
  },
];

const MOCK_STATS = [
  {
    label: "Eventos Activos",
    value: "3",
    trend: "+1 este mes",
    icon: CalendarDays,
    color: "text-primary-600",
    bg: "bg-primary-50",
    border: "border-primary-100",
  },
  {
    label: "Reservas Pendientes",
    value: "2",
    trend: "En revisi\u00f3n",
    icon: Clock,
    color: "text-warning-600",
    bg: "bg-warning-50",
    border: "border-warning-100",
  },
  {
    label: "Espacios Favoritos",
    value: "8",
    trend: "+3 nuevos",
    icon: Heart,
    color: "text-error-500",
    bg: "bg-error-50",
    border: "border-error-100",
  },
  {
    label: "Reservas Completadas",
    value: "12",
    trend: "Este a\u00f1o",
    icon: TrendingUp,
    color: "text-success-600",
    bg: "bg-success-50",
    border: "border-success-100",
  },
];

const MOCK_UPCOMING = [
  {
    id: "1",
    event: "Conferencia Tech 2026",
    space: "Sal\u00f3n Auditorio Central",
    date: "15 Feb 2026",
    time: "09:00 - 18:00",
    status: "confirmed" as const,
    capacity: 200,
  },
  {
    id: "2",
    event: "Workshop de Dise\u00f1o",
    space: "Sala Creativa Norte",
    date: "22 Feb 2026",
    time: "14:00 - 17:00",
    status: "pending" as const,
    capacity: 40,
  },
  {
    id: "3",
    event: "Networking Emprendedores",
    space: "Terraza Rooftop",
    date: "1 Mar 2026",
    time: "19:00 - 23:00",
    status: "approved" as const,
    capacity: 80,
  },
];

const MOCK_FEATURED_SPACES = [
  {
    id: "1",
    name: "Sal\u00f3n Auditorio Central",
    institution: "Centro Cultural Metropolitano",
    location: "Buenos Aires, CABA",
    capacity: 200,
    price: 85000,
    rating: 4.8,
    category: "Conferencia",
  },
  {
    id: "2",
    name: "Jard\u00edn de Eventos Vintage",
    institution: "Quinta Los Naranjos",
    location: "San Isidro, GBA",
    capacity: 150,
    price: 120000,
    rating: 4.9,
    category: "Social",
  },
  {
    id: "3",
    name: "Sala Ejecutiva Premium",
    institution: "Torre Empresarial Libertad",
    location: "Microcentro, CABA",
    capacity: 30,
    price: 45000,
    rating: 4.7,
    category: "Corporativo",
  },
];

export default function ClientDashboard() {
  const { data: session } = useSession();
  const user = session?.user as {
    firstname?: string;
    lastname?: string;
  } | undefined;

  const firstname = user?.firstname || "Usuario";
  const greeting = getGreeting();

  return (
    <div className="space-y-6 pb-8 md:pb-6">
      {/* Welcome Section */}
      <section>
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="font-heading text-2xl font-bold tracking-tight text-neutral-900 sm:text-3xl">
              {greeting}, {firstname}
            </h1>
            <p className="mt-1 text-sm text-neutral-500 sm:text-base">
              Gestion&aacute; tus eventos y descubr&iacute; nuevos espacios para
              tu pr&oacute;ximo evento.
            </p>
          </div>
          <Link href="/client/explore">
            <Button
              variant="gradient"
              className="w-full shadow-lg shadow-primary-500/20 sm:w-auto"
            >
              <Search className="h-4 w-4" />
              Explorar Espacios
            </Button>
          </Link>
        </div>
      </section>

      {/* Quick Actions */}
      <section className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        {QUICK_ACTIONS.map((action) => (
          <Link key={action.href} href={action.href}>
            <div
              className={cn(
                "group relative overflow-hidden rounded-2xl bg-gradient-to-br p-5 text-white shadow-lg transition-all duration-300 hover:-translate-y-1 hover:shadow-xl active:scale-[0.98]",
                action.gradient,
                action.shadow
              )}
            >
              {/* Shine overlay */}
              <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/10 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />

              <div className="relative flex items-center justify-between">
                <div>
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/20 backdrop-blur-sm">
                    <action.icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-3 font-heading text-base font-bold">
                    {action.title}
                  </h3>
                  <p className="mt-0.5 text-sm text-white/80">
                    {action.description}
                  </p>
                </div>
                <ArrowRight className="h-5 w-5 text-white/60 transition-transform duration-300 group-hover:translate-x-1" />
              </div>
            </div>
          </Link>
        ))}
      </section>

      {/* Stats Grid */}
      <section className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {MOCK_STATS.map((stat) => (
          <Card
            key={stat.label}
            variant="elevated"
            className="group border border-neutral-100 transition-all duration-200 hover:-translate-y-0.5"
          >
            <CardContent className="p-4 sm:p-5">
              <div className="flex items-start justify-between">
                <div
                  className={cn(
                    "flex h-10 w-10 items-center justify-center rounded-xl border",
                    stat.bg,
                    stat.border
                  )}
                >
                  <stat.icon className={cn("h-5 w-5", stat.color)} />
                </div>
              </div>
              <div className="mt-3">
                <p className="font-heading text-2xl font-bold text-neutral-900 sm:text-3xl">
                  {stat.value}
                </p>
                <p className="mt-0.5 text-xs font-medium text-neutral-500 sm:text-sm">
                  {stat.label}
                </p>
              </div>
              <p className="mt-2 text-[11px] font-medium text-neutral-400">
                {stat.trend}
              </p>
            </CardContent>
          </Card>
        ))}
      </section>

      {/* Two Column Section */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-5">
        {/* Upcoming Bookings */}
        <section className="lg:col-span-3">
          <Card
            variant="elevated"
            className="border border-neutral-100 overflow-visible"
          >
            <CardHeader className="border-none pb-0">
              <div className="flex w-full items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary-50">
                    <CalendarClock className="h-4 w-4 text-primary-600" />
                  </div>
                  <CardTitle className="font-heading text-base">
                    Pr&oacute;ximas Reservas
                  </CardTitle>
                </div>
                <Link href="/client/bookings">
                  <Button variant="ghost" size="sm" className="gap-1 text-xs">
                    Ver todas
                    <ChevronRight className="h-3.5 w-3.5" />
                  </Button>
                </Link>
              </div>
            </CardHeader>
            <CardContent className="p-4 pt-3">
              <div className="space-y-3">
                {MOCK_UPCOMING.map((booking) => (
                  <div
                    key={booking.id}
                    className="group flex items-center gap-4 rounded-xl border border-neutral-100 bg-neutral-50/50 p-4 transition-all duration-200 hover:border-primary-200 hover:bg-white hover:shadow-md"
                  >
                    {/* Date pill */}
                    <div className="hidden shrink-0 flex-col items-center rounded-xl bg-white px-3 py-2 text-center shadow-sm ring-1 ring-neutral-100 sm:flex">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-primary-500">
                        {booking.date.split(" ")[1]}
                      </span>
                      <span className="font-heading text-xl font-bold text-neutral-900">
                        {booking.date.split(" ")[0]}
                      </span>
                    </div>

                    {/* Content */}
                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <h4 className="truncate text-sm font-bold text-neutral-900">
                            {booking.event}
                          </h4>
                          <p className="mt-0.5 flex items-center gap-1 truncate text-xs text-neutral-500">
                            <Building2 className="h-3 w-3 shrink-0" />
                            {booking.space}
                          </p>
                        </div>
                        <Badge
                          variant={booking.status}
                          size="sm"
                          className="shrink-0"
                        >
                          {booking.status === "confirmed"
                            ? "Confirmada"
                            : booking.status === "pending"
                            ? "Pendiente"
                            : "Aprobada"}
                        </Badge>
                      </div>
                      <div className="mt-2 flex items-center gap-3 text-xs text-neutral-400">
                        <span className="flex items-center gap-1">
                          <Clock className="h-3 w-3" />
                          {booking.time}
                        </span>
                        <span className="flex items-center gap-1">
                          <Users className="h-3 w-3" />
                          {booking.capacity} pers.
                        </span>
                        <span className="flex items-center gap-1 sm:hidden">
                          <CalendarDays className="h-3 w-3" />
                          {booking.date}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </section>

        {/* Featured Spaces */}
        <section className="lg:col-span-2">
          <Card
            variant="elevated"
            className="border border-neutral-100 overflow-visible"
          >
            <CardHeader className="border-none pb-0">
              <div className="flex w-full items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-secondary-50">
                    <Sparkles className="h-4 w-4 text-secondary-600" />
                  </div>
                  <CardTitle className="font-heading text-base">
                    Espacios Destacados
                  </CardTitle>
                </div>
                <Link href="/client/explore">
                  <Button variant="ghost" size="sm" className="gap-1 text-xs">
                    Ver m&aacute;s
                    <ChevronRight className="h-3.5 w-3.5" />
                  </Button>
                </Link>
              </div>
            </CardHeader>
            <CardContent className="p-4 pt-3">
              <div className="space-y-3">
                {MOCK_FEATURED_SPACES.map((space) => (
                  <div
                    key={space.id}
                    className="group cursor-pointer overflow-hidden rounded-xl border border-neutral-100 bg-neutral-50/50 transition-all duration-200 hover:border-primary-200 hover:bg-white hover:shadow-md"
                  >
                    {/* Image placeholder */}
                    <div className="relative h-28 overflow-hidden bg-gradient-to-br from-neutral-100 to-neutral-200 sm:h-32">
                      <div className="flex h-full w-full items-center justify-center">
                        <Building2 className="h-8 w-8 text-neutral-300" />
                      </div>
                      {/* Overlay info */}
                      <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/60 to-transparent px-3 pb-2.5 pt-6">
                        <h4 className="truncate text-sm font-bold text-white">
                          {space.name}
                        </h4>
                        <p className="truncate text-[11px] text-white/80">
                          {space.institution}
                        </p>
                      </div>
                      {/* Category badge */}
                      <Badge
                        variant="default"
                        size="sm"
                        className="absolute right-2.5 top-2.5 bg-white/90 text-neutral-800 backdrop-blur-sm"
                      >
                        {space.category}
                      </Badge>
                      {/* Favorite button */}
                      <button className="absolute left-2.5 top-2.5 flex h-7 w-7 items-center justify-center rounded-full bg-white/90 text-neutral-500 backdrop-blur-sm transition-all hover:bg-white hover:text-error-500">
                        <Heart className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    {/* Details */}
                    <div className="p-3">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3 text-[11px] text-neutral-500">
                          <span className="flex items-center gap-1">
                            <MapPin className="h-3 w-3" />
                            {space.location}
                          </span>
                          <span className="flex items-center gap-1">
                            <Users className="h-3 w-3" />
                            {space.capacity}
                          </span>
                        </div>
                        <div className="flex items-center gap-1">
                          <Star className="h-3 w-3 fill-warning-500 text-warning-500" />
                          <span className="text-xs font-bold text-neutral-700">
                            {space.rating}
                          </span>
                        </div>
                      </div>
                      <div className="mt-2 flex items-center justify-between border-t border-neutral-100 pt-2">
                        <div className="flex items-baseline gap-0.5">
                          <span className="text-sm font-bold text-neutral-900">
                            ${space.price.toLocaleString()}
                          </span>
                          <span className="text-[10px] text-neutral-400">
                            /d&iacute;a
                          </span>
                        </div>
                        <Button
                          variant="default"
                          size="xs"
                          className="rounded-lg text-[11px]"
                        >
                          Ver Detalle
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </section>
      </div>
    </div>
  );
}
