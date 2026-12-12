import mongoose, { Schema, model, Types, type Model } from "mongoose";
import { NotificationType } from "@/lib/enums";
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

NotificationSchema.index({ user: 1, read: 1, createdAt: -1 });
NotificationSchema.index({ deletedAt: 1 });

applySoftDelete(NotificationSchema);

export const Notification =
  (mongoose.models.Notification as Model<INotificationSchema> | undefined) ??
  model<INotificationSchema>("Notification", NotificationSchema);
