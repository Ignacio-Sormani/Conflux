import mongoose, { Schema, model, Document, Types, ObjectId } from "mongoose";
import { IUser } from "@/models";

export interface InstitutionDocument extends Document {
  _id: ObjectId;
  name: string;
  address: string;
  contactPhone: string;
  createdAt: Date;
  updatedAt: Date;
  isActive: boolean;
  admins?: Types.ObjectId[];
}

export interface IInstitution {
  id: string;
  name: string;
  address: string;
  contactPhone: string;
  createdAt: Date;
  updatedAt: Date;
  isActive: boolean;
  admins?: Partial<IUser>[];
}

const InstitutionSchema = new Schema<InstitutionDocument>(
  {
    name: { type: String, required: true },
    address: { type: String, required: true },
    contactPhone: {
      type: String,
      required: true,
      match: [
        /^(\+54)?\s?\d{10}$/,
        "Please enter a valid Argentine phone number",
      ],
    },
    isActive: { type: Boolean, default: true },
    admins: [{ type: Schema.Types.ObjectId, ref: "User" }],
  },
  { timestamps: true }
);

InstitutionSchema.index({ name: 1 });
InstitutionSchema.index({ isActive: 1 });
InstitutionSchema.index({ admins: 1 });

export const Institution =
  mongoose.models?.Institution ||
  model<InstitutionDocument>("Institution", InstitutionSchema);
