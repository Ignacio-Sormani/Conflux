import type { GuestMailing, MailingTemplate } from "@/lib/guest-mailing/guest-mailing";
import { InvitationMailing } from "@/lib/guest-mailing/invitation-mailing";
import { ReminderMailing } from "@/lib/guest-mailing/reminder-mailing";
import { UpdateMailing } from "@/lib/guest-mailing/update-mailing";
import type { MailingKind } from "@/lib/validations";
import type { EventDocument } from "@/models";

const MAILINGS: Record<
  MailingKind,
  (event: EventDocument, template: MailingTemplate, withCheckInNote: boolean) => GuestMailing
> = {
  INVITATION: (event, template, withCheckInNote) => new InvitationMailing(event, template, false, withCheckInNote),
  RESEND: (event, template, withCheckInNote) => new InvitationMailing(event, template, true, withCheckInNote),
  REMINDER: (event, template) => new ReminderMailing(event, template),
  UPDATE: (event, template) => new UpdateMailing(event, template),
};

export function createMailing(
  kind: MailingKind,
  event: EventDocument,
  template: MailingTemplate,
  withCheckInNote: boolean
): GuestMailing {
  return MAILINGS[kind](event, template, withCheckInNote);
}
