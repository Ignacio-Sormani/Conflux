import mongoose, { Schema, model, type Model } from "mongoose";
import { applySoftDelete } from "@/lib/soft-delete";
import { Space, SPACE_NAME_COLLATION } from "@/models/space";

export interface IAdministrationSchema {
  name: string;
  address: string;
  phone: string;
  isActive: boolean;
  linkedPaymentAccount?: string;
  deletedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface IAdministrationMethods {
  hasSpaceNamed(name: string, excludeSpaceId?: string): Promise<boolean>;
}

type AdministrationModel = Model<IAdministrationSchema, object, IAdministrationMethods>;

const AdministrationSchema = new Schema<IAdministrationSchema, AdministrationModel, IAdministrationMethods>(
  {
    name: { type: String, required: true, unique: true },
    address: { type: String, required: true },
    phone: { type: String, required: true },
    isActive: { type: Boolean, default: false },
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

// tieneEspacioConNombre. The unique index is the real guard; this check gives the usual message first.
AdministrationSchema.methods.hasSpaceNamed = async function (name: string, excludeSpaceId?: string) {
  const space = await Space.exists({
    administration: this._id,
    name,
    ...(excludeSpaceId && { _id: { $ne: excludeSpaceId } }),
  }).collation(SPACE_NAME_COLLATION);
  return space !== null;
};

AdministrationSchema.index({ isActive: 1 });
AdministrationSchema.index({ deletedAt: 1 });

applySoftDelete(AdministrationSchema);

export const Administration =
  (mongoose.models.Administration as AdministrationModel | undefined) ??
  model<IAdministrationSchema, AdministrationModel>("Administration", AdministrationSchema);
