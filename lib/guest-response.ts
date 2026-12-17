import { GuestResponse, InvitationStatus } from "@/lib/enums";
import type { EventDocument } from "@/models/event";
import type { GuestDocument } from "@/models/guest";

export type ResponseCheck =
  | { readonly ok: true }
  | { readonly ok: false; readonly reason: string; readonly confirmed?: number };

interface ResponseInput {
  event: EventDocument;
  guest: GuestDocument;
  response: GuestResponse;
  byClient: boolean;
  // Confirmed and checked-in guests of the event, counted by the control.
  confirmed: number;
  now: Date;
}

// Whether a response can be registered, without touching the database, so its
// decisions can be tested one by one. Each decision keeps the order of the
// white-box test of the guest response.
export function checkResponse({ event, guest, response, byClient, confirmed, now }: ResponseInput): ResponseCheck {
  if (!event.acceptsMailings()) {
    return { ok: false, reason: "Las respuestas se registran con el evento confirmado." };
  }
  if (event.acceptsCheckIn(now)) {
    return { ok: false, reason: "Con la acreditación habilitada ya no se registran respuestas." };
  }
  if (guest.status === InvitationStatus.CHECKED_IN || guest.status === InvitationStatus.VOIDED) {
    return { ok: false, reason: "La invitación no admite cambios de respuesta." };
  }
  if (byClient && !guest.acceptsClientResponse()) {
    return { ok: false, reason: "El cliente no modifica una respuesta que dio el invitado." };
  }
  // A repeated confirmation does not take a new place.
  if (response === GuestResponse.CONFIRM && guest.status !== InvitationStatus.CONFIRMED) {
    if (!event.acceptsConfirmation(confirmed)) {
      return {
        ok: false,
        reason: `El evento alcanzó su capacidad máxima: ${confirmed} confirmados de ${event.maxCapacity}.`,
        confirmed,
      };
    }
  }
  return { ok: true };
}
