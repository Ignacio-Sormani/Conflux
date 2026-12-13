import mongoose, { Schema, model, Types, type HydratedDocument, type Model } from "mongoose";
import { EventStatus } from "@/lib/enums";
import { applySoftDelete } from "@/lib/soft-delete";
import { eventState, type EventState } from "@/lib/state/event-state";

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

// The event is the context of its lifecycle: each operation is delegated to
// the state that matches its status.
export interface IEventMethods {
  confirm(): void;
  cancel(): void;
  expire(): void;
  finalize(): void;
  acceptsLinking(): boolean;
  acceptsMailings(): boolean;
  changeState(state: EventState): void;
}

type EventModel = Model<IEventSchema, object, IEventMethods>;

export type EventDocument = HydratedDocument<IEventSchema, IEventMethods>;

const EventSchema = new Schema<IEventSchema, EventModel, IEventMethods>(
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

EventSchema.methods.confirm = function () {
  eventState(this.status).confirm(this);
};
EventSchema.methods.cancel = function () {
  eventState(this.status).cancel(this);
};
EventSchema.methods.expire = function () {
  eventState(this.status).expire(this);
};
EventSchema.methods.finalize = function () {
  eventState(this.status).finalize(this);
};
EventSchema.methods.acceptsLinking = function () {
  return eventState(this.status).acceptsLinking();
};
EventSchema.methods.acceptsMailings = function () {
  return eventState(this.status).acceptsMailings();
};
EventSchema.methods.changeState = function (state: EventState) {
  this.status = state.status;
};

EventSchema.index(
  { booking: 1 },
  { unique: true, partialFilterExpression: { booking: { $exists: true } } }
);
EventSchema.index({ client: 1, status: 1 });
EventSchema.index({ status: 1, date: 1 });
EventSchema.index({ deletedAt: 1 });

applySoftDelete(EventSchema);

export const Event =
  (mongoose.models.Event as EventModel | undefined) ??
  model<IEventSchema, EventModel>("Event", EventSchema);
