import mongoose, { Schema, model, Types } from "mongoose";
import { applySoftDelete } from "@/lib/soft-delete";

// Plain interface for the schema shape
interface IItineraryActivitySchema {
  event: Types.ObjectId;
  schedule: string;
  name: string;
  description?: string;
  order: number;
  deletedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

// Public interface for populated/sanitized data
export interface IItineraryActivity {
  id: string;
  event: {
    id: string;
  };
  schedule: string;
  name: string;
  description?: string;
  order: number;
  createdAt: Date;
  updatedAt: Date;
}

const ItineraryActivitySchema = new Schema<IItineraryActivitySchema>(
  {
    event: { type: Schema.Types.ObjectId, ref: "Event", required: true },
    schedule: { type: String, required: true },
    name: { type: String, required: true },
    description: { type: String },
    order: { type: Number, default: 0 },
    deletedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

ItineraryActivitySchema.index({ event: 1 });
ItineraryActivitySchema.index({ order: 1 });
ItineraryActivitySchema.index({ deletedAt: 1 });

applySoftDelete(ItineraryActivitySchema);

export const ItineraryActivity =
  mongoose.models?.ItineraryActivity ||
  model<IItineraryActivitySchema>(
    "ItineraryActivity",
    ItineraryActivitySchema
  );
