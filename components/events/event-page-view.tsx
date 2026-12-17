"use client";

import { useTransition } from "react";
import { CalendarDays, MapPin } from "lucide-react";
import { toast } from "sonner";
import { Logo } from "@/components/logo";
import { Button } from "@/components/ui/button";
import { respondInvitation } from "@/lib/actions/event-page";
import type { EventPage } from "@/lib/data/event-page";
import { COMPANY_NAME } from "@/lib/constants";
import { formatEventDate } from "@/lib/date-format";
import { EventStatus, GuestResponse, InvitationStatus } from "@/lib/enums";

const RESPONSE_TEXT: Partial<Record<InvitationStatus, string>> = {
  [InvitationStatus.CONFIRMED]: "Confirmaste tu asistencia.",
  [InvitationStatus.DECLINED]: "Avisaste que no vas a asistir.",
  [InvitationStatus.CHECKED_IN]: "Tu ingreso ya está registrado.",
};

function Responses({ eventId, code, status }: { eventId: string; code: string; status: InvitationStatus }) {
  const [isPending, startTransition] = useTransition();

  function respond(response: GuestResponse) {
    startTransition(async () => {
      const result = await respondInvitation(eventId, code, response);
      if (!result.success && result.message) toast.error(result.message);
    });
  }

  return (
    <div className="space-y-3">
      <p className="font-semibold text-neutral-900">{RESPONSE_TEXT[status] ?? "¿Vas a asistir?"}</p>
      <div className="flex flex-col gap-2 sm:flex-row">
        {status !== InvitationStatus.CONFIRMED && (
          <Button
            type="button"
            variant="gradient"
            size="lg"
            disabled={isPending}
            onClick={() => respond(GuestResponse.CONFIRM)}
          >
            Confirmar asistencia
          </Button>
        )}
        {status !== InvitationStatus.DECLINED && (
          <Button
            type="button"
            variant="outline"
            size="lg"
            disabled={isPending}
            onClick={() => respond(GuestResponse.DECLINE)}
          >
            No voy a asistir
          </Button>
        )}
      </div>
    </div>
  );
}

function PageContent({ eventId, code, page }: { eventId: string; code: string; page: EventPage }) {
  if (page.kind === "invalid") {
    return <p className="text-neutral-700">Este enlace no es válido. Ingresá con el enlace de tu invitación.</p>;
  }

  if (page.kind === "closed") {
    return (
      <div className="space-y-2">
        <h1 className="font-heading text-2xl font-bold text-neutral-900">{page.eventName}</h1>
        <p className="text-neutral-700">
          {page.status === EventStatus.CANCELLED ? "El evento fue cancelado." : "El evento ya finalizó."}
        </p>
      </div>
    );
  }

  if (page.kind === "preview") {
    return (
      <div className="space-y-5">
        <p className="rounded-lg bg-primary-50 p-3 text-xs font-medium text-primary-900 ring-1 ring-primary-200">
          Vista previa: así ven la página tus invitados. Cada uno responde desde el enlace de su invitación.
        </p>
        <EventData eventName={page.eventName} date={page.date} place={page.place} pageText={page.pageText} />
        <div className="space-y-3 border-t border-neutral-200 pt-5">
          <p className="font-semibold text-neutral-900">¿Vas a asistir?</p>
          <div className="flex flex-col gap-2 sm:flex-row">
            <Button type="button" variant="gradient" size="lg" disabled>
              Confirmar asistencia
            </Button>
            <Button type="button" variant="outline" size="lg" disabled>
              No voy a asistir
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <p className="text-sm text-neutral-600">Hola {page.firstname}:</p>
      <EventData eventName={page.eventName} date={page.date} place={page.place} pageText={page.pageText} />

      <div className="border-t border-neutral-200 pt-5">
        {page.acceptsResponses ? (
          <Responses eventId={eventId} code={code} status={page.status} />
        ) : (
          <div className="space-y-1">
            {RESPONSE_TEXT[page.status] && <p className="font-semibold text-neutral-900">{RESPONSE_TEXT[page.status]}</p>}
            {page.status !== InvitationStatus.CHECKED_IN && <p className="text-neutral-700">Ya no se registran respuestas.</p>}
          </div>
        )}
      </div>
    </div>
  );
}

function EventData({
  eventName,
  date,
  place,
  pageText,
}: {
  eventName: string;
  date: string;
  place: string;
  pageText?: string;
}) {
  return (
    <>
      <div className="space-y-2">
        <h1 className="font-heading text-2xl font-bold text-neutral-900 sm:text-3xl">{eventName}</h1>
        <p className="flex items-center gap-2 text-sm text-neutral-700">
          <CalendarDays className="size-4 shrink-0 text-primary-600" />
          {formatEventDate(date)}
        </p>
        <p className="flex items-center gap-2 text-sm text-neutral-700">
          <MapPin className="size-4 shrink-0 text-primary-600" />
          {place}
        </p>
      </div>
      {pageText && <p className="border-t border-neutral-200 pt-5 whitespace-pre-line text-neutral-700">{pageText}</p>}
    </>
  );
}

// The public page of the event, with the platform's brand.
export function EventPageView({ eventId, code, page }: { eventId: string; code: string; page: EventPage }) {
  return (
    <div className="relative min-h-screen overflow-hidden bg-brand">
      <div className="brand-glow absolute -top-32 left-1/2 size-[36rem] -translate-x-1/2" />

      <div className="relative flex min-h-screen flex-col items-center px-4 py-8 sm:py-12">
        <div className="flex items-center gap-2.5">
          <Logo variant="primary" size={40} priority />
          <span className="font-heading text-lg font-bold tracking-[0.12em] text-white">
            {COMPANY_NAME.toUpperCase()}
          </span>
        </div>

        <div className="my-auto w-full max-w-lg pt-8">
          <div className="rounded-2xl bg-white p-6 shadow-2xl shadow-black/30 sm:p-8">
            <PageContent eventId={eventId} code={code} page={page} />
          </div>
        </div>
      </div>
    </div>
  );
}
