import mongoose, { Schema, model, Types } from "mongoose";
import { BookingStatus } from "@/lib/enums";
import { applySoftDelete } from "@/lib/soft-delete";

// Plain interface for the schema shape
interface IBookingSchema {
  user: Types.ObjectId;
  space: Types.ObjectId;
  slot: Types.ObjectId;
  status: BookingStatus;
  totalAmount: number;
  commission: number;
  services: Types.ObjectId[];
  approvalRequest?: Types.ObjectId;
  budget?: Types.ObjectId;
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
  slot: {
    id: string;
    date: Date;
    startTime: string;
    endTime: string;
  };
  status: BookingStatus;
  totalAmount: number;
  commission: number;
  services: {
    id: string;
    name: string;
    price: number;
  }[];
  approvalRequest?: {
    id: string;
  };
  budget?: {
    id: string;
  };
  createdAt: Date;
  updatedAt: Date;
}

const BookingSchema = new Schema<IBookingSchema>(
  {
    user: { type: Schema.Types.ObjectId, ref: "User", required: true },
    space: { type: Schema.Types.ObjectId, ref: "Space", required: true },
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
    totalAmount: { type: Number, default: 0, min: 0 },
    commission: { type: Number, default: 0, min: 0 },
    services: [{ type: Schema.Types.ObjectId, ref: "ServiceComponent" }],
    approvalRequest: { type: Schema.Types.ObjectId, ref: "Request" },
    budget: { type: Schema.Types.ObjectId, ref: "Budget" },
    deletedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

BookingSchema.index({ user: 1 });
BookingSchema.index({ space: 1 });
BookingSchema.index({ slot: 1 });
BookingSchema.index({ status: 1 });
BookingSchema.index({ deletedAt: 1 });
BookingSchema.index({ createdAt: -1 });

applySoftDelete(BookingSchema);

export const Booking =
  mongoose.models?.Booking || model<IBookingSchema>("Booking", BookingSchema);
