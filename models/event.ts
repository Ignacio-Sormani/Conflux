import mongoose, { Schema, model, Types, type Model } from "mongoose";
import { EventStatus } from "@/lib/enums";
import { applySoftDelete } from "@/lib/soft-delete";

// While a booking is linked, date and place come from its slot and space.
export interface IEventSchema {
  client: Types.ObjectId;
  booking?: Types.ObjectId;
  name: string;
  description?: string;
  date: Date;
  maxCapacity: number;
  place?: string;
  pageText?: string;
  status: EventStatus;
  deletedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

const EventSchema = new Schema<IEventSchema>(
  {
    client: { type: Schema.Types.ObjectId, ref: "User", required: true },
    booking: { type: Schema.Types.ObjectId, ref: "Booking" },
    name: { type: String, required: true },
    description: { type: String },
    date: { type: Date, required: true },
    maxCapacity: { type: Number, required: true, min: 1 },
    place: { type: String },
    pageText: { type: String },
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

EventSchema.index(
  { booking: 1 },
  { unique: true, partialFilterExpression: { booking: { $exists: true } } }
);
EventSchema.index({ client: 1, status: 1 });
EventSchema.index({ status: 1, date: 1 });
EventSchema.index({ deletedAt: 1 });

applySoftDelete(EventSchema);

export const Event =
  (mongoose.models.Event as Model<IEventSchema> | undefined) ??
  model<IEventSchema>("Event", EventSchema);
