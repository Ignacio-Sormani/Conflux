import mongoose, { Schema, model, type Model } from "mongoose";
import { applySoftDelete } from "@/lib/soft-delete";

export interface IAdministrationSchema {
  name: string;
  address: string;
  phone: string;
  email?: string;
  isActive: boolean;
  linkedPaymentAccount?: string;
  deletedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface IAdministration {
  id: string;
  name: string;
  address: string;
  phone: string;
  email?: string;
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

const AdministrationSchema = new Schema<IAdministrationSchema>(
  {
    name: { type: String, required: true, unique: true },
    address: { type: String, required: true },
    phone: { type: String, required: true },
    email: {
      type: String,
      match: [
        /^[\w-.]+@([\w-]+\.)+[\w-]{2,4}$/,
        "Please enter a valid email address",
      ],
    },
    isActive: { type: Boolean, default: true },
    linkedPaymentAccount: { type: String },
    deletedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

// Each administrator stores its administration; this virtual only reads them back.
AdministrationSchema.virtual("admins", {
  ref: "User",
  localField: "_id",
  foreignField: "administration",
});

AdministrationSchema.index({ isActive: 1 });
AdministrationSchema.index({ deletedAt: 1 });

applySoftDelete(AdministrationSchema);

export const Administration =
  (mongoose.models.Administration as Model<IAdministrationSchema> | undefined) ??
  model<IAdministrationSchema>("Administration", AdministrationSchema);
