import mongoose, { Schema, model, Types } from "mongoose";
import { InvitationStatus } from "@/lib/enums";
import { applySoftDelete } from "@/lib/soft-delete";

// Plain interface for the schema shape
interface IGuestSchema {
  event: Types.ObjectId;
  name: string;
  email: string;
  invitationStatus: InvitationStatus;
  deletedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

// Public interface for populated/sanitized guest data
export interface IGuest {
  id: string;
  event: {
    id: string;
    name: string;
  };
  name: string;
  email: string;
  invitationStatus: InvitationStatus;
  createdAt: Date;
  updatedAt: Date;
}

const GuestSchema = new Schema<IGuestSchema>(
  {
    event: { type: Schema.Types.ObjectId, ref: "Event", required: true },
    name: { type: String, required: true },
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
      enum: Object.values(InvitationStatus),
      default: InvitationStatus.PENDING,
      required: true,
    },
    deletedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

// RF-013: One guest per email per event
GuestSchema.index({ event: 1, email: 1 }, { unique: true });
GuestSchema.index({ event: 1 });
GuestSchema.index({ invitationStatus: 1 });
GuestSchema.index({ deletedAt: 1 });

applySoftDelete(GuestSchema);

export const Guest =
  mongoose.models?.Guest || model<IGuestSchema>("Guest", GuestSchema);
