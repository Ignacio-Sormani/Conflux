import { formatEventDate } from "@/lib/date-format";
import type { EventDocument } from "@/models";

// The message of a mailing, before it is addressed to each guest.
export interface MessagePreview {
  subject: string;
  message: string;
  // Invitations only: each guest gets their own code and, with check-in, the note to show it.
  withCode: boolean;
  withCheckInNote: boolean;
}

// The message as one guest receives it.
export interface GuestMessage {
  subject: string;
  greeting: string;
  message: string;
  link?: string;
  code?: string;
  checkInNote?: string;
  signature: string;
}

export const EVENT_PAGE_LABEL = "Ver página del evento";
const CHECK_IN_NOTE = "Si confirmás tu asistencia, presentá este código al ingresar al evento.";
const SIGNATURE = "Enviado con Conflux";

// The templates name the event data with {evento}, {fecha} and {lugar}.
export function fillTemplate(text: string, event: EventDocument): string {
  return text
    .replaceAll("{evento}", event.name)
    .replaceAll("{fecha}", formatEventDate(event.date.toISOString()))
    .replaceAll("{lugar}", event.place ?? "");
}

//! Use the public address of the platform when the real email provider is integrated
export function eventPageLink(eventId: string, code?: string): string {
  // AUTH_URL points to the Auth.js routes (/api/auth): only its origin is the platform.
  const origin = process.env.AUTH_URL ? new URL(process.env.AUTH_URL).origin : "";
  return `${origin}/events/${eventId}${code ? `?code=${code}` : ""}`;
}

export function guestMessage(
  preview: Pick<MessagePreview, "subject" | "message"> & Partial<MessagePreview>,
  guest: { firstname: string; code?: string },
  link?: string
): GuestMessage {
  return {
    subject: preview.subject,
    greeting: `Hola ${guest.firstname}:`,
    message: preview.message,
    link,
    code: preview.withCode ? guest.code : undefined,
    checkInNote: preview.withCode && preview.withCheckInNote ? CHECK_IN_NOTE : undefined,
    signature: SIGNATURE,
  };
}

export function emailText(message: GuestMessage): string {
  return [
    message.greeting,
    message.message,
    message.link && `${EVENT_PAGE_LABEL}: ${message.link}`,
    message.code && `Tu código: ${message.code}`,
    message.checkInNote,
    `--\n${message.signature}`,
  ]
    .filter(Boolean)
    .join("\n\n");
}
