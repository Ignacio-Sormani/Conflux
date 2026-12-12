import mongoose, { Schema, model, Types, type Model } from "mongoose";
import { applySoftDelete } from "@/lib/soft-delete";

// Only approved payments are stored; the gateway keeps the rejected attempts.
// paymentMethod is the text the gateway reports, not an enum.
export interface IPaymentSchema {
  booking?: Types.ObjectId;
  subscription?: Types.ObjectId;
  amount: number;
  paymentMethod: string;
  reference: string;
  date: Date;
  deletedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

const PaymentSchema = new Schema<IPaymentSchema>(
  {
    booking: { type: Schema.Types.ObjectId, ref: "Booking" },
    subscription: { type: Schema.Types.ObjectId, ref: "Subscription" },
    amount: { type: Number, required: true, min: 0 },
    paymentMethod: { type: String, required: true },
    reference: { type: String, required: true, unique: true },
    date: { type: Date, required: true },
    deletedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

PaymentSchema.pre("validate", function () {
  if (Boolean(this.booking) === Boolean(this.subscription)) {
    this.invalidate("booking", "A payment belongs to a booking or to a subscription, never both");
  }
});

PaymentSchema.index(
  { booking: 1 },
  { unique: true, partialFilterExpression: { booking: { $exists: true } } }
);
PaymentSchema.index({ subscription: 1 });
PaymentSchema.index({ deletedAt: 1 });

applySoftDelete(PaymentSchema);

export const Payment =
  (mongoose.models.Payment as Model<IPaymentSchema> | undefined) ??
  model<IPaymentSchema>("Payment", PaymentSchema);
