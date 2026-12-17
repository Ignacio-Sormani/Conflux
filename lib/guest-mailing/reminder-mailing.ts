import { CommunicationType, InvitationStatus } from "@/lib/enums";
import { excludeSentThisWeek, findGuestsByStatus, GuestMailing } from "@/lib/guest-mailing/guest-mailing";
import { Guest, type GuestDocument } from "@/models";

// EnvioRecordatorio: to the guests who have not answered yet.
export class ReminderMailing extends GuestMailing {
  readonly type = CommunicationType.REMINDER;

  // The guest list closes when check-in opens.
  protected async checkAllowed() {
    return this.event.acceptsMailings() && !this.event.acceptsCheckIn(new Date());
  }

  protected getRecipients() {
    return findGuestsByStatus(this.event, [InvitationStatus.PENDING]);
  }

  protected excludeByFrequency(candidates: GuestDocument[]) {
    return excludeSentThisWeek(candidates, (guest, reason) => this.exclude(guest, reason));
  }

  // registrarEnvio
  protected async afterSending(recipients: GuestDocument[]) {
    await Guest.updateMany({ _id: { $in: recipients.map((guest) => guest._id) } }, { lastSentAt: new Date() });
  }
}
