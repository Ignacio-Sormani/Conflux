import mongoose, { Schema, model, Types } from "mongoose";
import { PaymentStatus } from "@/lib/enums";
import { applySoftDelete } from "@/lib/soft-delete";

// Plain interface for the schema shape
interface IPaymentSchema {
  booking: Types.ObjectId;
  transactionId: string;
  paymentMethod: string;
  amount: number;
  paymentStatus: PaymentStatus;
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
  transactionId: string;
  paymentMethod: string;
  amount: number;
  paymentStatus: PaymentStatus;
  createdAt: Date;
  updatedAt: Date;
}

const PaymentSchema = new Schema<IPaymentSchema>(
  {
    booking: { type: Schema.Types.ObjectId, ref: "Booking", required: true },
    transactionId: { type: String, required: true, unique: true },
    paymentMethod: { type: String, default: "MercadoPago", required: true },
    amount: { type: Number, required: true, min: 0 },
    paymentStatus: {
      type: String,
      enum: Object.values(PaymentStatus),
      default: PaymentStatus.PENDING,
      required: true,
    },
    deletedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

// Indexes on frequently queried fields
PaymentSchema.index({ booking: 1 });
PaymentSchema.index({ transactionId: 1 });
PaymentSchema.index({ paymentStatus: 1 });
PaymentSchema.index({ deletedAt: 1 });
PaymentSchema.index({ createdAt: -1 });

applySoftDelete(PaymentSchema);

export const Payment =
  mongoose.models?.Payment || model<IPaymentSchema>("Payment", PaymentSchema);
