import Link from "next/link";
import { CalendarDays, ChevronLeft } from "lucide-react";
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

// The heading and tabs of every screen inside an event.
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
        className="inline-flex min-h-12 items-center gap-1 text-sm font-medium text-neutral-600 hover:text-primary-600 md:min-h-8"
      >
        <ChevronLeft className="size-4" />
        Mis Eventos
      </Link>

      <header className="relative overflow-hidden rounded-2xl bg-brand-navy px-5 py-5 sm:px-6">
        <div className="brand-glow absolute -top-20 -right-16 size-72" />
        <div className="relative min-w-0">
          <span className={cn("rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1", STATUS_STYLES[event.status])}>
            {EVENT_STATUS_LABELS[event.status]}
          </span>
          <h1 className="mt-2 font-heading text-xl font-bold text-white sm:text-2xl">{event.name}</h1>
          <p className="mt-2 inline-flex items-center gap-1.5 text-sm text-neutral-300">
            <CalendarDays className="size-4 text-primary-300" />
            {formatDay(event.date)}, {formatTime(event.date)} h
          </p>
        </div>
      </header>

      <nav className="-mb-px flex gap-1 overflow-x-auto border-b border-neutral-200">
        {tabs.map((tab) => {
          const className = cn(
            "inline-flex min-h-12 items-center border-b-2 px-3 text-sm font-medium whitespace-nowrap md:min-h-10",
            tab.key === activeTab
              ? "border-primary-500 text-primary-700"
              : "border-transparent text-neutral-500",
            tab.href && tab.key !== activeTab && "hover:text-primary-600",
            !tab.href && "cursor-not-allowed opacity-50"
          );
          return tab.href ? (
            <Link key={tab.key} href={tab.href} className={className} aria-current={tab.key === activeTab ? "page" : undefined}>
              {tab.label}
            </Link>
          ) : (
            <span key={tab.key} className={className} aria-disabled="true">
              {tab.label}
            </span>
          );
        })}
      </nav>
    </div>
  );
}
