import Big from "big.js";
import mongoose, { Schema, model, Types, type HydratedDocument, type Model } from "mongoose";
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

export interface IServiceComponentMethods {
  calculatePrice(): Big;
  softDelete(): Promise<void>;
}

export interface IServiceMethods extends IServiceComponentMethods {
  updateData(data: Pick<IServiceSchema, "name" | "description" | "price">): void;
}

export interface IPackMethods extends IServiceComponentMethods {
  updateData(data: Pick<IPackSchema, "name" | "description" | "discount"> & { components: string[] }): void;
}

type ServiceComponentModel = Model<IServiceComponentSchema, object, IServiceComponentMethods>;
type ServiceModel = Model<IServiceSchema, object, IServiceMethods>;
type PackModel = Model<IPackSchema, object, IPackMethods>;

export type ServiceComponentDocument = HydratedDocument<IServiceComponentSchema, IServiceComponentMethods>;
export type ServiceDocument = HydratedDocument<IServiceSchema, IServiceMethods>;

const ServiceComponentSchema = new Schema<IServiceComponentSchema, ServiceComponentModel, IServiceComponentMethods>(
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

// calcularPrecio: abstract, each kind of component defines its own.
ServiceComponentSchema.methods.calculatePrice = function (): Big {
  throw new Error("calculatePrice is abstract: use a Service or a Pack");
};
// eliminar
ServiceComponentSchema.methods.softDelete = async function () {
  this.deletedAt = new Date();
  await this.save();
};

const ServiceSchema = new Schema<IServiceSchema, ServiceModel, IServiceMethods>({
  price: {
    type: Number,
    required: true,
    validate: { validator: (value: number) => value > 0, message: "price must be positive" },
  },
});

// calcularPrecio
ServiceSchema.methods.calculatePrice = function () {
  return new Big(this.price);
};
// actualizarDatos
ServiceSchema.methods.updateData = function (data) {
  this.set({ ...data, description: data.description ?? null });
};

const PackSchema = new Schema<IPackSchema, PackModel, IPackMethods>({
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

// calcularPrecio: the sum of the components with the discount applied, not
// rounded. populated() keeps the stored ids, while populate drops from the list
// the components it does not find, so comparing both detects a missing one.
PackSchema.methods.calculatePrice = function () {
  const componentIds: Types.ObjectId[] | undefined = this.populated("components");
  if (!componentIds) throw new Error(`Pack ${this.id}: populate "components" before calculating its price`);
  if (componentIds.length !== this.components.length) throw new Error(`Pack ${this.id} includes an unknown component`);

  const components = this.components as unknown as ServiceComponentDocument[];
  let total = new Big(0);
  for (const component of components) {
    total = total.plus(component.calculatePrice());
  }
  return total.times(100 - this.discount).div(100);
};
// actualizarDatos
PackSchema.methods.updateData = function (data) {
  this.set({ ...data, description: data.description ?? null });
};

export const ServiceComponent =
  (mongoose.models.ServiceComponent as ServiceComponentModel | undefined) ??
  model<IServiceComponentSchema, ServiceComponentModel>("ServiceComponent", ServiceComponentSchema);

export const Service =
  (ServiceComponent.discriminators?.Service as ServiceModel | undefined) ??
  ServiceComponent.discriminator<IServiceSchema, ServiceModel>("Service", ServiceSchema);

export const Pack =
  (ServiceComponent.discriminators?.Pack as PackModel | undefined) ??
  ServiceComponent.discriminator<IPackSchema, PackModel>("Pack", PackSchema);
