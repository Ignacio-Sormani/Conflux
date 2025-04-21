import mongoose, { Schema, model, Document, Types } from "mongoose";
import { RequestType, RequestStatus } from "@/lib/enums";
import { IUser, IEvent, ISpace } from "@/models";

export interface RequestDocument extends Document {
  user: Types.ObjectId;
  event?: Types.ObjectId;
  space?: Types.ObjectId;
  requestType: RequestType;
  status: RequestStatus;
  message: string;
  response?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface IRequest {
  id: string;
  user: IUser;
  event?: IEvent;
  space?: ISpace;
  requestType: RequestType;
  status: RequestStatus;
  message: string;
  response?: string;
  createdAt: Date;
  updatedAt: Date;
}

const RequestSchema = new Schema<RequestDocument>(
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
  },
  { timestamps: true }
);

export const Request =
  mongoose.models?.Request || model<RequestDocument>("Request", RequestSchema);
