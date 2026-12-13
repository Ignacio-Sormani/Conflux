import mongoose, { Schema, model, Types, type Model } from "mongoose";
import { SlotStatus } from "@/lib/enums";
import { applySoftDelete } from "@/lib/soft-delete";

export interface IAvailabilitySlotSchema {
  space: Types.ObjectId;
  startsAt: Date;
  endsAt: Date;
  basePrice: number;
  status: SlotStatus;
  deletedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

const AvailabilitySlotSchema = new Schema<IAvailabilitySlotSchema>(
  {
    space: { type: Schema.Types.ObjectId, ref: "Space", required: true },
    startsAt: { type: Date, required: true },
    endsAt: { type: Date, required: true },
    basePrice: {
      type: Number,
      required: true,
      validate: { validator: (value: number) => value > 0, message: "basePrice must be positive" },
    },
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

AvailabilitySlotSchema.index({ space: 1, startsAt: 1 });
AvailabilitySlotSchema.index({ status: 1 });
AvailabilitySlotSchema.index({ deletedAt: 1 });

applySoftDelete(AvailabilitySlotSchema);

export const AvailabilitySlot =
  (mongoose.models.AvailabilitySlot as Model<IAvailabilitySlotSchema> | undefined) ??
  model<IAvailabilitySlotSchema>("AvailabilitySlot", AvailabilitySlotSchema);
