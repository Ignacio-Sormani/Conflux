import Link from "next/link";
import Image from "next/image";
import { auth } from "@/auth";
import { Button } from "@/components/ui/button";
import {
  ArrowRight,
  Building2,
  Calendar,
  CheckCircle2,
  Globe,
  Headphones,
  MapPin,
  Menu,
  MousePointerClick,
  Search,
  Shield,
  Sparkles,
  Star,
  TrendingUp,
  Users,
  Zap,
} from "lucide-react";

export default async function LandingPage() {
  const session = await auth();

  return (
    <div className="min-h-screen antialiased">
      {/* ─── Navigation ─── */}
      <nav className="sticky top-0 z-50 border-b border-neutral-800 bg-neutral-950/95 backdrop-blur-lg">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5 sm:px-8">
          <Link href="/" className="flex items-center gap-2">
            <Image
              src="/logos/primary-logo.png"
              alt="Conflux"
              width={32}
              height={32}
              className="object-contain"
            />
            <span className="font-heading text-lg font-bold text-white">
              Conflux
            </span>
          </Link>

          <div className="hidden items-center gap-7 md:flex">
            <Link
              href="#soluciones"
              className="text-[13px] font-medium text-neutral-400 transition-colors hover:text-white"
            >
              Soluciones
            </Link>
            <Link
              href="#como-funciona"
              className="text-[13px] font-medium text-neutral-400 transition-colors hover:text-white"
            >
              Cómo Funciona
            </Link>
            <Link
              href="#espacios"
              className="text-[13px] font-medium text-neutral-400 transition-colors hover:text-white"
            >
              Espacios
            </Link>
          </div>

          <div className="flex items-center gap-2">
            {session?.user ? (
              <Link href="/dashboard">
                <Button size="sm">
                  Dashboard
                  <ArrowRight className="ml-1 h-3.5 w-3.5" />
                </Button>
              </Link>
            ) : (
              <>
                <Link href="/login" className="hidden sm:block">
                  <Button variant="ghost" size="sm" className="text-neutral-300 hover:bg-neutral-800 hover:text-white">
                    Iniciar Sesión
                  </Button>
                </Link>
                <Link href="/register">
                  <Button size="sm">Empezar</Button>
                </Link>
              </>
            )}
            <button
              className="ml-1 flex h-10 w-10 items-center justify-center rounded-lg text-neutral-400 hover:bg-neutral-800 md:hidden"
              aria-label="Menú"
            >
              <Menu className="h-5 w-5" />
            </button>
          </div>
        </div>
      </nav>

      {/* ─── Hero ─── */}
      <section className="bg-white px-5 pb-20 pt-14 sm:px-8 sm:pb-28 sm:pt-20 lg:pt-24">
        <div className="mx-auto max-w-6xl text-center">
          {/* Badge */}
          <div className="mb-8 inline-flex items-center gap-2 rounded-full border border-neutral-200 bg-neutral-50 px-4 py-1.5">
            <Sparkles className="h-3.5 w-3.5 text-primary-500" />
            <span className="text-xs font-medium text-neutral-600">
              Eventos conectados. Experiencias integradas.
            </span>
          </div>

          <h1 className="mx-auto mb-6 max-w-3xl font-heading text-[2.25rem] font-bold leading-[1.1] tracking-tight text-neutral-900 sm:text-5xl lg:text-6xl">
            Organizá eventos increíbles en los mejores espacios
          </h1>

          <p className="mx-auto mb-10 max-w-xl text-base leading-relaxed text-neutral-500 sm:text-lg">
            Conflux conecta organizadores con espacios verificados. Buscá,
            reservá y gestioná todo desde un solo lugar.
          </p>

          {/* CTAs */}
          <div className="flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link href="/register">
              <Button size="lg" className="w-full min-w-[200px] sm:w-auto">
                Explorar Espacios
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
            <Link href="/register-admin">
              <Button
                variant="outline"
                size="lg"
                className="w-full min-w-[200px] sm:w-auto"
              >
                Publicar mi Espacio
              </Button>
            </Link>
          </div>

          {/* Stats row */}
          <div className="mx-auto mt-16 grid max-w-lg grid-cols-3 divide-x divide-neutral-200 sm:mt-20">
            {[
              { value: "1,500+", label: "Espacios" },
              { value: "50,000+", label: "Eventos" },
              { value: "4.9", label: "Valoración" },
            ].map((stat) => (
              <div key={stat.label} className="px-4 text-center sm:px-6">
                <p className="font-heading text-2xl font-bold text-neutral-900 sm:text-3xl">
                  {stat.value}
                </p>
                <p className="mt-1 text-xs text-neutral-400 sm:text-sm">
                  {stat.label}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── Product Preview (visual separator) ─── */}
      <section className="bg-primary-50 px-5 py-16 sm:px-8 sm:py-20">
        <div className="mx-auto max-w-5xl">
          {/* Simulated dashboard UI */}
          <div className="overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-xl shadow-neutral-200/50">
            {/* Top bar */}
            <div className="flex items-center gap-3 border-b border-neutral-100 px-5 py-3">
              <div className="flex gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-neutral-200" />
                <span className="h-2.5 w-2.5 rounded-full bg-neutral-200" />
                <span className="h-2.5 w-2.5 rounded-full bg-neutral-200" />
              </div>
              <div className="flex-1">
                <div className="mx-auto h-5 w-48 rounded-md bg-neutral-50" />
              </div>
            </div>

            {/* Content area */}
            <div className="grid md:grid-cols-3">
              {/* Sidebar hint */}
              <div className="hidden border-r border-neutral-100 p-6 md:block">
                <div className="mb-6 flex items-center gap-2">
                  <Image
                    src="/logos/primary-logo.png"
                    alt=""
                    width={10}
                    height={10}
                    className="object-contain"
                  />
                  <span className="font-heading text-sm font-bold text-neutral-900">
                    Conflux
                  </span>
                </div>
                <div className="space-y-1">
                  {["Dashboard", "Mis Reservas", "Calendario", "Favoritos", "Mensajes"].map(
                    (item, i) => (
                      <div
                        key={item}
                        className={`rounded-lg px-3 py-2 text-xs font-medium ${
                          i === 0
                            ? "bg-primary-50 text-primary-700"
                            : "text-neutral-400"
                        }`}
                      >
                        {item}
                      </div>
                    )
                  )}
                </div>
              </div>

              {/* Main content */}
              <div className="col-span-2 p-5 sm:p-8">
                {/* Mini cards row */}
                <div className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-3">
                  <div className="rounded-xl border border-neutral-100 bg-neutral-50 p-4">
                    <p className="text-[10px] font-medium uppercase tracking-wider text-neutral-400">
                      Próximo Evento
                    </p>
                    <p className="mt-1 font-heading text-lg font-bold text-neutral-900">
                      15 Mar
                    </p>
                    <p className="text-xs text-neutral-400">18:00 hs</p>
                  </div>
                  <div className="rounded-xl border border-neutral-100 bg-neutral-50 p-4">
                    <p className="text-[10px] font-medium uppercase tracking-wider text-neutral-400">
                      Invitados
                    </p>
                    <p className="mt-1 font-heading text-lg font-bold text-neutral-900">
                      85/120
                    </p>
                    <div className="mt-1.5 h-1 overflow-hidden rounded-full bg-neutral-200">
                      <div className="h-full w-[71%] rounded-full bg-primary-500" />
                    </div>
                  </div>
                  <div className="hidden rounded-xl border border-neutral-100 bg-neutral-50 p-4 sm:block">
                    <p className="text-[10px] font-medium uppercase tracking-wider text-neutral-400">
                      Estado
                    </p>
                    <div className="mt-2 flex items-center gap-1.5">
                      <CheckCircle2 className="h-4 w-4 text-success-500" />
                      <span className="text-sm font-semibold text-success-700">
                        Confirmado
                      </span>
                    </div>
                  </div>
                </div>

                {/* Space card preview */}
                <div className="flex gap-4 rounded-xl border border-neutral-100 p-4">
                  <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-lg bg-primary-50 sm:h-24 sm:w-24">
                    <Building2 className="h-8 w-8 text-primary-300" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="mb-1 flex items-center gap-2">
                      <h3 className="truncate text-sm font-bold text-neutral-900">
                        Salón Jardín del Lago
                      </h3>
                      <span className="shrink-0 rounded-full bg-success-50 px-2 py-0.5 text-[10px] font-semibold text-success-700">
                        Disponible
                      </span>
                    </div>
                    <p className="mb-2 flex items-center gap-1 text-xs text-neutral-400">
                      <MapPin className="h-3 w-3" />
                      Palermo, Buenos Aires
                    </p>
                    <div className="flex items-center gap-3">
                      <span className="flex items-center gap-1 text-xs text-neutral-500">
                        <Users className="h-3 w-3" />
                        120 personas
                      </span>
                      <span className="flex items-center gap-0.5 text-xs text-neutral-500">
                        <Star className="h-3 w-3 fill-warning-400 text-warning-400" />
                        4.8
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ─── Soluciones — Bento Grid ─── */}
      <section id="soluciones" className="bg-white px-5 py-20 sm:px-8 sm:py-28">
        <div className="mx-auto max-w-6xl">
          <div className="mb-14 max-w-lg">
            <p className="mb-2 text-xs font-bold uppercase tracking-widest text-primary-600">
              Soluciones
            </p>
            <h2 className="mb-4 font-heading text-3xl font-bold tracking-tight text-neutral-900 sm:text-4xl">
              Todo para gestionar tu evento de principio a fin
            </h2>
            <p className="text-base leading-relaxed text-neutral-500">
              Herramientas que simplifican cada etapa — desde encontrar el
              espacio hasta el día del evento.
            </p>
          </div>

          {/* Bento grid */}
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 sm:gap-4">
            {/* Large card — spans 2 cols on lg */}
            <div className="flex flex-col justify-between rounded-2xl border border-neutral-200 bg-neutral-50 p-6 sm:p-8 lg:col-span-2">
              <div>
                <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-xl bg-primary-100">
                  <Search className="h-5 w-5 text-primary-600" />
                </div>
                <h3 className="mb-2 font-heading text-xl font-bold text-neutral-900">
                  Búsqueda inteligente
                </h3>
                <p className="max-w-md text-sm leading-relaxed text-neutral-500">
                  Filtrá por ubicación, capacidad, precio, tipo de evento y
                  servicios incluidos. Compará opciones y encontrá exactamente
                  lo que necesitás.
                </p>
              </div>
              {/* Visual: mini search bar mockup */}
              <div className="mt-6 flex items-center gap-2 rounded-xl border border-neutral-200 bg-white px-4 py-3">
                <Search className="h-4 w-4 text-neutral-300" />
                <span className="text-sm text-neutral-300">
                  Buscar espacios en Buenos Aires...
                </span>
                <div className="ml-auto flex gap-1.5">
                  <span className="rounded-md bg-neutral-100 px-2 py-0.5 text-[10px] font-medium text-neutral-500">
                    100+ pers
                  </span>
                  <span className="rounded-md bg-primary-50 px-2 py-0.5 text-[10px] font-medium text-primary-600">
                    Aire Libre
                  </span>
                </div>
              </div>
            </div>

            {/* Calendar card */}
            <div className="rounded-2xl border border-neutral-200 bg-neutral-50 p-6 sm:p-8">
              <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-xl bg-secondary-100">
                <Calendar className="h-5 w-5 text-secondary-600" />
              </div>
              <h3 className="mb-2 text-base font-bold text-neutral-900">
                Disponibilidad en tiempo real
              </h3>
              <p className="text-sm leading-relaxed text-neutral-500">
                Visualizá al instante qué fechas están disponibles y reservá tu
                horario con un click.
              </p>
            </div>

            {/* Security card */}
            <div className="rounded-2xl border border-neutral-200 bg-neutral-50 p-6 sm:p-8">
              <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-xl bg-success-100">
                <Shield className="h-5 w-5 text-success-600" />
              </div>
              <h3 className="mb-2 text-base font-bold text-neutral-900">
                Pagos protegidos
              </h3>
              <p className="text-sm leading-relaxed text-neutral-500">
                Transacciones seguras con contratos digitales y garantía
                de comprador incluida.
              </p>
            </div>

            {/* Large card — spans 2 cols on lg */}
            <div className="flex flex-col justify-between rounded-2xl border border-neutral-200 bg-neutral-50 p-6 sm:p-8 lg:col-span-2">
              <div>
                <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-xl bg-warning-100">
                  <Users className="h-5 w-5 text-warning-600" />
                </div>
                <h3 className="mb-2 font-heading text-xl font-bold text-neutral-900">
                  Gestión completa de invitados
                </h3>
                <p className="max-w-md text-sm leading-relaxed text-neutral-500">
                  Controlá capacidad, enviá invitaciones, seguí confirmaciones
                  en tiempo real y compartí detalles del evento — todo desde tu
                  panel.
                </p>
              </div>
              {/* Visual: mini guest list */}
              <div className="mt-6 space-y-2">
                {[
                  { name: "María García", status: "Confirmado", color: "text-success-600 bg-success-50" },
                  { name: "Lucas Sánchez", status: "Pendiente", color: "text-warning-600 bg-warning-50" },
                  { name: "Ana Rodríguez", status: "Confirmado", color: "text-success-600 bg-success-50" },
                ].map((guest) => (
                  <div
                    key={guest.name}
                    className="flex items-center justify-between rounded-lg border border-neutral-200 bg-white px-4 py-2.5"
                  >
                    <div className="flex items-center gap-3">
                      <div className="flex h-7 w-7 items-center justify-center rounded-full bg-neutral-100 text-[10px] font-bold text-neutral-500">
                        {guest.name.split(" ").map((n) => n[0]).join("")}
                      </div>
                      <span className="text-xs font-medium text-neutral-700">
                        {guest.name}
                      </span>
                    </div>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${guest.color}`}
                    >
                      {guest.status}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Analytics */}
            <div className="rounded-2xl border border-neutral-200 bg-neutral-50 p-6 sm:p-8">
              <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-xl bg-info-100">
                <TrendingUp className="h-5 w-5 text-info-600" />
              </div>
              <h3 className="mb-2 text-base font-bold text-neutral-900">
                Reportes y métricas
              </h3>
              <p className="text-sm leading-relaxed text-neutral-500">
                Analizá el rendimiento de tus eventos con métricas claras
                para optimizar tu presupuesto.
              </p>
            </div>

            {/* Support */}
            <div className="rounded-2xl border border-neutral-200 bg-neutral-50 p-6 sm:p-8">
              <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-xl bg-neutral-200">
                <Headphones className="h-5 w-5 text-neutral-600" />
              </div>
              <h3 className="mb-2 text-base font-bold text-neutral-900">
                Soporte dedicado
              </h3>
              <p className="text-sm leading-relaxed text-neutral-500">
                Equipo de soporte disponible para ayudarte en cada etapa de
                la organización de tu evento.
              </p>
            </div>

            {/* Integrations */}
            <div className="rounded-2xl border border-neutral-200 bg-neutral-50 p-6 sm:p-8">
              <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-xl bg-secondary-100">
                <Globe className="h-5 w-5 text-secondary-600" />
              </div>
              <h3 className="mb-2 text-base font-bold text-neutral-900">
                Toda Latinoamérica
              </h3>
              <p className="text-sm leading-relaxed text-neutral-500">
                Espacios verificados en Argentina, Chile, Colombia, México
                y más. Organizá donde quieras.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ─── Cómo Funciona — Horizontal timeline ─── */}
      <section id="como-funciona" className="bg-neutral-950 px-5 py-20 sm:px-8 sm:py-28">
        <div className="mx-auto max-w-6xl">
          <div className="mb-16 text-center">
            <p className="mb-2 text-xs font-bold uppercase tracking-widest text-primary-400">
              Cómo Funciona
            </p>
            <h2 className="mb-4 font-heading text-3xl font-bold tracking-tight text-white sm:text-4xl">
              Tres pasos para tu evento
            </h2>
            <p className="mx-auto max-w-md text-base text-neutral-400">
              Desde la idea hasta el día — todo en una misma plataforma.
            </p>
          </div>

          <div className="grid gap-6 md:grid-cols-3">
            {[
              {
                step: "01",
                icon: Search,
                title: "Buscá y Compará",
                desc: "Filtrá por ubicación, precio y capacidad. Mirá fotos, leé reviews y compará opciones.",
                accent: "border-primary-500/30 bg-primary-500/5",
                iconColor: "text-primary-400",
                numColor: "text-primary-500",
              },
              {
                step: "02",
                icon: MousePointerClick,
                title: "Reservá Online",
                desc: "Elegí tu fecha, confirmá en segundos y pagá de forma segura. Sin intermediarios.",
                accent: "border-secondary-500/30 bg-secondary-500/5",
                iconColor: "text-secondary-400",
                numColor: "text-secondary-500",
              },
              {
                step: "03",
                icon: Zap,
                title: "Gestioná Todo",
                desc: "Invitados, servicios, timeline, coordinación con el espacio — todo desde tu panel.",
                accent: "border-success-500/30 bg-success-500/5",
                iconColor: "text-success-400",
                numColor: "text-success-500",
              },
            ].map((item) => (
              <div
                key={item.step}
                className={`rounded-2xl border p-6 sm:p-8 ${item.accent}`}
              >
                <div className="mb-5 flex items-center justify-between">
                  <item.icon className={`h-6 w-6 ${item.iconColor}`} />
                  <span
                    className={`font-heading text-3xl font-bold ${item.numColor} opacity-40`}
                  >
                    {item.step}
                  </span>
                </div>
                <h3 className="mb-2 font-heading text-lg font-bold text-white">
                  {item.title}
                </h3>
                <p className="text-sm leading-relaxed text-neutral-400">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── Espacios (Categories) ─── */}
      <section id="espacios" className="bg-secondary-50 px-5 py-20 sm:px-8 sm:py-28">
        <div className="mx-auto max-w-6xl">
          <div className="mb-14 text-center">
            <p className="mb-2 text-xs font-bold uppercase tracking-widest text-secondary-600">
              Categorías
            </p>
            <h2 className="mb-4 font-heading text-3xl font-bold tracking-tight text-neutral-900 sm:text-4xl">
              Espacios para cada tipo de evento
            </h2>
            <p className="mx-auto max-w-md text-base text-neutral-500">
              Desde conferencias corporativas hasta bodas al aire libre — tenemos el lugar indicado.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
            {[
              {
                icon: Building2,
                title: "Conferencias",
                count: "120+ espacios",
                bg: "bg-white",
                iconColor: "text-primary-500",
                border: "border-secondary-100",
              },
              {
                icon: Star,
                title: "Salones",
                count: "85+ espacios",
                bg: "bg-white",
                iconColor: "text-secondary-500",
                border: "border-secondary-100",
              },
              {
                icon: MapPin,
                title: "Aire Libre",
                count: "95+ espacios",
                bg: "bg-white",
                iconColor: "text-success-500",
                border: "border-secondary-100",
              },
              {
                icon: Sparkles,
                title: "Únicos",
                count: "60+ espacios",
                bg: "bg-white",
                iconColor: "text-warning-500",
                border: "border-secondary-100",
              },
            ].map((cat, i) => (
              <div
                key={i}
                className={`group cursor-pointer rounded-2xl border ${cat.border} ${cat.bg} p-5 text-center transition-shadow duration-200 hover:shadow-md sm:p-7`}
              >
                <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-secondary-100/60">
                  <cat.icon
                    className={`h-6 w-6 ${cat.iconColor} transition-transform duration-200 group-hover:scale-110`}
                  />
                </div>
                <h3 className="mb-1 text-sm font-bold text-neutral-900 sm:text-base">
                  {cat.title}
                </h3>
                <p className="text-xs text-neutral-500">{cat.count}</p>
              </div>
            ))}
          </div>

          <div className="mt-10 text-center">
            <Link href="/register">
              <Button variant="outline-secondary">
                Ver todos los espacios
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* ─── Dual CTA ─── */}
      <section className="bg-primary-50 px-5 py-20 sm:px-8 sm:py-28">
        <div className="mx-auto grid max-w-6xl gap-4 md:grid-cols-2">
          {/* Organizers */}
          <div className="rounded-2xl border border-neutral-200 bg-white p-7 sm:p-10">
            <p className="mb-4 text-xs font-bold uppercase tracking-widest text-primary-600">
              Para Organizadores
            </p>
            <h3 className="mb-3 font-heading text-2xl font-bold text-neutral-900 sm:text-3xl">
              Encontrá el lugar perfecto
            </h3>
            <p className="mb-8 max-w-sm text-sm leading-relaxed text-neutral-500">
              Buscá entre cientos de espacios verificados, compará precios y
              reviews, reservá con pago seguro y gestioná todo desde tu panel.
            </p>
            <ul className="mb-8 space-y-3">
              {[
                "Búsqueda avanzada con filtros",
                "Reserva y pago 100% online",
                "Panel de gestión de invitados",
              ].map((item) => (
                <li
                  key={item}
                  className="flex items-center gap-2.5 text-sm text-neutral-600"
                >
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-primary-500" />
                  {item}
                </li>
              ))}
            </ul>
            <Link href="/register">
              <Button>
                Explorar Espacios
                <ArrowRight className="ml-1.5 h-4 w-4" />
              </Button>
            </Link>
          </div>

          {/* Institutions */}
          <div className="rounded-2xl border border-neutral-200 bg-white p-7 sm:p-10">
            <p className="mb-4 text-xs font-bold uppercase tracking-widest text-secondary-600">
              Para Instituciones
            </p>
            <h3 className="mb-3 font-heading text-2xl font-bold text-neutral-900 sm:text-3xl">
              Potenciá tu espacio
            </h3>
            <p className="mb-8 max-w-sm text-sm leading-relaxed text-neutral-500">
              Publicá tu espacio, gestioná reservas automáticamente y llegá a
              miles de organizadores que buscan lugares como el tuyo.
            </p>
            <ul className="mb-8 space-y-3">
              {[
                "Publicación y fotos ilimitadas",
                "Calendario de reservas automático",
                "Alcance a miles de organizadores",
              ].map((item) => (
                <li
                  key={item}
                  className="flex items-center gap-2.5 text-sm text-neutral-600"
                >
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-secondary-500" />
                  {item}
                </li>
              ))}
            </ul>
            <Link href="/register-admin">
              <Button variant="secondary">
                Registrar mi Espacio
                <ArrowRight className="ml-1.5 h-4 w-4" />
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* ─── Final CTA ─── */}
      <section className="bg-white px-5 py-24 sm:px-8 sm:py-32">
        <div className="mx-auto max-w-xl text-center">
          <h2 className="mb-4 font-heading text-3xl font-bold tracking-tight text-neutral-900 sm:text-4xl">
            Empezá a organizar hoy
          </h2>
          <p className="mb-8 text-base leading-relaxed text-neutral-500">
            Creá tu cuenta gratis y descubrí por qué miles de organizadores ya
            eligen Conflux.
          </p>
          <div className="flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link href="/register">
              <Button size="lg" className="w-full sm:w-auto">
                Crear Cuenta Gratis
                <ArrowRight className="ml-1.5 h-4 w-4" />
              </Button>
            </Link>
            <Link href="/login">
              <Button
                variant="ghost"
                size="lg"
                className="w-full sm:w-auto"
              >
                Ya tengo cuenta
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* ─── Footer ─── */}
      <footer className="bg-neutral-950 px-5 py-12 sm:px-8">
        <div className="mx-auto max-w-6xl">
          <div className="grid grid-cols-2 gap-8 md:grid-cols-4">
            <div className="col-span-2 md:col-span-1">
              <div className="mb-3 flex items-center gap-2">
                <Image
                  src="/logos/primary-logo.png"
                  alt="Conflux"
                  width={12}
                  height={12}
                  className="object-contain"
                />
                <span className="font-heading text-sm font-bold text-white">
                  Conflux
                </span>
              </div>
              <p className="max-w-[200px] text-xs leading-relaxed text-neutral-500">
                Eventos conectados. Experiencias integradas.
              </p>
            </div>

            {[
              {
                title: "Producto",
                links: [
                  { label: "Soluciones", href: "#soluciones" },
                  { label: "Cómo Funciona", href: "#como-funciona" },
                  { label: "Espacios", href: "#espacios" },
                ],
              },
              {
                title: "Empresa",
                links: [
                  { label: "Sobre Nosotros", href: "#" },
                  { label: "Blog", href: "#" },
                  { label: "Contacto", href: "#" },
                ],
              },
              {
                title: "Legal",
                links: [
                  { label: "Privacidad", href: "#" },
                  { label: "Términos", href: "#" },
                  { label: "Cookies", href: "#" },
                ],
              },
            ].map((col) => (
              <div key={col.title}>
                <p className="mb-3 text-[11px] font-bold uppercase tracking-wider text-neutral-500">
                  {col.title}
                </p>
                <ul className="space-y-2">
                  {col.links.map((link) => (
                    <li key={link.label}>
                      <Link
                        href={link.href}
                        className="text-sm text-neutral-400 transition-colors hover:text-white"
                      >
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-neutral-800 pt-6 sm:flex-row">
            <p className="text-xs text-neutral-500">
              © 2026 Conflux. Todos los derechos reservados.
            </p>
            <p className="text-xs text-neutral-500">
              Hecho con cariño en Argentina
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
