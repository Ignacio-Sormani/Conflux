import mongoose, { Schema, model, Types } from "mongoose";
import { SlotStatus } from "@/lib/enums";
import { applySoftDelete } from "@/lib/soft-delete";

// Plain interface for the schema shape
interface IAvailabilitySlotSchema {
  space: Types.ObjectId;
  startDate: Date;
  endDate: Date;
  price: number;
  status: SlotStatus;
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
  startDate: Date;
  endDate: Date;
  price: number;
  status: SlotStatus;
  createdAt: Date;
  updatedAt: Date;
}

const AvailabilitySlotSchema = new Schema<IAvailabilitySlotSchema>(
  {
    space: { type: Schema.Types.ObjectId, ref: "Space", required: true },
    startDate: { type: Date, required: true },
    endDate: { type: Date, required: true },
    price: { type: Number, required: true, min: 0 },
    status: {
      type: String,
      enum: Object.values(SlotStatus),
      default: SlotStatus.AVAILABLE,
      required: true,
    },
    deletedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

AvailabilitySlotSchema.index({ space: 1 });
AvailabilitySlotSchema.index({ startDate: 1 });
AvailabilitySlotSchema.index({ status: 1 });
AvailabilitySlotSchema.index({ space: 1, startDate: 1 });
AvailabilitySlotSchema.index({ deletedAt: 1 });

applySoftDelete(AvailabilitySlotSchema);

export const AvailabilitySlot =
  mongoose.models?.AvailabilitySlot ||
  model<IAvailabilitySlotSchema>("AvailabilitySlot", AvailabilitySlotSchema);
