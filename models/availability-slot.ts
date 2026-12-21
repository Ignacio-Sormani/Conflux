import mongoose, { Schema, model, Types, type ClientSession, type HydratedDocument, type Model } from "mongoose";
import { earliestBookableStart, isSlotAvailable } from "@/lib/availability";
import { SlotStatus } from "@/lib/enums";
import { applySoftDelete } from "@/lib/soft-delete";

export interface IAvailabilitySlotSchema {
  space: Types.ObjectId;
  startsAt: Date;
  endsAt: Date;
  basePrice: number;
  status: SlotStatus;
  deletedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

// The methods that change the slot return whether the change was applied.
export interface IAvailabilitySlotMethods {
  isAvailable(): boolean;
  block(session: ClientSession): Promise<boolean>;
  reserve(): Promise<boolean>;
  release(): Promise<boolean>;
  expire(): Promise<boolean>;
  softDelete(): Promise<boolean>;
}

export type AvailabilitySlotDocument = HydratedDocument<IAvailabilitySlotSchema, IAvailabilitySlotMethods>;
type AvailabilitySlotModel = Model<IAvailabilitySlotSchema, object, IAvailabilitySlotMethods>;

const AvailabilitySlotSchema = new Schema<IAvailabilitySlotSchema, AvailabilitySlotModel, IAvailabilitySlotMethods>(
  {
    space: { type: Schema.Types.ObjectId, ref: "Space", required: true },
    startsAt: { type: Date, required: true },
    endsAt: { type: Date, required: true },
    basePrice: {
      type: Number,
      required: true,
      validate: { validator: (value: number) => value > 0, message: "basePrice must be positive" },
    },
    status: {
      type: String,
      enum: Object.values(SlotStatus),
      default: SlotStatus.AVAILABLE,
      required: true,
    },
    deletedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

AvailabilitySlotSchema.index({ space: 1, startsAt: 1 });
AvailabilitySlotSchema.index({ status: 1 });
AvailabilitySlotSchema.index({ deletedAt: 1 });

applySoftDelete(AvailabilitySlotSchema);

// estaDisponible
AvailabilitySlotSchema.methods.isAvailable = function () {
  return isSlotAvailable(this);
};

// Each change is a conditional update instead of a save: it only applies if the
// stored slot is still in the expected status, so two clients never book the same slot.

// bloquear
AvailabilitySlotSchema.methods.block = async function (session) {
  const result = await AvailabilitySlot.updateOne(
    { _id: this._id, status: SlotStatus.AVAILABLE, startsAt: { $gt: earliestBookableStart() } },
    { status: SlotStatus.BLOCKED },
    { session }
  );
  return result.modifiedCount === 1;
};

// reservar
AvailabilitySlotSchema.methods.reserve = async function () {
  const result = await AvailabilitySlot.updateOne(
    { _id: this._id, status: SlotStatus.BLOCKED },
    { status: SlotStatus.RESERVED }
  );
  return result.modifiedCount === 1;
};

// liberar: a slot released within its last 24 hours can no longer be booked, so it expires.
AvailabilitySlotSchema.methods.release = async function () {
  const result = await AvailabilitySlot.updateOne(
    { _id: this._id, status: { $in: [SlotStatus.BLOCKED, SlotStatus.RESERVED] } },
    { status: this.startsAt > earliestBookableStart() ? SlotStatus.AVAILABLE : SlotStatus.EXPIRED }
  );
  return result.modifiedCount === 1;
};

// vencer
AvailabilitySlotSchema.methods.expire = async function () {
  const result = await AvailabilitySlot.updateOne(
    { _id: this._id, status: SlotStatus.AVAILABLE, startsAt: { $lte: earliestBookableStart() } },
    { status: SlotStatus.EXPIRED }
  );
  return result.modifiedCount === 1;
};

// eliminar
AvailabilitySlotSchema.methods.softDelete = async function () {
  const result = await AvailabilitySlot.updateOne(
    { _id: this._id, status: SlotStatus.AVAILABLE, startsAt: { $gt: earliestBookableStart() } },
    { deletedAt: new Date() }
  );
  return result.modifiedCount === 1;
};

export const AvailabilitySlot =
  (mongoose.models.AvailabilitySlot as AvailabilitySlotModel | undefined) ??
  model<IAvailabilitySlotSchema, AvailabilitySlotModel>("AvailabilitySlot", AvailabilitySlotSchema);
