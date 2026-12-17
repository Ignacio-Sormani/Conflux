import { z as zod } from "zod";
import { DESCRIPTION_MAX_LENGTH, requiredTextSchema } from "./fields";

export const MAILING_KINDS = ["INVITATION", "RESEND", "REMINDER", "UPDATE"] as const;

// The group the client picks: the first invitation, a resend to the pending
// guests, a reminder or an update.
export const mailingKindSchema = zod.enum(MAILING_KINDS);

export type MailingKind = zod.infer<typeof mailingKindSchema>;

export const mailingMessageSchema = zod.object({
  subject: requiredTextSchema("El asunto"),
  message: requiredTextSchema("El mensaje", DESCRIPTION_MAX_LENGTH),
});
