import mongoose, { Schema, model, Types } from "mongoose";
import { applySoftDelete } from "@/lib/soft-delete";

// Plain interface for the schema shape
interface IItineraryItemSchema {
  event: Types.ObjectId;
  time: string;
  activity: string;
  description?: string;
  deletedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

// Public interface for populated/sanitized itinerary item data
export interface IItineraryItem {
  id: string;
  event: {
    id: string;
  };
  time: string;
  activity: string;
  description?: string;
  createdAt: Date;
  updatedAt: Date;
}

const ItineraryItemSchema = new Schema<IItineraryItemSchema>(
  {
    event: { type: Schema.Types.ObjectId, ref: "Event", required: true },
    time: { type: String, required: true },
    activity: { type: String, required: true },
    description: { type: String },
    deletedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

ItineraryItemSchema.index({ event: 1 });
ItineraryItemSchema.index({ deletedAt: 1 });

applySoftDelete(ItineraryItemSchema);

export const ItineraryItem =
  mongoose.models?.ItineraryItem ||
  model<IItineraryItemSchema>("ItineraryItem", ItineraryItemSchema);
