import mongoose, { Schema, model, Types } from "mongoose";
import { BookingStatus } from "@/lib/enums";
import { applySoftDelete } from "@/lib/soft-delete";

// Plain interface for the schema shape
interface IBookingSchema {
  user: Types.ObjectId;
  space: Types.ObjectId;
  event?: Types.ObjectId;
  status: BookingStatus;
  confirmedStartTime?: Date;
  confirmedEndTime?: Date;
  totalPrice: number;
  deletedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

// Public interface for populated/sanitized booking data
export interface IBooking {
  id: string;
  user: {
    id: string;
    firstname: string;
    lastname: string;
    email: string;
  };
  space: {
    id: string;
    name: string;
  };
  event?: {
    id: string;
    name: string;
  };
  status: BookingStatus;
  confirmedStartTime?: Date;
  confirmedEndTime?: Date;
  totalPrice: number;
  createdAt: Date;
  updatedAt: Date;
}

const BookingSchema = new Schema<IBookingSchema>(
  {
    user: { type: Schema.Types.ObjectId, ref: "User", required: true },
    space: { type: Schema.Types.ObjectId, ref: "Space", required: true },
    event: { type: Schema.Types.ObjectId, ref: "Event" },
    status: {
      type: String,
      enum: Object.values(BookingStatus),
      default: BookingStatus.REQUESTED,
      required: true,
    },
    confirmedStartTime: { type: Date },
    confirmedEndTime: { type: Date },
    totalPrice: { type: Number, default: 0, min: 0 },
    deletedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

BookingSchema.index({ user: 1 });
BookingSchema.index({ space: 1 });
BookingSchema.index({ status: 1 });
BookingSchema.index({ deletedAt: 1 });
BookingSchema.index({ confirmedStartTime: 1 });
BookingSchema.index({ createdAt: -1 });

applySoftDelete(BookingSchema);

export const Booking =
  mongoose.models?.Booking || model<IBookingSchema>("Booking", BookingSchema);
