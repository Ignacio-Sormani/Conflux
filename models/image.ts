import mongoose, { Schema, model, Types, type Model } from "mongoose";
import { applySoftDelete } from "@/lib/soft-delete";

export interface IImageSchema {
  space: Types.ObjectId;
  url: string;
  order: number;
  deletedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface IImageMethods {
  softDelete(): Promise<void>;
}

type ImageBaseModel = Model<IImageSchema, object, IImageMethods>;

interface ImageModel extends ImageBaseModel {
  updateOrder(spaceId: string, newOrder: string[]): Promise<void>;
}

const ImageSchema = new Schema<IImageSchema, ImageBaseModel, IImageMethods>(
  {
    space: { type: Schema.Types.ObjectId, ref: "Space", required: true },
    url: { type: String, required: true },
    order: { type: Number, required: true, min: 0 },
    deletedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

// eliminar
ImageSchema.methods.softDelete = async function () {
  this.deletedAt = new Date();
  await this.save();
};
// actualizarOrden: the position in the list is the new order.
ImageSchema.statics.updateOrder = async function (spaceId: string, newOrder: string[]) {
  await this.bulkWrite(
    newOrder.map((id, order) => ({ updateOne: { filter: { _id: id, space: spaceId }, update: { order } } }))
  );
};

ImageSchema.index({ space: 1, order: 1 });
ImageSchema.index({ deletedAt: 1 });

applySoftDelete(ImageSchema);

export const Image = ((mongoose.models.Image as ImageBaseModel | undefined) ??
  model<IImageSchema, ImageBaseModel>("Image", ImageSchema)) as ImageModel;
