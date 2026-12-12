import mongoose, { Schema, model, type Model } from "mongoose";
import { CommunicationType } from "@/lib/enums";
import { applySoftDelete } from "@/lib/soft-delete";

export interface IMessageTemplateSchema {
  name: string;
  type: CommunicationType;
  subject: string;
  body: string;
  deletedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

const MessageTemplateSchema = new Schema<IMessageTemplateSchema>(
  {
    name: { type: String, required: true },
    type: {
      type: String,
      enum: Object.values(CommunicationType),
      required: true,
    },
    subject: { type: String, required: true },
    body: { type: String, required: true },
    deletedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

MessageTemplateSchema.index({ type: 1 });
MessageTemplateSchema.index({ deletedAt: 1 });

applySoftDelete(MessageTemplateSchema);

export const MessageTemplate =
  (mongoose.models.MessageTemplate as Model<IMessageTemplateSchema> | undefined) ??
  model<IMessageTemplateSchema>("MessageTemplate", MessageTemplateSchema);
