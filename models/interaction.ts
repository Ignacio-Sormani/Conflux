import mongoose, { Schema, model, Types } from "mongoose";
import {
  InteractionType,
  InteractionStatus,
  ReportType,
} from "@/lib/enums";
import { applySoftDelete } from "@/lib/soft-delete";

// Plain interface for the schema shape
// Maps to InteraccionCliente (abstract) + Consulta + Reporte + Opinion
interface IInteractionSchema {
  user: Types.ObjectId;
  space: Types.ObjectId;
  content: string;
  status: InteractionStatus;
  type: InteractionType;
  // Consulta (QUERY) fields
  response?: string;
  responseDate?: Date;
  // Reporte (REPORT) fields
  reportType?: ReportType;
  resolution?: string;
  // Opinion (REVIEW) fields
  rating?: number;
  booking?: Types.ObjectId;
  deletedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

// Public interface for populated/sanitized data
export interface IInteraction {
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
  content: string;
  status: InteractionStatus;
  type: InteractionType;
  response?: string;
  responseDate?: Date;
  reportType?: ReportType;
  resolution?: string;
  rating?: number;
  booking?: {
    id: string;
  };
  createdAt: Date;
  updatedAt: Date;
}

const InteractionSchema = new Schema<IInteractionSchema>(
  {
    user: { type: Schema.Types.ObjectId, ref: "User", required: true },
    space: { type: Schema.Types.ObjectId, ref: "Space", required: true },
    content: { type: String, required: true },
    status: {
      type: String,
      enum: Object.values(InteractionStatus),
      default: InteractionStatus.OPEN,
      required: true,
    },
    type: {
      type: String,
      enum: Object.values(InteractionType),
      required: true,
    },
    // QUERY fields
    response: { type: String },
    responseDate: { type: Date },
    // REPORT fields
    reportType: { type: String, enum: Object.values(ReportType) },
    resolution: { type: String },
    // REVIEW fields
    rating: { type: Number, min: 1, max: 5 },
    booking: { type: Schema.Types.ObjectId, ref: "Booking" },
    deletedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

InteractionSchema.index({ user: 1 });
InteractionSchema.index({ space: 1 });
InteractionSchema.index({ type: 1 });
InteractionSchema.index({ status: 1 });
InteractionSchema.index({ deletedAt: 1 });
InteractionSchema.index({ createdAt: -1 });
// RF-015: One review per booking (partial unique index)
InteractionSchema.index(
  { booking: 1 },
  {
    unique: true,
    partialFilterExpression: { type: "REVIEW", deletedAt: null },
  }
);

applySoftDelete(InteractionSchema);

export const Interaction =
  mongoose.models?.Interaction ||
  model<IInteractionSchema>("Interaction", InteractionSchema);
