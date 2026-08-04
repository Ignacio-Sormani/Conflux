import mongoose, { Schema, model, Types } from "mongoose";
import { NotificationType } from "@/lib/enums";
import { applySoftDelete } from "@/lib/soft-delete";

// Plain interface for the schema shape
interface INotificationSchema {
  user: Types.ObjectId;
  title: string;
  message: string;
  read: boolean;
  type: NotificationType;
  deletedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

// Public interface for populated/sanitized data
export interface INotification {
  id: string;
  user: {
    id: string;
    firstname: string;
    lastname: string;
  };
  title: string;
  message: string;
  read: boolean;
  type: NotificationType;
  createdAt: Date;
  updatedAt: Date;
}

const NotificationSchema = new Schema<INotificationSchema>(
  {
    user: { type: Schema.Types.ObjectId, ref: "User", required: true },
    title: { type: String, required: true },
    message: { type: String, required: true },
    read: { type: Boolean, default: false },
    type: {
      type: String,
      enum: Object.values(NotificationType),
      required: true,
    },
    deletedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

NotificationSchema.index({ user: 1 });
NotificationSchema.index({ read: 1 });
NotificationSchema.index({ type: 1 });
NotificationSchema.index({ user: 1, read: 1 });
NotificationSchema.index({ createdAt: -1 });
NotificationSchema.index({ deletedAt: 1 });

applySoftDelete(NotificationSchema);

export const Notification =
  mongoose.models?.Notification ||
  model<INotificationSchema>("Notification", NotificationSchema);
