import mongoose, { Schema, model, Types, type Model } from "mongoose";
import { EscalationReason, SupportQueryStatus } from "@/lib/enums";
import { applyPublisher, type IPublisherMethods } from "@/lib/notifications/publisher";
import { applySoftDelete } from "@/lib/soft-delete";

// The escalation, its resolution and the client's rating live in the query
// itself: there is no separate support case.
export interface ISupportQuerySchema {
  client: Types.ObjectId;
  booking?: Types.ObjectId;
  superadmin?: Types.ObjectId;
  number: number;
  subject: string;
  status: SupportQueryStatus;
  escalationReason?: EscalationReason;
  escalatedAt?: Date;
  resolution?: string;
  resolvedAt?: Date;
  closedByClient: boolean;
  score?: number;
  ratingComment?: string;
  deletedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

type SupportQueryModel = Model<ISupportQuerySchema, object, IPublisherMethods>;

const SupportQuerySchema = new Schema<ISupportQuerySchema, SupportQueryModel, IPublisherMethods>(
  {
    client: { type: Schema.Types.ObjectId, ref: "User", required: true },
    booking: { type: Schema.Types.ObjectId, ref: "Booking" },
    superadmin: { type: Schema.Types.ObjectId, ref: "User" },
    number: { type: Number, required: true, unique: true },
    subject: { type: String, required: true },
    status: {
      type: String,
      enum: Object.values(SupportQueryStatus),
      default: SupportQueryStatus.OPEN,
      required: true,
    },
    escalationReason: {
      type: String,
      enum: Object.values(EscalationReason),
    },
    escalatedAt: { type: Date },
    resolution: { type: String },
    resolvedAt: { type: Date },
    closedByClient: { type: Boolean, default: false },
    score: { type: Number, min: 1, max: 5 },
    ratingComment: { type: String },
    deletedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

SupportQuerySchema.index({ client: 1, status: 1 });
SupportQuerySchema.index({ status: 1, escalatedAt: 1 });
SupportQuerySchema.index({ deletedAt: 1 });

applySoftDelete(SupportQuerySchema);
applyPublisher(SupportQuerySchema);

export const SupportQuery =
  (mongoose.models.SupportQuery as SupportQueryModel | undefined) ??
  model<ISupportQuerySchema, SupportQueryModel>("SupportQuery", SupportQuerySchema);
