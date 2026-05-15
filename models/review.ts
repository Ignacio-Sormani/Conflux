import mongoose, { Schema, model, Types } from "mongoose";
import { applySoftDelete } from "@/lib/soft-delete";

// Plain interface for the schema shape
interface IReviewSchema {
  user: Types.ObjectId;
  space: Types.ObjectId;
  booking: Types.ObjectId;
  rating: number;
  comment?: string;
  deletedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

// Public interface for populated/sanitized review data
export interface IReview {
  id: string;
  user: {
    id: string;
    firstname: string;
    lastname: string;
  };
  space: {
    id: string;
    name: string;
  };
  booking: {
    id: string;
  };
  rating: number;
  comment?: string;
  createdAt: Date;
  updatedAt: Date;
}

const ReviewSchema = new Schema<IReviewSchema>(
  {
    user: { type: Schema.Types.ObjectId, ref: "User", required: true },
    space: { type: Schema.Types.ObjectId, ref: "Space", required: true },
    booking: { type: Schema.Types.ObjectId, ref: "Booking", required: true },
    rating: { type: Number, required: true, min: 1, max: 5 },
    comment: { type: String },
    deletedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

// One review per booking
ReviewSchema.index({ booking: 1 }, { unique: true });
ReviewSchema.index({ user: 1 });
ReviewSchema.index({ space: 1 });
ReviewSchema.index({ rating: 1 });
ReviewSchema.index({ deletedAt: 1 });
ReviewSchema.index({ createdAt: -1 });

applySoftDelete(ReviewSchema);

export const Review =
  mongoose.models?.Review || model<IReviewSchema>("Review", ReviewSchema);
