import mongoose, { Schema, model, Types, type Model } from "mongoose";
import { applySoftDelete } from "@/lib/soft-delete";

export interface IServiceComponentSchema {
  space: Types.ObjectId;
  name: string;
  description?: string;
  kind: "Service" | "Pack";
  deletedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface IServiceSchema extends IServiceComponentSchema {
  kind: "Service";
  price: number;
}

// The pack price is derived from its components, so it is never stored.
export interface IPackSchema extends IServiceComponentSchema {
  kind: "Pack";
  discount: number;
  components: Types.ObjectId[];
}

const ServiceComponentSchema = new Schema<IServiceComponentSchema>(
  {
    space: { type: Schema.Types.ObjectId, ref: "Space", required: true },
    name: { type: String, required: true },
    description: { type: String },
    deletedAt: { type: Date, default: null },
  },
  { timestamps: true, discriminatorKey: "kind" }
);

ServiceComponentSchema.index({ space: 1, kind: 1 });
ServiceComponentSchema.index({ deletedAt: 1 });

applySoftDelete(ServiceComponentSchema);

const ServiceSchema = new Schema<IServiceSchema>({
  price: {
    type: Number,
    required: true,
    validate: { validator: (value: number) => value > 0, message: "price must be positive" },
  },
});

const PackSchema = new Schema<IPackSchema>({
  discount: { type: Number, required: true, min: 0, max: 50 },
  components: {
    type: [{ type: Schema.Types.ObjectId, ref: "ServiceComponent" }],
    validate: {
      validator: (components: Types.ObjectId[]) => components.length >= 2,
      message: "A pack groups at least two components",
    },
  },
});

PackSchema.index({ components: 1 });

export const ServiceComponent =
  (mongoose.models.ServiceComponent as Model<IServiceComponentSchema> | undefined) ??
  model<IServiceComponentSchema>("ServiceComponent", ServiceComponentSchema);

export const Service =
  (ServiceComponent.discriminators?.Service as Model<IServiceSchema> | undefined) ??
  ServiceComponent.discriminator<IServiceSchema>("Service", ServiceSchema);

export const Pack =
  (ServiceComponent.discriminators?.Pack as Model<IPackSchema> | undefined) ??
  ServiceComponent.discriminator<IPackSchema>("Pack", PackSchema);
