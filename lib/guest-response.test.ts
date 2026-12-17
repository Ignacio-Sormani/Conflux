import { Types } from "mongoose";
import { describe, expect, it } from "vitest";
import { DAY_MS } from "@/lib/argentina-time";
import { EventStatus, GuestResponse, InvitationStatus } from "@/lib/enums";
import { checkResponse } from "@/lib/guest-response";
import { Event } from "@/models/event";
import { Guest } from "@/models/guest";

const now = new Date();

// Unless a case says otherwise, the event is confirmed, starts in 10 days and
// has a maximum capacity of 2 guests.
function buildEvent({ status = EventStatus.CONFIRMED, startsIn = 10 * DAY_MS } = {}) {
  return new Event({
    client: new Types.ObjectId(),
    name: "Casamiento de Lucía y Martín",
    date: new Date(now.getTime() + startsIn),
    maxCapacity: 2,
    place: "Salón Imperial, Av. Pellegrini 1234, Rosario",
    status,
  });
}

function buildGuest(event: ReturnType<typeof buildEvent>, status: InvitationStatus, responseByClient = false) {
  return new Guest({ event: event._id, firstname: "Rosa", lastname: "Díaz", status, responseByClient });
}

describe("registro de la respuesta de un invitado", () => {
  it("C1: rechaza la respuesta con el evento no confirmado", () => {
    const event = buildEvent({ status: EventStatus.CREATED });
    const guest = buildGuest(event, InvitationStatus.PENDING);
    const result = checkResponse({ event, guest, response: GuestResponse.CONFIRM, byClient: true, confirmed: 0, now });
    expect(result).toEqual({ ok: false, reason: "Las respuestas se registran con el evento confirmado." });
    expect(guest.status).toBe(InvitationStatus.PENDING);
  });

  it("C2: rechaza la respuesta con la acreditación habilitada", () => {
    const event = buildEvent({ startsIn: DAY_MS / 2 });
    const guest = buildGuest(event, InvitationStatus.PENDING);
    const result = checkResponse({ event, guest, response: GuestResponse.CONFIRM, byClient: true, confirmed: 0, now });
    expect(result).toEqual({ ok: false, reason: "Con la acreditación habilitada ya no se registran respuestas." });
  });

  it("C3: rechaza la respuesta de una invitación anulada", () => {
    const event = buildEvent();
    const guest = buildGuest(event, InvitationStatus.VOIDED);
    const result = checkResponse({ event, guest, response: GuestResponse.CONFIRM, byClient: true, confirmed: 0, now });
    expect(result).toEqual({ ok: false, reason: "La invitación no admite cambios de respuesta." });
  });

  it("C4: rechaza que el cliente modifique una respuesta que dio el invitado", () => {
    const event = buildEvent();
    const guest = buildGuest(event, InvitationStatus.CONFIRMED, false);
    const result = checkResponse({ event, guest, response: GuestResponse.DECLINE, byClient: true, confirmed: 1, now });
    expect(result).toEqual({ ok: false, reason: "El cliente no modifica una respuesta que dio el invitado." });
  });

  it("C5: rechaza la confirmación con la capacidad alcanzada", () => {
    const event = buildEvent();
    const guest = buildGuest(event, InvitationStatus.PENDING);
    const result = checkResponse({ event, guest, response: GuestResponse.CONFIRM, byClient: true, confirmed: 2, now });
    expect(result).toEqual({
      ok: false,
      reason: "El evento alcanzó su capacidad máxima: 2 confirmados de 2.",
      confirmed: 2,
    });
  });

  it("C6: admite la confirmación con lugar disponible", () => {
    const event = buildEvent();
    const guest = buildGuest(event, InvitationStatus.PENDING);
    const result = checkResponse({ event, guest, response: GuestResponse.CONFIRM, byClient: true, confirmed: 1, now });
    expect(result).toEqual({ ok: true });
    guest.registerResponse(GuestResponse.CONFIRM, true);
    expect(guest.status).toBe(InvitationStatus.CONFIRMED);
    expect(guest.responseByClient).toBe(true);
    expect(guest.respondedAt).toBeInstanceOf(Date);
  });

  it("C7: admite la declinación que carga el cliente", () => {
    const event = buildEvent();
    const guest = buildGuest(event, InvitationStatus.PENDING);
    const result = checkResponse({ event, guest, response: GuestResponse.DECLINE, byClient: true, confirmed: 0, now });
    expect(result).toEqual({ ok: true });
    guest.registerResponse(GuestResponse.DECLINE, true);
    expect(guest.status).toBe(InvitationStatus.DECLINED);
    expect(guest.responseByClient).toBe(true);
  });

  it("C7 (nodo 4): admite la respuesta que da el invitado desde la página del evento", () => {
    const event = buildEvent();
    const guest = buildGuest(event, InvitationStatus.PENDING);
    const result = checkResponse({ event, guest, response: GuestResponse.DECLINE, byClient: false, confirmed: 0, now });
    expect(result).toEqual({ ok: true });
    guest.registerResponse(GuestResponse.DECLINE, false);
    expect(guest.status).toBe(InvitationStatus.DECLINED);
    expect(guest.responseByClient).toBe(false);
  });

  it("C7 (nodo 5): admite una confirmación repetida sin ocupar un lugar nuevo", () => {
    const event = buildEvent();
    const guest = buildGuest(event, InvitationStatus.CONFIRMED, true);
    const result = checkResponse({ event, guest, response: GuestResponse.CONFIRM, byClient: true, confirmed: 2, now });
    expect(result).toEqual({ ok: true });
    guest.registerResponse(GuestResponse.CONFIRM, true);
    expect(guest.status).toBe(InvitationStatus.CONFIRMED);
  });
});
