import { sendEmail } from "@/lib/email";
import { CommunicationType, InvitationStatus } from "@/lib/enums";
import { emailText, fillTemplate, guestMessage } from "@/lib/guest-mailing/guest-message";
import { Communication, Guest, MessageTemplate, type EventDocument } from "@/models";

// Cancels a confirmed event and emails the platform's cancellation notice to its
// confirmed guests with an email. Used when the client cancels the event and
// when its linked booking is cancelled.
export async function cancelConfirmedEvent(event: EventDocument): Promise<void> {
  event.cancel();
  await event.save();

  const recipients = await Guest.find({
    event: event._id,
    status: { $in: [InvitationStatus.CONFIRMED, InvitationStatus.CHECKED_IN] },
    email: { $exists: true, $ne: "" },
  });
  const template = await MessageTemplate.findOne({ type: CommunicationType.CANCELLATION }).lean();
  if (!template || recipients.length === 0) return;

  const subject = fillTemplate(template.subject, event);
  const message = fillTemplate(template.body, event);
  await Communication.create({
    event: event._id,
    template: template._id,
    guests: recipients.map((guest) => guest._id),
    type: CommunicationType.CANCELLATION,
    subject,
    message,
    sentAt: new Date(),
  });
  for (const guest of recipients) {
    if (guest.email) {
      await sendEmail({ to: guest.email, subject, text: emailText(guestMessage({ subject, message }, guest)) });
    }
  }
}
