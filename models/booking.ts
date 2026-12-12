import mongoose, { Schema, model, Types, type Model } from "mongoose";
import { BookingStatus } from "@/lib/enums";
import { applySoftDelete } from "@/lib/soft-delete";

// Amounts are stored as they were at booking time and never recalculated.
export interface IBookingSchema {
  client: Types.ObjectId;
  slot: Types.ObjectId;
  status: BookingStatus;
  spacePrice: number;
  totalAmount: number;
  commission: number;
  paymentDueAt: Date;
  confirmedAt?: Date;
  deletedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

const BookingSchema = new Schema<IBookingSchema>(
  {
    client: { type: Schema.Types.ObjectId, ref: "User", required: true },
    slot: {
      type: Schema.Types.ObjectId,
      ref: "AvailabilitySlot",
      required: true,
    },
    status: {
      type: String,
      enum: Object.values(BookingStatus),
      default: BookingStatus.PENDING_PAYMENT,
      required: true,
    },
    spacePrice: { type: Number, required: true, min: 0 },
    totalAmount: { type: Number, required: true, min: 0 },
    commission: { type: Number, required: true, min: 0 },
    paymentDueAt: { type: Date, required: true },
    confirmedAt: { type: Date },
    deletedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

BookingSchema.index({ client: 1, createdAt: -1 });
BookingSchema.index({ slot: 1 });
BookingSchema.index({ status: 1, paymentDueAt: 1 });
BookingSchema.index({ deletedAt: 1 });

applySoftDelete(BookingSchema);

export const Booking =
  (mongoose.models.Booking as Model<IBookingSchema> | undefined) ??
  model<IBookingSchema>("Booking", BookingSchema);
