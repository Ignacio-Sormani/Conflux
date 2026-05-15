import mongoose, { Schema, model, Types } from "mongoose";
import { RequestType, RequestStatus } from "@/lib/enums";
import { applySoftDelete } from "@/lib/soft-delete";

// Plain interface for the schema shape
interface IRequestSchema {
  user: Types.ObjectId;
  event?: Types.ObjectId;
  space?: Types.ObjectId;
  requestType: RequestType;
  status: RequestStatus;
  message: string;
  response?: string;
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
  event?: {
    id: string;
    name: string;
  };
  space?: {
    id: string;
    name: string;
  };
  requestType: RequestType;
  status: RequestStatus;
  message: string;
  response?: string;
  createdAt: Date;
  updatedAt: Date;
}

const RequestSchema = new Schema<IRequestSchema>(
  {
    user: { type: Schema.Types.ObjectId, ref: "User", required: true },
    event: { type: Schema.Types.ObjectId, ref: "Event" },
    space: { type: Schema.Types.ObjectId, ref: "Space" },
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
    deletedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

// Indexes on frequently queried fields
RequestSchema.index({ user: 1 });
RequestSchema.index({ status: 1 });
RequestSchema.index({ requestType: 1 });
RequestSchema.index({ deletedAt: 1 });
RequestSchema.index({ createdAt: -1 });

applySoftDelete(RequestSchema);

export const Request =
  mongoose.models?.Request || model<IRequestSchema>("Request", RequestSchema);
