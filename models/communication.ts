import mongoose, { Schema, model, Types, type Model } from "mongoose";
import { CommunicationType } from "@/lib/enums";
import { applySoftDelete } from "@/lib/soft-delete";

export interface ICommunicationSchema {
  event: Types.ObjectId;
  template: Types.ObjectId;
  guests: Types.ObjectId[];
  type: CommunicationType;
  subject: string;
  message: string;
  sentAt: Date;
  deletedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

const CommunicationSchema = new Schema<ICommunicationSchema>(
  {
    event: { type: Schema.Types.ObjectId, ref: "Event", required: true },
    template: {
      type: Schema.Types.ObjectId,
      ref: "MessageTemplate",
      required: true,
    },
    guests: {
      type: [{ type: Schema.Types.ObjectId, ref: "Guest" }],
      validate: {
        validator: (guests: Types.ObjectId[]) => guests.length >= 1,
        message: "A communication has at least one guest",
      },
    },
    type: {
      type: String,
      enum: Object.values(CommunicationType),
      required: true,
    },
    subject: { type: String, required: true },
    message: { type: String, required: true },
    sentAt: { type: Date, required: true },
    deletedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

CommunicationSchema.index({ event: 1, type: 1, sentAt: -1 });
CommunicationSchema.index({ deletedAt: 1 });

applySoftDelete(CommunicationSchema);

export const Communication =
  (mongoose.models.Communication as Model<ICommunicationSchema> | undefined) ??
  model<ICommunicationSchema>("Communication", CommunicationSchema);
