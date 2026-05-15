import mongoose, { Schema, model, Types } from "mongoose";
import { applySoftDelete } from "@/lib/soft-delete";

// Plain interface for the schema shape
interface IInstitutionSchema {
  name: string;
  description?: string;
  address: string;
  contactPhone: string;
  email?: string;
  website?: string;
  isActive: boolean;
  deletedAt: Date | null;
  admins: Types.ObjectId[];
  createdAt: Date;
  updatedAt: Date;
}

// Public interface for populated/sanitized institution data
export interface IInstitution {
  id: string;
  name: string;
  description?: string;
  address: string;
  contactPhone: string;
  email?: string;
  website?: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
  admins?: {
    id: string;
    firstname: string;
    lastname: string;
    email: string;
  }[];
}

const InstitutionSchema = new Schema<IInstitutionSchema>(
  {
    name: { type: String, required: true, unique: true },
    description: { type: String },
    address: { type: String, required: true },
    contactPhone: {
      type: String,
      required: true,
      match: [
        /^(\+54)?\s?\d{10}$/,
        "Please enter a valid Argentine phone number",
      ],
    },
    email: {
      type: String,
      match: [
        /^[\w-.]+@([\w-]+\.)+[\w-]{2,4}$/,
        "Please enter a valid email address",
      ],
    },
    website: { type: String },
    isActive: { type: Boolean, default: true },
    deletedAt: { type: Date, default: null },
    admins: [{ type: Schema.Types.ObjectId, ref: "User" }],
  },
  { timestamps: true }
);

InstitutionSchema.index({ name: 1 });
InstitutionSchema.index({ isActive: 1 });
InstitutionSchema.index({ deletedAt: 1 });
InstitutionSchema.index({ admins: 1 });

applySoftDelete(InstitutionSchema);

export const Institution =
  mongoose.models?.Institution ||
  model<IInstitutionSchema>("Institution", InstitutionSchema);
