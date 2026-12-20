import type { Document, Types } from "mongoose";
import { sendEmail } from "@/lib/email";
import { NotificationType, UserRole } from "@/lib/enums";
import {
  CHANGE_RECIPIENTS,
  CHANGE_TYPE,
  type Change,
  type RecipientScope,
} from "@/lib/notifications/changes";
import { describeChange } from "@/lib/notifications/messages";
import type { IPublisherMethods } from "@/lib/notifications/publisher";
import { AvailabilitySlot } from "@/models/availability-slot";
import { Event } from "@/models/event";
import { Notification } from "@/models/notification";
import { Space } from "@/models/space";
import { User } from "@/models/user";

export interface Subscriber {
  update(publisher: Document<Types.ObjectId>, change: Change): Promise<void>;
}

interface Recipient {
  _id: Types.ObjectId;
  email: string;
  role: UserRole;
  emailNotifications: boolean;
}

const RECIPIENT_FIELDS = "email role emailNotifications";

async function clientOf(publisher: Document, change: Change) {
  if (CHANGE_TYPE[change] === NotificationType.GUEST) {
    const event = await Event.findById(publisher.get("event")).select("client").lean();
    return event?.client;
  }
  return publisher.get("client") as Types.ObjectId;
}

async function usersInScope(scope: RecipientScope, publisher: Document, change: Change) {
  if (scope === "SUPERADMINS") {
    return User.find({ role: UserRole.SUPERADMIN, isActive: true })
      .select(RECIPIENT_FIELDS)
      .lean<Recipient[]>();
  }

  if (scope === "SPACE_ADMINS") {
    const slot = await AvailabilitySlot.findById(publisher.get("slot")).select("space").lean();
    const space = slot && (await Space.findById(slot.space).select("administration").lean());
    if (!space) return [];
    return User.find({ role: UserRole.ADMIN, administration: space.administration, isActive: true })
      .select(RECIPIENT_FIELDS)
      .lean<Recipient[]>();
  }

  const clientId = await clientOf(publisher, change);
  if (!clientId) return [];
  return User.find({ _id: clientId, isActive: true }).select(RECIPIENT_FIELDS).lean<Recipient[]>();
}

export abstract class NotificationSubscriber implements Subscriber {
  abstract update(publisher: Document<Types.ObjectId>, change: Change): Promise<void>;

  protected async resolveRecipients(publisher: Document, change: Change) {
    const recipients: Recipient[] = [];
    for (const scope of CHANGE_RECIPIENTS[change]) {
      recipients.push(...(await usersInScope(scope, publisher, change)));
    }
    return recipients;
  }
}

export class NotificationGenerator extends NotificationSubscriber {
  async update(publisher: Document<Types.ObjectId>, change: Change) {
    const recipients = await this.resolveRecipients(publisher, change);
    for (const recipient of recipients) {
      await Notification.createNotification(recipient, CHANGE_TYPE[change], change, publisher._id);
    }
  }
}

export class EmailNotifier extends NotificationSubscriber {
  async update(publisher: Document<Types.ObjectId>, change: Change) {
    const recipients = await this.resolveRecipients(publisher, change);
    // The booking confirmation is the client's proof of the purchase, so it is
    // sent even to a client who turned emails off.
    const emailRecipients = recipients.filter(
      (recipient) =>
        recipient.emailNotifications || (change === "PAID" && recipient.role === UserRole.CLIENT)
    );
    if (emailRecipients.length === 0) return;

    for (const recipient of emailRecipients) {
      const { title, message } = await describeChange(change, publisher._id, recipient.role);
      await sendEmail({ to: recipient.email, subject: title, text: message });
    }
  }
}

export function subscribeNotifiers(publisher: IPublisherMethods) {
  publisher.subscribe(new NotificationGenerator());
  publisher.subscribe(new EmailNotifier());
}
