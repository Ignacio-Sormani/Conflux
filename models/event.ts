import mongoose, { Schema, model, Document, Types } from "mongoose";
import { EventStatus } from "@/lib/enums";
import { ISpace, IUser } from "@/models";

export interface EventDocument extends Document {
  name: string;
  description?: string;
  eventDate: Date;
  location: string;
  space: Types.ObjectId;
  status: EventStatus;
  guestList?: Types.ObjectId[];
  createdAt: Date;
  updatedAt: Date;
}

export interface IEvent {
  id: string;
  name: string;
  description?: string;
  eventDate: Date;
  location: string;
  space: ISpace;
  status: EventStatus;
  guestList?: IUser[];
  createdAt: Date;
  updatedAt: Date;
}

const EventSchema = new Schema<EventDocument>(
  {
    name: { type: String, required: true },
    description: { type: String },
    eventDate: { type: Date, required: true },
    location: { type: String, required: true },
    space: {
      type: Schema.Types.ObjectId,
      ref: "Space",
      required: true,
    },
    status: {
      type: String,
      enum: Object.values(EventStatus),
      default: EventStatus.PLANNING,
      required: true,
    },
    guestList: [{ type: Schema.Types.ObjectId, ref: "User", default: [] }],
  },
  { timestamps: true }
);

export const Event =
  mongoose.models?.Event || model<EventDocument>("Event", EventSchema);
