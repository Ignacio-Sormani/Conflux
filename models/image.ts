import mongoose, { Schema, model, Types } from "mongoose";
import { applySoftDelete } from "@/lib/soft-delete";

// Plain interface for the schema shape
interface IImageSchema {
  space: Types.ObjectId;
  url: string;
  order: number;
  deletedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

// Public interface for populated/sanitized data
export interface IImage {
  id: string;
  space: {
    id: string;
    name: string;
  };
  url: string;
  order: number;
  createdAt: Date;
  updatedAt: Date;
}

const ImageSchema = new Schema<IImageSchema>(
  {
    space: { type: Schema.Types.ObjectId, ref: "Space", required: true },
    url: { type: String, required: true },
    order: { type: Number, default: 0 },
    deletedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

ImageSchema.index({ space: 1 });
ImageSchema.index({ order: 1 });
ImageSchema.index({ deletedAt: 1 });

applySoftDelete(ImageSchema);

export const Image =
  mongoose.models?.Image || model<IImageSchema>("Image", ImageSchema);
