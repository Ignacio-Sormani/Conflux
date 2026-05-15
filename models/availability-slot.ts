import mongoose, { Schema, model, Types } from "mongoose";
import { applySoftDelete } from "@/lib/soft-delete";

// Plain interface for the schema shape
interface IAvailabilitySlotSchema {
  space: Types.ObjectId;
  startTime: Date;
  endTime: Date;
  basePrice: number;
  isAvailable: boolean;
  deletedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

// Public interface for populated/sanitized data
export interface IAvailabilitySlot {
  id: string;
  space: {
    id: string;
    name: string;
  };
  startTime: Date;
  endTime: Date;
  basePrice: number;
  isAvailable: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const AvailabilitySlotSchema = new Schema<IAvailabilitySlotSchema>(
  {
    space: { type: Schema.Types.ObjectId, ref: "Space", required: true },
    startTime: { type: Date, required: true },
    endTime: { type: Date, required: true },
    basePrice: { type: Number, required: true, min: 0 },
    isAvailable: { type: Boolean, default: true },
    deletedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

AvailabilitySlotSchema.index({ space: 1 });
AvailabilitySlotSchema.index({ startTime: 1 });
AvailabilitySlotSchema.index({ isAvailable: 1 });
AvailabilitySlotSchema.index({ deletedAt: 1 });

applySoftDelete(AvailabilitySlotSchema);

export const AvailabilitySlot =
  mongoose.models?.AvailabilitySlot ||
  model<IAvailabilitySlotSchema>("AvailabilitySlot", AvailabilitySlotSchema);
