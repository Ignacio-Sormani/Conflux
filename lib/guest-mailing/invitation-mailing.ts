import { CommunicationType, InvitationStatus } from "@/lib/enums";
import {
  excludeSentThisWeek,
  findGuestsByStatus,
  GuestMailing,
  type MailingTemplate,
} from "@/lib/guest-mailing/guest-mailing";
import type { MessagePreview } from "@/lib/guest-mailing/guest-message";
import { Guest, type EventDocument, type GuestDocument } from "@/models";

// EnvioInvitacion: the first invitation to the guests not sent yet, or a resend
// to the pending ones.
export class InvitationMailing extends GuestMailing {
  readonly type = CommunicationType.INVITATION;

  constructor(
    event: EventDocument,
    template: MailingTemplate,
    private resend: boolean,
    private withCheckInNote: boolean
  ) {
    super(event, template);
  }

  // The guest list closes when check-in opens.
  protected async checkAllowed() {
    return this.event.acceptsMailings() && !this.event.acceptsCheckIn(new Date());
  }

  protected getRecipients() {
    return findGuestsByStatus(this.event, [this.resend ? InvitationStatus.PENDING : InvitationStatus.NOT_SENT]);
  }

  protected excludeByFrequency(candidates: GuestDocument[]) {
    return excludeSentThisWeek(candidates, (guest, reason) => this.exclude(guest, reason));
  }

  protected completeMessage(preview: MessagePreview) {
    return { ...preview, withCode: true, withCheckInNote: this.withCheckInNote };
  }

  // The codes are generated only now, so preparing leaves no changes. The used
  // ones include those of the removed guests.
  protected async beforeSending(recipients: GuestDocument[]) {
    const used = await Guest.distinct("code", { event: this.event._id, code: { $exists: true } }); // buscarCodigosPorEvento
    await Guest.generateMissingCodes(recipients, used);
  }

  protected async afterSending(recipients: GuestDocument[]) {
    await Guest.markInvitationSent(recipients.map((guest) => guest._id));
  }
}
