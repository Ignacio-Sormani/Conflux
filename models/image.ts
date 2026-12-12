import mongoose, { Schema, model, Types, type Model } from "mongoose";
import { applySoftDelete } from "@/lib/soft-delete";

export interface IImageSchema {
  space: Types.ObjectId;
  url: string;
  order: number;
  deletedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

const ImageSchema = new Schema<IImageSchema>(
  {
    space: { type: Schema.Types.ObjectId, ref: "Space", required: true },
    url: { type: String, required: true },
    order: { type: Number, required: true, min: 0 },
    deletedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

ImageSchema.index({ space: 1, order: 1 });
ImageSchema.index({ deletedAt: 1 });

applySoftDelete(ImageSchema);

export const Image =
  (mongoose.models.Image as Model<IImageSchema> | undefined) ??
  model<IImageSchema>("Image", ImageSchema);
