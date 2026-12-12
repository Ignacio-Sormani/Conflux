import mongoose, { Schema, model, Types, type Model } from "mongoose";
import { applySoftDelete } from "@/lib/soft-delete";

export interface IRatingSchema {
  client: Types.ObjectId;
  space: Types.ObjectId;
  booking: Types.ObjectId;
  score: number;
  comment?: string;
  deletedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

const RatingSchema = new Schema<IRatingSchema>(
  {
    client: { type: Schema.Types.ObjectId, ref: "User", required: true },
    space: { type: Schema.Types.ObjectId, ref: "Space", required: true },
    booking: { type: Schema.Types.ObjectId, ref: "Booking", required: true },
    score: { type: Number, required: true, min: 1, max: 5 },
    comment: { type: String },
    deletedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

RatingSchema.index({ booking: 1 }, { unique: true });
RatingSchema.index({ space: 1, createdAt: -1 });
RatingSchema.index({ deletedAt: 1 });

applySoftDelete(RatingSchema);

export const Rating =
  (mongoose.models.Rating as Model<IRatingSchema> | undefined) ??
  model<IRatingSchema>("Rating", RatingSchema);
