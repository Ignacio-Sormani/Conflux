import mongoose, { Schema, model, Types } from "mongoose";
import { applySoftDelete } from "@/lib/soft-delete";

// Plain interface for the schema shape
// Stores a snapshot of the service at booking time
interface IBookingServiceSchema {
  booking: Types.ObjectId;
  serviceName: string;
  price: number;
  deletedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

// Public interface for populated/sanitized data
export interface IBookingService {
  id: string;
  booking: {
    id: string;
  };
  serviceName: string;
  price: number;
  createdAt: Date;
  updatedAt: Date;
}

const BookingServiceSchema = new Schema<IBookingServiceSchema>(
  {
    booking: { type: Schema.Types.ObjectId, ref: "Booking", required: true },
    serviceName: { type: String, required: true },
    price: { type: Number, required: true, min: 0 },
    deletedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

BookingServiceSchema.index({ booking: 1 });
BookingServiceSchema.index({ deletedAt: 1 });

applySoftDelete(BookingServiceSchema);

export const BookingService =
  mongoose.models?.BookingService ||
  model<IBookingServiceSchema>("BookingService", BookingServiceSchema);
