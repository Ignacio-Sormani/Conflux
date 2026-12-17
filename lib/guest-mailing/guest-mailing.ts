import { DAY_MS } from "@/lib/argentina-time";
import { formatDayMonth } from "@/lib/date-format";
import { sendEmail } from "@/lib/email";
import { CommunicationType, InvitationStatus } from "@/lib/enums";
import {
  emailText,
  eventPageLink,
  fillTemplate,
  guestMessage,
  type MessagePreview,
} from "@/lib/guest-mailing/guest-message";
import { Communication, Guest, type EventDocument, type GuestDocument } from "@/models";

export interface MailingTemplate {
  id: string;
  name: string;
}

export interface ExcludedGuest {
  guest: GuestDocument;
  reason: string;
}

// RevisionEnvio
export interface MailingReview {
  recipients: GuestDocument[];
  excluded: ExcludedGuest[];
  preview: MessagePreview;
}

// ResultadoEnvio
export interface MailingResult {
  sent: number;
}

// EnvioAInvitados: the two template methods fix the order of the steps, and
// each mailing type fills only the steps in which it differs.
export abstract class GuestMailing {
  abstract readonly type: CommunicationType;
  private excluded: ExcludedGuest[] = [];

  constructor(
    protected event: EventDocument,
    protected template: MailingTemplate
  ) {}

  // Preparing stores nothing, so the client can go back without leaving changes.
  async prepare(subject: string, message: string): Promise<MailingReview | null> {
    if (!(await this.checkAllowed())) return null;
    this.excluded = [];
    const candidates = await this.getRecipients();
    const recipients = this.excludeByFrequency(this.excludeWithoutEmail(candidates));
    const preview = this.completeMessage(this.buildMessage(subject, message));
    return { recipients, excluded: this.excluded, preview };
  }

  async confirm(review: MailingReview): Promise<MailingResult> {
    await this.beforeSending(review.recipients);
    await this.registerCommunication(review.recipients, review.preview);
    await this.sendEmails(review.recipients, review.preview);
    await this.afterSending(review.recipients);
    return { sent: review.recipients.length };
  }

  protected exclude(guest: GuestDocument, reason: string): void {
    this.excluded.push({ guest, reason });
  }

  protected excludeWithoutEmail(candidates: GuestDocument[]): GuestDocument[] {
    return candidates.filter((guest) => {
      if (guest.email) return true;
      this.exclude(guest, "Sin correo electrónico");
      return false;
    });
  }

  protected buildMessage(subject: string, message: string): MessagePreview {
    return {
      subject: fillTemplate(subject, this.event),
      message: fillTemplate(message, this.event),
      withCode: false,
      withCheckInNote: false,
    };
  }

  protected async registerCommunication(recipients: GuestDocument[], preview: MessagePreview): Promise<void> {
    await Communication.create({
      event: this.event._id,
      template: this.template.id,
      guests: recipients.map((guest) => guest._id),
      type: this.type,
      subject: preview.subject,
      message: preview.message,
      sentAt: new Date(),
    });
  }

  protected async sendEmails(recipients: GuestDocument[], preview: MessagePreview): Promise<void> {
    for (const guest of recipients) {
      if (!guest.email) continue;
      const link = eventPageLink(this.event._id.toString(), guest.code);
      await sendEmail({ to: guest.email, subject: preview.subject, text: emailText(guestMessage(preview, guest, link)) });
    }
  }

  protected abstract checkAllowed(): Promise<boolean>;
  protected abstract getRecipients(): Promise<GuestDocument[]>;

  protected excludeByFrequency(candidates: GuestDocument[]): GuestDocument[] {
    return candidates;
  }

  protected completeMessage(preview: MessagePreview): MessagePreview {
    return preview;
  }

  protected async beforeSending(recipients: GuestDocument[]): Promise<void> {
    void recipients;
  }

  protected async afterSending(recipients: GuestDocument[]): Promise<void> {
    void recipients;
  }
}

// buscarPorEventoYEstados
export function findGuestsByStatus(event: EventDocument, statuses: InvitationStatus[]): Promise<GuestDocument[]> {
  return Guest.find({ event: event._id, status: { $in: statuses } })
    .collation({ locale: "es" })
    .sort({ firstname: 1, lastname: 1 });
}

// An invitation or a reminder reaches each guest at most once every 7 days.
export function excludeSentThisWeek(
  candidates: GuestDocument[],
  exclude: (guest: GuestDocument, reason: string) => void
): GuestDocument[] {
  const weekAgo = Date.now() - 7 * DAY_MS;
  return candidates.filter((guest) => {
    if (!guest.lastSentAt || guest.lastSentAt.getTime() <= weekAgo) return true;
    exclude(guest, `Último envío el ${formatDayMonth(guest.lastSentAt.toISOString())} (uno cada 7 días)`);
    return false;
  });
}
