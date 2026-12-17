"use server";

import { revalidatePath } from "next/cache";
import { requireRole } from "@/lib/auth-guard";
import { findCheckInEvent } from "@/lib/data/check-in";
import { connectToDB } from "@/lib/database";
import { InvitationStatus, UserRole } from "@/lib/enums";
import { accentInsensitive } from "@/lib/text-search";
import { invitationCodeSchema, objectIdSchema } from "@/lib/validations";
import { Guest, type GuestDocument } from "@/models";

export type CheckInBlockReason = "NOT_FOUND" | "VOIDED" | "USED" | "NOT_CONFIRMED";

export interface CheckInBlock {
  reason: CheckInBlockReason;
  code?: string;
  firstname?: string;
  lastname?: string;
  checkedInAt?: string;
}

export type CheckInResult =
  | { success: true }
  | { success: false; message: string }
  | { success: false; blocked: CheckInBlock };

const NOT_ALLOWED = { success: false, message: "La acreditación no está habilitada para este evento" } as const;

function blocked(reason: CheckInBlockReason, guest?: GuestDocument, code?: string): CheckInResult {
  return {
    success: false,
    blocked: {
      reason,
      code,
      firstname: guest?.firstname,
      lastname: guest?.lastname,
      checkedInAt: guest?.checkedInAt?.toISOString(),
    },
  };
}

// The event of the signed-in client, only while check-in is open.
async function openCheckInEvent(eventId: string) {
  const client = await requireRole(UserRole.CLIENT);
  if (!client || !objectIdSchema.safeParse(eventId).success) return null;
  await connectToDB();
  const event = await findCheckInEvent(eventId, client.id);
  return event?.acceptsCheckIn(new Date()) ? event : null;
}

// acreditar(horaIngreso), once the guest is identified.
async function checkIn(guest: GuestDocument, code?: string): Promise<CheckInResult> {
  if (!guest.isConfirmed()) return blocked("NOT_CONFIRMED", guest, code);
  guest.checkIn(new Date());
  await guest.save();
  revalidatePath(`/client/events/${guest.event.toString()}`, "layout");
  return { success: true };
}

// identificarPorCodigo(idEvento, codigo)
async function identifyByCode(eventId: string, code: string) {
  const parsedCode = invitationCodeSchema.safeParse(code);
  if (!parsedCode.success) return { reason: "NOT_FOUND" as const };
  const guest = await Guest.findOne({ event: eventId, code: parsedCode.data }); // buscarPorCodigo
  if (!guest) return { reason: "NOT_FOUND" as const };
  if (!guest.canBeCheckedIn()) {
    return { reason: guest.status === InvitationStatus.VOIDED ? ("VOIDED" as const) : ("USED" as const), guest };
  }
  return { guest };
}

// acreditarPorCodigo(idEvento, codigo)
export async function checkInByCode(eventId: string, code: string): Promise<CheckInResult> {
  try {
    const event = await openCheckInEvent(eventId);
    if (!event) return NOT_ALLOWED;
    const typedCode = code.trim().toUpperCase();
    const identified = await identifyByCode(eventId, typedCode);
    if (identified.reason) return blocked(identified.reason, identified.guest, typedCode);
    return await checkIn(identified.guest, typedCode);
  } catch {
    return { success: false, message: "No se pudo registrar el ingreso" };
  }
}

export interface CheckInMatch {
  id: string;
  firstname: string;
  lastname: string;
  description?: string;
  status: InvitationStatus;
  checkedInAt?: string;
}

// buscarInvitadosPorNombre(idEvento, texto): removed guests are not listed.
export async function searchGuestsByName(eventId: string, text: string): Promise<CheckInMatch[]> {
  const event = await openCheckInEvent(eventId);
  const name = text.trim();
  if (!event || !name) return [];

  // Each word has to be in the first name or the last name, so "Rosa Diaz" finds Rosa Diaz.
  const words = name.split(/\s+/).map((word) => ({ $regex: accentInsensitive(word), $options: "i" }));
  const guests = await Guest.find({
    event: event._id,
    status: { $ne: InvitationStatus.VOIDED },
    $and: words.map((pattern) => ({ $or: [{ firstname: pattern }, { lastname: pattern }] })),
  }) // buscarPorNombre
    .collation({ locale: "es" })
    .sort({ firstname: 1, lastname: 1 });

  return guests.map((guest) => ({
    id: guest._id.toString(),
    firstname: guest.firstname,
    lastname: guest.lastname,
    description: guest.description,
    status: guest.status,
    checkedInAt: guest.checkedInAt?.toISOString(),
  }));
}

// acreditarInvitado(idInvitado)
export async function checkInGuest(guestId: string): Promise<CheckInResult> {
  if (!objectIdSchema.safeParse(guestId).success) return NOT_ALLOWED;
  try {
    await connectToDB();
    const guest = await Guest.findById(guestId); // buscarPorId
    if (!guest || !(await openCheckInEvent(guest.event.toString()))) return NOT_ALLOWED;
    if (!guest.canBeCheckedIn()) {
      return blocked(guest.status === InvitationStatus.VOIDED ? "VOIDED" : "USED", guest);
    }
    return await checkIn(guest);
  } catch {
    return { success: false, message: "No se pudo registrar el ingreso" };
  }
}
