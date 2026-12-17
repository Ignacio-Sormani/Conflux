import { startOfArgentinaDay } from "@/lib/argentina-time";
import { CommunicationType, InvitationStatus } from "@/lib/enums";
import { findGuestsByStatus, GuestMailing } from "@/lib/guest-mailing/guest-mailing";
import { Communication } from "@/models";

// EnvioNovedad: to the confirmed guests, checked-in ones included.
export class UpdateMailing extends GuestMailing {
  readonly type = CommunicationType.UPDATE;

  // existeNovedadEnFecha: one update a day per event.
  protected async checkAllowed() {
    if (!this.event.acceptsMailings()) return false;
    const sentToday = await Communication.exists({
      event: this.event._id,
      type: CommunicationType.UPDATE,
      sentAt: { $gte: startOfArgentinaDay(new Date()) },
    });
    return !sentToday;
  }

  protected getRecipients() {
    return findGuestsByStatus(this.event, [InvitationStatus.CONFIRMED, InvitationStatus.CHECKED_IN]);
  }
}
