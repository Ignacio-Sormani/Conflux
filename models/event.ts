import mongoose, { Schema, model, Types, type Model } from "mongoose";
import { EventStatus } from "@/lib/enums";
import { applySoftDelete } from "@/lib/soft-delete";

interface IEventSchema {
  name: string;
  description?: string;
  user: Types.ObjectId;
  booking?: Types.ObjectId;
  date: Date;
  status: EventStatus;
  deletedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface IEvent {
  id: string;
  name: string;
  description?: string;
  user: {
    id: string;
    firstname: string;
    lastname: string;
    email: string;
  };
  booking?: {
    id: string;
  };
  date: Date;
  status: EventStatus;
  createdAt: Date;
  updatedAt: Date;
}

const EventSchema = new Schema<IEventSchema>(
  {
    name: { type: String, required: true },
    description: { type: String },
    user: { type: Schema.Types.ObjectId, ref: "User", required: true },
    booking: {
      type: Schema.Types.ObjectId,
      ref: "Booking",
    },
    date: { type: Date, required: true },
    status: {
      type: String,
      enum: Object.values(EventStatus),
      default: EventStatus.CREATED,
      required: true,
    },
    deletedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

EventSchema.index({ user: 1 });
EventSchema.index({ booking: 1 });
EventSchema.index({ status: 1 });
EventSchema.index({ date: 1 });
EventSchema.index({ deletedAt: 1 });
EventSchema.index({ createdAt: -1 });

applySoftDelete(EventSchema);

export const Event =
  (mongoose.models.Event as Model<IEventSchema> | undefined) ??
  model<IEventSchema>("Event", EventSchema);
