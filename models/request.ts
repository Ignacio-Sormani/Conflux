import mongoose, { Schema, model, Types } from "mongoose";
import { RequestType, RequestStatus } from "@/lib/enums";
import { applySoftDelete } from "@/lib/soft-delete";

// Plain interface for the schema shape
interface IRequestSchema {
  user: Types.ObjectId;
  space: Types.ObjectId;
  availabilitySlot?: Types.ObjectId;
  services: Types.ObjectId[];
  requestType: RequestType;
  status: RequestStatus;
  message: string;
  response?: string;
  desiredDate?: Date;
  requirementsDescription?: string;
  deletedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

// Public interface for populated/sanitized request data
export interface IRequest {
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
  availabilitySlot?: {
    id: string;
    date: Date;
    startTime: string;
    endTime: string;
  };
  services: {
    id: string;
    name: string;
    price: number;
  }[];
  requestType: RequestType;
  status: RequestStatus;
  message: string;
  response?: string;
  desiredDate?: Date;
  requirementsDescription?: string;
  createdAt: Date;
  updatedAt: Date;
}

const RequestSchema = new Schema<IRequestSchema>(
  {
    user: { type: Schema.Types.ObjectId, ref: "User", required: true },
    space: { type: Schema.Types.ObjectId, ref: "Space", required: true },
    availabilitySlot: { type: Schema.Types.ObjectId, ref: "AvailabilitySlot" },
    services: [{ type: Schema.Types.ObjectId, ref: "ServiceComponent" }],
    requestType: {
      type: String,
      enum: Object.values(RequestType),
      required: true,
    },
    status: {
      type: String,
      enum: Object.values(RequestStatus),
      default: RequestStatus.PENDING,
      required: true,
    },
    message: { type: String, required: true },
    response: { type: String },
    desiredDate: { type: Date },
    requirementsDescription: { type: String },
    deletedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

RequestSchema.index({ user: 1 });
RequestSchema.index({ space: 1 });
RequestSchema.index({ status: 1 });
RequestSchema.index({ requestType: 1 });
RequestSchema.index({ availabilitySlot: 1 });
RequestSchema.index({ deletedAt: 1 });
RequestSchema.index({ createdAt: -1 });

applySoftDelete(RequestSchema);

export const Request =
  mongoose.models?.Request || model<IRequestSchema>("Request", RequestSchema);
