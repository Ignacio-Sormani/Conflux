import { z as zod } from "zod";
import { CommunicationType } from "@/lib/enums";
import { DESCRIPTION_MAX_LENGTH, requiredTextSchema } from "./fields";

// The group the client picks: the first invitation, a resend to the pending
// guests, a reminder or an update.
export type MailingKind = "INVITATION" | "RESEND" | "REMINDER" | "UPDATE";

export const MAILING_TEMPLATE_TYPE: Record<MailingKind, CommunicationType> = {
  INVITATION: CommunicationType.INVITATION,
  RESEND: CommunicationType.INVITATION,
  REMINDER: CommunicationType.REMINDER,
  UPDATE: CommunicationType.UPDATE,
};

export const guestMailingTypeSchema = zod.enum([
  CommunicationType.INVITATION,
  CommunicationType.REMINDER,
  CommunicationType.UPDATE,
]);

export const guestCommunicationTypeSchema = zod.enum([CommunicationType.REMINDER, CommunicationType.UPDATE]);

export const mailingMessageSchema = zod.object({
  subject: requiredTextSchema("El asunto"),
  message: requiredTextSchema("El mensaje", DESCRIPTION_MAX_LENGTH),
});
