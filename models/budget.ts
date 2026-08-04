import mongoose, { Schema, model, Types } from "mongoose";
import { BudgetStatus } from "@/lib/enums";
import { applySoftDelete } from "@/lib/soft-delete";

// Plain interface for the schema shape
interface IBudgetSchema {
  request: Types.ObjectId;
  user: Types.ObjectId;
  space: Types.ObjectId;
  availabilitySlot?: Types.ObjectId;
  totalAmount: number;
  detail: string;
  status: BudgetStatus;
  booking?: Types.ObjectId;
  issuedAt: Date;
  expiresAt: Date;
  deletedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

// Public interface for populated/sanitized budget data
export interface IBudget {
  id: string;
  request: {
    id: string;
  };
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
  availabilitySlot?: {
    id: string;
    date: Date;
    startTime: string;
    endTime: string;
  };
  totalAmount: number;
  detail: string;
  status: BudgetStatus;
  booking?: {
    id: string;
  };
  issuedAt: Date;
  expiresAt: Date;
  createdAt: Date;
  updatedAt: Date;
}

const BudgetSchema = new Schema<IBudgetSchema>(
  {
    request: {
      type: Schema.Types.ObjectId,
      ref: "Request",
      required: true,
    },
    user: { type: Schema.Types.ObjectId, ref: "User", required: true },
    space: { type: Schema.Types.ObjectId, ref: "Space", required: true },
    availabilitySlot: { type: Schema.Types.ObjectId, ref: "AvailabilitySlot" },
    totalAmount: { type: Number, required: true, min: 0 },
    detail: { type: String, required: true },
    status: {
      type: String,
      enum: Object.values(BudgetStatus),
      default: BudgetStatus.ISSUED,
      required: true,
    },
    booking: { type: Schema.Types.ObjectId, ref: "Booking" },
    issuedAt: { type: Date, required: true, default: Date.now },
    expiresAt: { type: Date, required: true },
    deletedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

BudgetSchema.index({ request: 1 });
BudgetSchema.index({ user: 1 });
BudgetSchema.index({ space: 1 });
BudgetSchema.index({ status: 1 });
BudgetSchema.index({ expiresAt: 1 });
BudgetSchema.index({ deletedAt: 1 });
BudgetSchema.index({ createdAt: -1 });

applySoftDelete(BudgetSchema);

export const Budget =
  mongoose.models?.Budget || model<IBudgetSchema>("Budget", BudgetSchema);
