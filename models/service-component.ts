import mongoose, { Schema, model, Types } from "mongoose";
import { ServiceType } from "@/lib/enums";
import { applySoftDelete } from "@/lib/soft-delete";

// Plain interface for the schema shape
// Maps to Composite pattern: ComponenteServicio (abstract), ServicioIndividual (leaf), PackServicio (composite)
interface IServiceComponentSchema {
  space: Types.ObjectId;
  name: string;
  description?: string;
  type: ServiceType;
  // ServicioIndividual (leaf) fields
  price?: number;
  serviceCategory?: string;
  // PackServicio (composite) fields
  discount?: number;
  children?: Types.ObjectId[];
  // Reverse reference: child pointing to parent pack
  pack?: Types.ObjectId;
  deletedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

// Public interface for populated/sanitized data
export interface IServiceComponent {
  id: string;
  space: {
    id: string;
    name: string;
  };
  name: string;
  description?: string;
  type: ServiceType;
  price?: number;
  serviceCategory?: string;
  discount?: number;
  children?: {
    id: string;
    name: string;
    price?: number;
  }[];
  pack?: {
    id: string;
    name: string;
  };
  createdAt: Date;
  updatedAt: Date;
}

const ServiceComponentSchema = new Schema<IServiceComponentSchema>(
  {
    space: { type: Schema.Types.ObjectId, ref: "Space", required: true },
    name: { type: String, required: true },
    description: { type: String },
    type: {
      type: String,
      enum: Object.values(ServiceType),
      default: ServiceType.INDIVIDUAL,
      required: true,
    },
    price: { type: Number, min: 0 },
    serviceCategory: { type: String },
    discount: { type: Number, min: 0, max: 100, default: 0 },
    children: [{ type: Schema.Types.ObjectId, ref: "ServiceComponent" }],
    pack: { type: Schema.Types.ObjectId, ref: "ServiceComponent" },
    deletedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

ServiceComponentSchema.index({ space: 1 });
ServiceComponentSchema.index({ type: 1 });
ServiceComponentSchema.index({ pack: 1 });
ServiceComponentSchema.index({ deletedAt: 1 });

applySoftDelete(ServiceComponentSchema);

export const ServiceComponent =
  mongoose.models?.ServiceComponent ||
  model<IServiceComponentSchema>("ServiceComponent", ServiceComponentSchema);
