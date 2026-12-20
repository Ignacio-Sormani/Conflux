import mongoose, { Schema, model, Types, type Model } from "mongoose";
import { NotificationType, UserRole } from "@/lib/enums";
import type { Change } from "@/lib/notifications/changes";
import { describeChange } from "@/lib/notifications/messages";
import { applySoftDelete } from "@/lib/soft-delete";

export interface INotificationSchema {
  user: Types.ObjectId;
  title: string;
  message: string;
  type: NotificationType;
  read: boolean;
  deletedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

interface NotificationModel extends Model<INotificationSchema> {
  createNotification(
    recipient: { _id: Types.ObjectId; role: UserRole },
    type: NotificationType,
    change: Change,
    entityId: Types.ObjectId
  ): Promise<unknown>;
}

const NotificationSchema = new Schema<INotificationSchema>(
  {
    user: { type: Schema.Types.ObjectId, ref: "User", required: true },
    title: { type: String, required: true },
    message: { type: String, required: true },
    type: {
      type: String,
      enum: Object.values(NotificationType),
      required: true,
    },
    read: { type: Boolean, default: false },
    deletedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

// The entity id only builds the text: the notification does not keep it.
NotificationSchema.statics.createNotification = async function (
  this: Model<INotificationSchema>,
  recipient: { _id: Types.ObjectId; role: UserRole },
  type: NotificationType,
  change: Change,
  entityId: Types.ObjectId
) {
  const { title, message } = await describeChange(change, entityId, recipient.role);
  return this.create({ user: recipient._id, title, message, type });
};

NotificationSchema.index({ user: 1, read: 1, createdAt: -1 });
NotificationSchema.index({ deletedAt: 1 });

applySoftDelete(NotificationSchema);

export const Notification =
  (mongoose.models.Notification as NotificationModel | undefined) ??
  model<INotificationSchema, NotificationModel>("Notification", NotificationSchema);
