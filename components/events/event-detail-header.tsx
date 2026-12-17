import Link from "next/link";
import { CalendarDays, ChevronLeft, Crown, MapPin } from "lucide-react";
import { EVENT_STATUS_LABELS } from "@/components/events/event-status-badge";
import type { EventHeader } from "@/lib/data/events";
import { formatDay, formatTime } from "@/lib/date-format";
import { EventStatus } from "@/lib/enums";
import { cn } from "@/lib/utils";

type EventTab = "summary" | "guests" | "outreach" | "check-in";

const STATUS_STYLES: Record<EventStatus, string> = {
  [EventStatus.CREATED]: "bg-white/10 text-neutral-200 ring-white/20",
  [EventStatus.CONFIRMED]: "bg-primary-500/20 text-primary-200 ring-primary-400/40",
  [EventStatus.FINALIZED]: "bg-success-500/20 text-success-200 ring-success-400/40",
  [EventStatus.CANCELLED]: "bg-error-500/20 text-error-200 ring-error-400/40",
};

// The heading and tabs of every screen inside an event, as in its mockup.
export function EventDetailHeader({ event, activeTab }: { event: EventHeader; activeTab: EventTab }) {
  const tabs: { key: EventTab; label: string; href?: string }[] = [
    { key: "summary", label: "Resumen", href: `/client/events/${event.id}` },
    { key: "guests", label: "Invitados", href: `/client/events/${event.id}/guests` },
    { key: "outreach", label: "Convocatoria", href: `/client/events/${event.id}/outreach` },
    ...(event.showCheckIn
      ? [
          {
            key: "check-in" as const,
            label: "Acreditación",
            // Only a confirmed event is checked in.
            href: event.status === EventStatus.CONFIRMED ? `/client/events/${event.id}/check-in` : undefined,
          },
        ]
      : []),
  ];

  return (
    <div className="space-y-4">
      <Link
        href="/client/events"
        className="inline-flex min-h-10 items-center gap-1 text-sm font-medium text-neutral-500 hover:text-primary-700"
      >
        <ChevronLeft className="size-4" />
        Mis Eventos
      </Link>

      <header className="relative overflow-hidden rounded-2xl bg-brand-navy px-5 py-5 sm:px-6">
        <div className="brand-glow absolute -top-20 -right-16 size-72" />
        <div className="relative min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className={cn("rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1", STATUS_STYLES[event.status])}>
              {EVENT_STATUS_LABELS[event.status]}
            </span>
            {event.planName && (
              <span className="inline-flex items-center gap-1 rounded-full bg-secondary-500/20 px-2.5 py-0.5 text-xs font-semibold text-secondary-200 ring-1 ring-secondary-400/40">
                <Crown className="size-3" />
                Plan {event.planName}
              </span>
            )}
          </div>
          <h1 className="mt-2 font-heading text-xl font-bold text-white sm:text-2xl">{event.name}</h1>
          <div className="mt-2 flex flex-wrap gap-x-5 gap-y-1 text-sm text-neutral-300">
            <span className="inline-flex items-center gap-1.5">
              <CalendarDays className="size-4 text-primary-400" />
              {formatDay(event.date)}, {formatTime(event.date)} h
            </span>
            {event.place && (
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="size-4 text-primary-400" />
                {event.place}
              </span>
            )}
          </div>
        </div>
      </header>

      <nav aria-label="Secciones del evento" className="-mx-4 overflow-x-auto px-4 sm:mx-0 sm:px-0">
        <ul className="flex min-w-max gap-1 border-b border-neutral-200">
          {tabs.map((tab) => {
            const isActive = tab.key === activeTab;
            const className = cn(
              "-mb-px flex min-h-12 items-center border-b-2 px-3 text-sm font-medium transition-colors md:min-h-10",
              isActive ? "border-primary-500 text-primary-700" : "border-transparent text-neutral-500",
              tab.href && !isActive && "hover:text-neutral-800",
              !tab.href && "cursor-not-allowed opacity-50"
            );
            return (
              <li key={tab.key}>
                {tab.href ? (
                  <Link href={tab.href} aria-current={isActive ? "page" : undefined} className={className}>
                    {tab.label}
                  </Link>
                ) : (
                  <span className={className} aria-disabled="true">
                    {tab.label}
                  </span>
                )}
              </li>
            );
          })}
        </ul>
      </nav>
    </div>
  );
}
