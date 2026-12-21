import mongoose, { Schema, model, Types, type HydratedDocument, type Model } from "mongoose";
import { DAY_MS } from "@/lib/argentina-time";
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
  acceptsConfirmation(confirmed: number): boolean;
  availablePlaces(confirmed: number): number;
  acceptsCheckIn(date: Date): boolean;
  changeState(state: EventState): void;
  linkBooking(booking: Types.ObjectId, place: string, date: Date): void;
  unlinkBooking(): void;
  adjustMaxCapacity(spaceCapacity: number): void;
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

// confirmar
EventSchema.methods.confirm = function () {
  eventState(this.status).confirm(this);
};
// cancelar
EventSchema.methods.cancel = function () {
  eventState(this.status).cancel(this);
};
// vencer
EventSchema.methods.expire = function () {
  eventState(this.status).expire(this);
};
// finalizar
EventSchema.methods.finalize = function () {
  eventState(this.status).finalize(this);
};
// admiteVinculacion
EventSchema.methods.acceptsLinking = function () {
  return eventState(this.status).acceptsLinking();
};
// admiteConvocatoria
EventSchema.methods.acceptsMailings = function () {
  return eventState(this.status).acceptsMailings();
};
// admiteConfirmacion: confirmed and checked-in guests take a place; adding guests above it is allowed.
EventSchema.methods.acceptsConfirmation = function (confirmed: number) {
  return confirmed < this.maxCapacity;
};
// calcularLugaresDisponibles: guests added above the capacity do not make it negative.
EventSchema.methods.availablePlaces = function (confirmed: number) {
  return Math.max(0, this.maxCapacity - confirmed);
};
// admiteAcreditacion: from 24 hours before the start, which also closes the guest list.
EventSchema.methods.acceptsCheckIn = function (date: Date) {
  return this.status === EventStatus.CONFIRMED && date.getTime() >= this.date.getTime() - DAY_MS;
};
// cambiarEstado
EventSchema.methods.changeState = function (state: EventState) {
  this.status = state.status;
};
// vincularReserva
EventSchema.methods.linkBooking = function (booking: Types.ObjectId, place: string, date: Date) {
  this.booking = booking;
  this.place = place;
  this.date = date;
};
// desvincularReserva
EventSchema.methods.unlinkBooking = function () {
  this.booking = undefined;
};
// ajustarCapacidadMaxima
EventSchema.methods.adjustMaxCapacity = function (spaceCapacity: number) {
  this.maxCapacity = Math.min(this.maxCapacity, spaceCapacity);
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
