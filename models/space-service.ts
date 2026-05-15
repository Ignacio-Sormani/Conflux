import mongoose, { Schema, model, Types } from "mongoose";
import { applySoftDelete } from "@/lib/soft-delete";

// Plain interface for the schema shape
interface ISpaceServiceSchema {
  space: Types.ObjectId;
  name: string;
  price: number;
  deletedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

// Public interface for populated/sanitized data
export interface ISpaceService {
  id: string;
  space: {
    id: string;
    name: string;
  };
  name: string;
  price: number;
  createdAt: Date;
  updatedAt: Date;
}

const SpaceServiceSchema = new Schema<ISpaceServiceSchema>(
  {
    space: { type: Schema.Types.ObjectId, ref: "Space", required: true },
    name: { type: String, required: true },
    price: { type: Number, required: true, min: 0 },
    deletedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

SpaceServiceSchema.index({ space: 1 });
SpaceServiceSchema.index({ deletedAt: 1 });

applySoftDelete(SpaceServiceSchema);

export const SpaceService =
  mongoose.models?.SpaceService ||
  model<ISpaceServiceSchema>("SpaceService", SpaceServiceSchema);
