import mongoose, { Schema, model, Types } from "mongoose";
import { PaymentStatus, PaymentMethod } from "@/lib/enums";
import { applySoftDelete } from "@/lib/soft-delete";

// Plain interface for the schema shape
interface IPaymentSchema {
  booking: Types.ObjectId;
  reference: string;
  paymentMethod: PaymentMethod;
  amount: number;
  paymentStatus: PaymentStatus;
  paymentDate?: Date;
  deletedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

// Public interface for populated/sanitized payment data
export interface IPayment {
  id: string;
  booking: {
    id: string;
  };
  reference: string;
  paymentMethod: PaymentMethod;
  amount: number;
  paymentStatus: PaymentStatus;
  paymentDate?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const PaymentSchema = new Schema<IPaymentSchema>(
  {
    booking: { type: Schema.Types.ObjectId, ref: "Booking", required: true },
    reference: { type: String, required: true, unique: true },
    paymentMethod: {
      type: String,
      enum: Object.values(PaymentMethod),
      required: true,
    },
    amount: { type: Number, required: true, min: 0 },
    paymentStatus: {
      type: String,
      enum: Object.values(PaymentStatus),
      default: PaymentStatus.PENDING,
      required: true,
    },
    paymentDate: { type: Date },
    deletedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

PaymentSchema.index({ booking: 1 });
PaymentSchema.index({ paymentStatus: 1 });
PaymentSchema.index({ deletedAt: 1 });
PaymentSchema.index({ createdAt: -1 });

applySoftDelete(PaymentSchema);

export const Payment =
  mongoose.models?.Payment || model<IPaymentSchema>("Payment", PaymentSchema);
