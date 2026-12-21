import mongoose, { Schema, model, Types, type HydratedDocument, type Model } from "mongoose";
import { BookingStatus } from "@/lib/enums";
import { applyPublisher, type IPublisherMethods } from "@/lib/notifications/publisher";
import { applySoftDelete } from "@/lib/soft-delete";
import { bookingState, currentBookingStatus, slotOf, type BookingState } from "@/lib/state/booking-state";

// Amounts are stored as they were at booking time and never recalculated.
export interface IBookingSchema {
  client: Types.ObjectId;
  slot: Types.ObjectId;
  status: BookingStatus;
  spacePrice: number;
  totalAmount: number;
  commission: number;
  paymentDueAt: Date;
  confirmedAt?: Date;
  deletedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

// The booking is the context of its lifecycle: each operation is delegated to
// the state that matches its status.
export interface IBookingMethods extends IPublisherMethods {
  confirm(): void;
  cancel(): void;
  cancelOutOfTerm(): void;
  expire(): void;
  complete(): void;
  canBeCancelled(): boolean;
  acceptsPayment(): boolean;
  acceptsRating(): boolean;
  changeState(state: BookingState): void;
}

type BookingModel = Model<IBookingSchema, object, IBookingMethods>;

export type BookingDocument = HydratedDocument<IBookingSchema, IBookingMethods>;

const BookingSchema = new Schema<IBookingSchema, BookingModel, IBookingMethods>(
  {
    client: { type: Schema.Types.ObjectId, ref: "User", required: true },
    slot: {
      type: Schema.Types.ObjectId,
      ref: "AvailabilitySlot",
      required: true,
    },
    status: {
      type: String,
      enum: Object.values(BookingStatus),
      default: BookingStatus.PENDING_PAYMENT,
      required: true,
    },
    spacePrice: { type: Number, required: true, min: 0 },
    totalAmount: { type: Number, required: true, min: 0 },
    commission: { type: Number, required: true, min: 0 },
    paymentDueAt: { type: Date, required: true },
    confirmedAt: { type: Date },
    deletedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

BookingSchema.methods.confirm = function () {
  bookingState(this.status).confirm(this);
};
BookingSchema.methods.cancel = function () {
  bookingState(this.status).cancel(this);
};
BookingSchema.methods.cancelOutOfTerm = function () {
  bookingState(this.status).cancelOutOfTerm(this);
};
BookingSchema.methods.expire = function () {
  bookingState(this.status).expire(this);
};
BookingSchema.methods.complete = function () {
  bookingState(this.status).complete(this);
};
BookingSchema.methods.canBeCancelled = function () {
  return bookingState(this.status).canBeCancelled(this);
};
// admitePago: by the status as of now, so it needs the slot loaded.
BookingSchema.methods.acceptsPayment = function () {
  return bookingState(currentBookingStatus(this, slotOf(this))).acceptsPayment();
};
// admiteCalificacion
BookingSchema.methods.acceptsRating = function () {
  return bookingState(currentBookingStatus(this, slotOf(this))).acceptsRating();
};
BookingSchema.methods.changeState = function (state: BookingState) {
  this.status = state.status;
};

BookingSchema.index({ client: 1, createdAt: -1 });
BookingSchema.index({ slot: 1 });
BookingSchema.index({ status: 1, paymentDueAt: 1 });
BookingSchema.index({ deletedAt: 1 });

applySoftDelete(BookingSchema);
applyPublisher(BookingSchema);

export const Booking =
  (mongoose.models.Booking as BookingModel | undefined) ??
  model<IBookingSchema, BookingModel>("Booking", BookingSchema);
