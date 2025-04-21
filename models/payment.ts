import mongoose, { Schema, model, Document, Types } from "mongoose";
import { PaymentStatus } from "@/lib/enums";
import { IBooking } from "@/models";

export interface PaymentDocument extends Document {
  booking: Types.ObjectId;
  transactionId: string;
  paymentMethod: string;
  amount: number;
  paymentStatus: PaymentStatus;
  createdAt: Date;
  updatedAt: Date;
}

export interface IPayment {
  id: string;
  booking: IBooking;
  transactionId: string;
  paymentMethod: string;
  amount: number;
  paymentStatus: PaymentStatus;
  createdAt: Date;
  updatedAt: Date;
}

const PaymentSchema = new Schema<PaymentDocument>(
  {
    booking: { type: Schema.Types.ObjectId, ref: "Booking", required: true },
    transactionId: { type: String, required: true },
    paymentMethod: { type: String, default: "MercadoPago", required: true },
    amount: { type: Number, required: true },
    paymentStatus: {
      type: String,
      enum: Object.values(PaymentStatus),
      default: PaymentStatus.PENDING,
      required: true,
    },
  },
  { timestamps: true }
);

export const Payment =
  mongoose.models?.Payment || model<PaymentDocument>("Payment", PaymentSchema);
