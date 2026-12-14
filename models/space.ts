import mongoose, { Schema, model, Types, type Model } from "mongoose";
import { SpaceCategory } from "@/lib/enums";
import { applySoftDelete } from "@/lib/soft-delete";

export interface ISpaceSchema {
  administration: Types.ObjectId;
  name: string;
  description?: string;
  category: SpaceCategory;
  capacity: number;
  street: string;
  number: string;
  city: string;
  province: string;
  isActive: boolean;
  ratingAverage: number;
  ratingCount: number;
  deletedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

export type LeanSpace = ISpaceSchema & { _id: Types.ObjectId };

// Names compare without case or accents: "Salón" and "salon" are the same name.
export const SPACE_NAME_COLLATION = { locale: "es", strength: 1 };

const SpaceSchema = new Schema<ISpaceSchema>(
  {
    administration: {
      type: Schema.Types.ObjectId,
      ref: "Administration",
      required: true,
    },
    name: { type: String, required: true },
    description: { type: String },
    category: {
      type: String,
      enum: Object.values(SpaceCategory),
      required: true,
    },
    capacity: { type: Number, required: true, min: 1 },
    street: { type: String, required: true },
    number: { type: String, required: true },
    city: { type: String, required: true },
    province: { type: String, required: true },
    isActive: { type: Boolean, default: true },
    ratingAverage: { type: Number, default: 0, min: 0, max: 5 },
    ratingCount: { type: Number, default: 0, min: 0 },
    deletedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

SpaceSchema.index({ administration: 1, name: 1 }, { unique: true, collation: SPACE_NAME_COLLATION });
SpaceSchema.index({ category: 1 });
SpaceSchema.index({ city: 1 });
SpaceSchema.index({ isActive: 1 });
SpaceSchema.index({ deletedAt: 1 });

applySoftDelete(SpaceSchema);

export const Space =
  (mongoose.models.Space as Model<ISpaceSchema> | undefined) ?? model<ISpaceSchema>("Space", SpaceSchema);
