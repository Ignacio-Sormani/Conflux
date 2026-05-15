import mongoose, { Schema, model, Types } from "mongoose";
import { SpaceCategory } from "@/lib/enums";
import { applySoftDelete } from "@/lib/soft-delete";

// Plain interface for the schema shape
interface ISpaceSchema {
  name: string;
  description?: string;
  institution: Types.ObjectId;
  category: SpaceCategory;
  capacity: number;
  location: string;
  images: string[];
  amenities: string[];
  isActive: boolean;
  deletedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

// Public interface for populated/sanitized space data
export interface ISpace {
  id: string;
  name: string;
  description?: string;
  institution: {
    id: string;
    name: string;
  };
  category: SpaceCategory;
  capacity: number;
  location: string;
  images: string[];
  amenities: string[];
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const SpaceSchema = new Schema<ISpaceSchema>(
  {
    name: { type: String, required: true },
    description: { type: String },
    institution: {
      type: Schema.Types.ObjectId,
      ref: "Institution",
      required: true,
    },
    category: {
      type: String,
      enum: Object.values(SpaceCategory),
      required: true,
    },
    capacity: { type: Number, required: true, min: 1 },
    location: { type: String, required: true },
    images: { type: [String], default: [] },
    amenities: { type: [String], default: [] },
    isActive: { type: Boolean, default: true },
    deletedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

SpaceSchema.index({ institution: 1 });
SpaceSchema.index({ category: 1 });
SpaceSchema.index({ capacity: 1 });
SpaceSchema.index({ location: 1 });
SpaceSchema.index({ isActive: 1 });
SpaceSchema.index({ deletedAt: 1 });
SpaceSchema.index({ name: 1 });

applySoftDelete(SpaceSchema);

export const Space =
  mongoose.models?.Space || model<ISpaceSchema>("Space", SpaceSchema);
