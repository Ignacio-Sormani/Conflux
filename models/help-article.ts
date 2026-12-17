import mongoose, { Schema, model, type Model } from "mongoose";
import { applySoftDelete } from "@/lib/soft-delete";

// Articles are created as drafts; publishing is a separate action.
export interface IHelpArticleSchema {
  title: string;
  content: string;
  isPublished: boolean;
  deletedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

const HelpArticleSchema = new Schema<IHelpArticleSchema>(
  {
    title: { type: String, required: true },
    content: { type: String, required: true },
    isPublished: { type: Boolean, default: false },
    deletedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

HelpArticleSchema.index({ isPublished: 1 });
// Spanish stemming, so "pagar" also finds "pago" and "pagos".
HelpArticleSchema.index({ title: "text", content: "text" }, { default_language: "spanish" });
HelpArticleSchema.index({ deletedAt: 1 });

applySoftDelete(HelpArticleSchema);

export const HelpArticle =
  (mongoose.models.HelpArticle as Model<IHelpArticleSchema> | undefined) ??
  model<IHelpArticleSchema>("HelpArticle", HelpArticleSchema);
