import mongoose, { Schema, model, Types } from "mongoose";
import { InvitationStatus } from "@/lib/enums";
import { applySoftDelete } from "@/lib/soft-delete";

// Plain interface for the schema shape
interface IInvitationSchema {
  event: Types.ObjectId;
  user: Types.ObjectId;
  status: InvitationStatus;
  deletedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

// Public interface for populated/sanitized invitation data
export interface IInvitation {
  id: string;
  event: {
    id: string;
    name: string;
  };
  user: {
    id: string;
    firstname: string;
    lastname: string;
    email: string;
  };
  status: InvitationStatus;
  createdAt: Date;
  updatedAt: Date;
}

const InvitationSchema = new Schema<IInvitationSchema>(
  {
    event: { type: Schema.Types.ObjectId, ref: "Event", required: true },
    user: { type: Schema.Types.ObjectId, ref: "User", required: true },
    status: {
      type: String,
      enum: Object.values(InvitationStatus),
      default: InvitationStatus.PENDING,
      required: true,
    },
    deletedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

// One invitation per user per event
InvitationSchema.index({ event: 1, user: 1 }, { unique: true });
InvitationSchema.index({ event: 1 });
InvitationSchema.index({ user: 1 });
InvitationSchema.index({ status: 1 });
InvitationSchema.index({ deletedAt: 1 });

applySoftDelete(InvitationSchema);

export const Invitation =
  mongoose.models?.Invitation ||
  model<IInvitationSchema>("Invitation", InvitationSchema);
