import mongoose, { Schema, model, Types, type Model } from "mongoose";
import { GuestInvitationStatus } from "@/lib/enums";
import { applySoftDelete } from "@/lib/soft-delete";

interface IGuestSchema {
  event: Types.ObjectId;
  name: string;
  description?: string;
  email: string;
  invitationStatus: GuestInvitationStatus;
  deletedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface IGuest {
  id: string;
  event: {
    id: string;
    name: string;
  };
  name: string;
  description?: string;
  email: string;
  invitationStatus: GuestInvitationStatus;
  createdAt: Date;
  updatedAt: Date;
}

const GuestSchema = new Schema<IGuestSchema>(
  {
    event: { type: Schema.Types.ObjectId, ref: "Event", required: true },
    name: { type: String, required: true },
    description: { type: String },
    email: {
      type: String,
      required: true,
      match: [
        /^[\w-.]+@([\w-]+\.)+[\w-]{2,4}$/,
        "Please enter a valid email address",
      ],
    },
    invitationStatus: {
      type: String,
      enum: Object.values(GuestInvitationStatus),
      default: GuestInvitationStatus.NOT_SENT,
      required: true,
    },
    deletedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

GuestSchema.index({ event: 1, email: 1 }, { unique: true });
GuestSchema.index({ event: 1 });
GuestSchema.index({ invitationStatus: 1 });
GuestSchema.index({ deletedAt: 1 });

applySoftDelete(GuestSchema);

export const Guest =
  (mongoose.models.Guest as Model<IGuestSchema> | undefined) ??
  model<IGuestSchema>("Guest", GuestSchema);
