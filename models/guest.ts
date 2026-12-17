import mongoose, { Schema, model, Types, type HydratedDocument, type Model } from "mongoose";
import { GuestResponse, InvitationStatus } from "@/lib/enums";
import { applyPublisher, type IPublisherMethods } from "@/lib/notifications/publisher";
import { applySoftDelete } from "@/lib/soft-delete";
import { EMAIL_MATCH } from "@/lib/email-match";

// Removing a guest voids the invitation instead of deleting it.
export interface IGuestSchema {
  event: Types.ObjectId;
  firstname: string;
  lastname: string;
  email?: string;
  phone?: string;
  description?: string;
  code?: string;
  status: InvitationStatus;
  responseByClient: boolean;
  respondedAt?: Date;
  lastSentAt?: Date;
  checkedInAt?: Date;
  deletedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface IGuestMethods extends IPublisherMethods {
  receivedInvitation(): boolean;
  requiresVoidingNotice(): boolean;
  voidInvitation(): void;
  acceptsClientResponse(): boolean;
  registerResponse(response: GuestResponse, byClient: boolean): void;
  isConfirmed(): boolean;
  canBeCheckedIn(): boolean;
  checkIn(entryTime: Date): void;
}

type GuestModel = Model<IGuestSchema, object, IGuestMethods>;

export type GuestDocument = HydratedDocument<IGuestSchema, IGuestMethods>;

const GuestSchema = new Schema<IGuestSchema, GuestModel, IGuestMethods>(
  {
    event: { type: Schema.Types.ObjectId, ref: "Event", required: true },
    firstname: { type: String, required: true },
    lastname: { type: String, required: true },
    email: {
      type: String,
      match: EMAIL_MATCH,
    },
    phone: { type: String },
    description: { type: String },
    code: { type: String },
    status: {
      type: String,
      enum: Object.values(InvitationStatus),
      default: InvitationStatus.NOT_SENT,
      required: true,
    },
    responseByClient: { type: Boolean, default: false },
    respondedAt: { type: Date },
    lastSentAt: { type: Date },
    checkedInAt: { type: Date },
    deletedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

GuestSchema.methods.receivedInvitation = function () {
  return this.lastSentAt !== undefined;
};
// Only a guest who confirmed from the event page, and has an email, is told.
GuestSchema.methods.requiresVoidingNotice = function () {
  return this.status === InvitationStatus.CONFIRMED && !this.responseByClient && Boolean(this.email);
};
// The code stays stored, but a voided invitation no longer accepts it.
GuestSchema.methods.voidInvitation = function () {
  this.status = InvitationStatus.VOIDED;
};
// The client never changes a response the guest gave.
GuestSchema.methods.acceptsClientResponse = function () {
  return (
    this.responseByClient ||
    this.status === InvitationStatus.NOT_SENT ||
    this.status === InvitationStatus.PENDING
  );
};
// The last response registered is the one that counts.
GuestSchema.methods.registerResponse = function (response: GuestResponse, byClient: boolean) {
  this.status = response === GuestResponse.CONFIRM ? InvitationStatus.CONFIRMED : InvitationStatus.DECLINED;
  this.responseByClient = byClient;
  this.respondedAt = new Date();
};
GuestSchema.methods.isConfirmed = function () {
  return this.status === InvitationStatus.CONFIRMED;
};
// A removed guest's code is no longer valid, and each code checks in once.
GuestSchema.methods.canBeCheckedIn = function () {
  return this.status !== InvitationStatus.VOIDED && this.status !== InvitationStatus.CHECKED_IN;
};
GuestSchema.methods.checkIn = function (entryTime: Date) {
  this.status = InvitationStatus.CHECKED_IN;
  this.checkedInAt = entryTime;
};

GuestSchema.index(
  { event: 1, code: 1 },
  { unique: true, partialFilterExpression: { code: { $exists: true } } }
);
GuestSchema.index({ event: 1, status: 1 });
GuestSchema.index({ event: 1, email: 1 });
GuestSchema.index({ deletedAt: 1 });

applySoftDelete(GuestSchema);
applyPublisher(GuestSchema);

export const Guest =
  (mongoose.models.Guest as GuestModel | undefined) ??
  model<IGuestSchema, GuestModel>("Guest", GuestSchema);
