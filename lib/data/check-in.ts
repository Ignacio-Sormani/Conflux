import type { Types } from "mongoose";
import { DAY_MS } from "@/lib/argentina-time";
import { requireRole } from "@/lib/auth-guard";
import { connectToDB } from "@/lib/database";
import { countConfirmed } from "@/lib/data/guests";
import { EventStatus, InvitationStatus, UserRole } from "@/lib/enums";
import { findCurrentSubscription, planIncludes } from "@/lib/plan-access";
import { Event, Guest, type IGuestSchema } from "@/models";

export interface CheckedInGuest {
  firstname: string;
  lastname: string;
  description?: string;
  checkedInAt: string;
}

export interface CheckInPanel {
  eventId: string;
  checkedIn: number;
  confirmed: number;
  lastEntry?: CheckedInGuest;
  // Null from 24 hours before the start, when check-in opens.
  opensAt: string | null;
}

type LeanGuest = IGuestSchema & { _id: Types.ObjectId };

export function toCheckedInGuest(guest: Pick<IGuestSchema, "firstname" | "lastname" | "description" | "checkedInAt">) {
  return {
    firstname: guest.firstname,
    lastname: guest.lastname,
    description: guest.description,
    checkedInAt: (guest.checkedInAt ?? new Date()).toISOString(),
  };
}

// A confirmed event of the signed-in client, whose plan includes check-in.
export async function findCheckInEvent(eventId: string, clientId: string) {
  const event = await Event.findOne({ _id: eventId, client: clientId, status: EventStatus.CONFIRMED });
  if (!event || !planIncludes(await findCurrentSubscription(clientId), "checkIn")) return null;
  return event;
}

// obtenerPanelAcreditacion(idEvento)
export async function getCheckInPanel(eventId: string): Promise<CheckInPanel | null> {
  const client = await requireRole(UserRole.CLIENT);
  if (!client) return null;
  await connectToDB();

  const event = await findCheckInEvent(eventId, client.id); // buscarPorId
  if (!event) return null;
  const opened = event.acceptsCheckIn(new Date()); // admiteAcreditacion
  const [checkedIn, confirmed, last] = await Promise.all([
    Guest.countDocuments({ event: event._id, status: InvitationStatus.CHECKED_IN }), // contarPorEstado
    countConfirmed(event._id), // contarConfirmadosPorEvento
    Guest.findOne({ event: event._id, status: InvitationStatus.CHECKED_IN }) // buscarUltimoAcreditado
      .sort({ checkedInAt: -1 })
      .lean<LeanGuest>(),
  ]);

  return {
    eventId: event._id.toString(),
    checkedIn,
    confirmed,
    lastEntry: last ? toCheckedInGuest(last) : undefined,
    opensAt: opened ? null : new Date(event.date.getTime() - DAY_MS).toISOString(),
  };
}
