import mongoose, { Schema, model, Types, type Model } from "mongoose";
import { InvitationStatus } from "@/lib/enums";
import { applyPublisher, type IPublisherMethods } from "@/lib/notifications/publisher";
import { applySoftDelete } from "@/lib/soft-delete";

// Removing a guest voids the invitation instead of deleting it.
export interface IGuestSchema {
  event: Types.ObjectId;
  firstname: string;
  lastname: string;
  email?: string;
  phone?: string;
  description?: string;
  code?: string;
  status: InvitationStatus;
  responseByClient: boolean;
  respondedAt?: Date;
  lastSentAt?: Date;
  checkedInAt?: Date;
  deletedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

type GuestModel = Model<IGuestSchema, object, IPublisherMethods>;

const GuestSchema = new Schema<IGuestSchema, GuestModel, IPublisherMethods>(
  {
    event: { type: Schema.Types.ObjectId, ref: "Event", required: true },
    firstname: { type: String, required: true },
    lastname: { type: String, required: true },
    email: {
      type: String,
      match: [
        /^[\w-.]+@([\w-]+\.)+[\w-]{2,4}$/,
        "Please enter a valid email address",
      ],
    },
    phone: { type: String },
    description: { type: String },
    code: { type: String },
    status: {
      type: String,
      enum: Object.values(InvitationStatus),
      default: InvitationStatus.NOT_SENT,
      required: true,
    },
    responseByClient: { type: Boolean, default: false },
    respondedAt: { type: Date },
    lastSentAt: { type: Date },
    checkedInAt: { type: Date },
    deletedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

GuestSchema.index(
  { event: 1, code: 1 },
  { unique: true, partialFilterExpression: { code: { $exists: true } } }
);
GuestSchema.index({ event: 1, status: 1 });
GuestSchema.index({ event: 1, email: 1 });
GuestSchema.index({ deletedAt: 1 });

applySoftDelete(GuestSchema);
applyPublisher(GuestSchema);

export const Guest =
  (mongoose.models.Guest as GuestModel | undefined) ??
  model<IGuestSchema, GuestModel>("Guest", GuestSchema);
