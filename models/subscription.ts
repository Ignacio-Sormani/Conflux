import mongoose, { Schema, model, Types, type Model } from "mongoose";
import { SubscriptionPlan, SubscriptionStatus } from "@/lib/enums";
import { applySoftDelete } from "@/lib/soft-delete";

// The price comes from the plan, and what was charged from each payment.
export interface ISubscriptionSchema {
  client: Types.ObjectId;
  plan: SubscriptionPlan;
  startDate: Date;
  endDate: Date;
  cancellationDate?: Date;
  status: SubscriptionStatus;
  deletedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

const SubscriptionSchema = new Schema<ISubscriptionSchema>(
  {
    client: { type: Schema.Types.ObjectId, ref: "User", required: true },
    plan: {
      type: String,
      enum: Object.values(SubscriptionPlan),
      required: true,
    },
    startDate: { type: Date, required: true },
    endDate: { type: Date, required: true },
    cancellationDate: { type: Date },
    status: {
      type: String,
      enum: Object.values(SubscriptionStatus),
      default: SubscriptionStatus.ACTIVE,
      required: true,
    },
    deletedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

SubscriptionSchema.index({ client: 1, status: 1 });
SubscriptionSchema.index({ status: 1, endDate: 1 });
SubscriptionSchema.index({ deletedAt: 1 });

applySoftDelete(SubscriptionSchema);

export const Subscription =
  (mongoose.models.Subscription as Model<ISubscriptionSchema> | undefined) ??
  model<ISubscriptionSchema>("Subscription", SubscriptionSchema);
