import mongoose, { Schema, model, Types, type Model } from "mongoose";
import { MessageAuthor } from "@/lib/enums";
import { applySoftDelete } from "@/lib/soft-delete";

// helpArticles are the articles the assistant used to answer.
export interface ISupportMessageSchema {
  query: Types.ObjectId;
  author: MessageAuthor;
  text: string;
  helpArticles: Types.ObjectId[];
  deletedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

const SupportMessageSchema = new Schema<ISupportMessageSchema>(
  {
    query: { type: Schema.Types.ObjectId, ref: "SupportQuery", required: true },
    author: {
      type: String,
      enum: Object.values(MessageAuthor),
      required: true,
    },
    text: { type: String, required: true },
    helpArticles: [{ type: Schema.Types.ObjectId, ref: "HelpArticle" }],
    deletedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

SupportMessageSchema.index({ query: 1, createdAt: 1 });
SupportMessageSchema.index({ deletedAt: 1 });

applySoftDelete(SupportMessageSchema);

export const SupportMessage =
  (mongoose.models.SupportMessage as Model<ISupportMessageSchema> | undefined) ??
  model<ISupportMessageSchema>("SupportMessage", SupportMessageSchema);
