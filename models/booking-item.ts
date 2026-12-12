import mongoose, { Schema, model, Types, type Model } from "mongoose";
import { applySoftDelete } from "@/lib/soft-delete";

// The price is the final one at booking time, so later catalog changes do not
// alter the booking.
export interface IBookingItemSchema {
  booking: Types.ObjectId;
  component: Types.ObjectId;
  price: number;
  deletedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

const BookingItemSchema = new Schema<IBookingItemSchema>(
  {
    booking: { type: Schema.Types.ObjectId, ref: "Booking", required: true },
    component: {
      type: Schema.Types.ObjectId,
      ref: "ServiceComponent",
      required: true,
    },
    price: { type: Number, required: true, min: 0 },
    deletedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

BookingItemSchema.index({ booking: 1 });
BookingItemSchema.index({ deletedAt: 1 });

applySoftDelete(BookingItemSchema);

export const BookingItem =
  (mongoose.models.BookingItem as Model<IBookingItemSchema> | undefined) ??
  model<IBookingItemSchema>("BookingItem", BookingItemSchema);
