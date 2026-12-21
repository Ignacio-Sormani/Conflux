import mongoose, { Schema, model, Types, type HydratedDocument, type Model } from "mongoose";
import { GuestResponse, InvitationStatus } from "@/lib/enums";
import { applyPublisher, type IPublisherMethods } from "@/lib/notifications/publisher";
import { applySoftDelete } from "@/lib/soft-delete";
import { EMAIL_MATCH } from "@/lib/email-match";
import { generateCode } from "@/lib/invitation-code";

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
  updateData(data: Partial<IGuestSchema>): void;
  receivedInvitation(): boolean;
  requiresVoidingNotice(): boolean;
  voidInvitation(): void;
  acceptsClientResponse(): boolean;
  registerResponse(response: GuestResponse, byClient: boolean): void;
  isConfirmed(): boolean;
  canBeCheckedIn(): boolean;
  checkIn(entryTime: Date): void;
}

type GuestBaseModel = Model<IGuestSchema, object, IGuestMethods>;

interface GuestModel extends GuestBaseModel {
  generateMissingCodes(guests: GuestDocument[], used: string[]): Promise<void>;
  markInvitationSent(guestIds: Types.ObjectId[]): Promise<void>;
  registerMailing(guestIds: Types.ObjectId[]): Promise<void>;
}

export type GuestDocument = HydratedDocument<IGuestSchema, IGuestMethods>;

const GuestSchema = new Schema<IGuestSchema, GuestBaseModel, IGuestMethods>(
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

// actualizarDatos: the status and the code do not change.
GuestSchema.methods.updateData = function (data: Partial<IGuestSchema>) {
  this.set(data);
};
// recibioInvitacion
GuestSchema.methods.receivedInvitation = function () {
  return this.lastSentAt !== undefined;
};
// requiereAvisoDeAnulacion: only a guest who confirmed from the event page, and has an email, is told.
GuestSchema.methods.requiresVoidingNotice = function () {
  return this.status === InvitationStatus.CONFIRMED && !this.responseByClient && Boolean(this.email);
};
// anular: the code stays stored, but a voided invitation no longer accepts it.
GuestSchema.methods.voidInvitation = function () {
  this.status = InvitationStatus.VOIDED;
};
// admiteRespuestaDelCliente: the client never changes a response the guest gave.
GuestSchema.methods.acceptsClientResponse = function () {
  return (
    this.responseByClient ||
    this.status === InvitationStatus.NOT_SENT ||
    this.status === InvitationStatus.PENDING
  );
};
// registrarRespuesta: the last response registered is the one that counts.
GuestSchema.methods.registerResponse = function (response: GuestResponse, byClient: boolean) {
  this.status = response === GuestResponse.CONFIRM ? InvitationStatus.CONFIRMED : InvitationStatus.DECLINED;
  this.responseByClient = byClient;
  this.respondedAt = new Date();
};
// estaConfirmado
GuestSchema.methods.isConfirmed = function () {
  return this.status === InvitationStatus.CONFIRMED;
};
// esAcreditable: a removed guest's code is no longer valid, and each code checks in once.
GuestSchema.methods.canBeCheckedIn = function () {
  return this.status !== InvitationStatus.VOIDED && this.status !== InvitationStatus.CHECKED_IN;
};
// acreditar
GuestSchema.methods.checkIn = function (entryTime: Date) {
  this.status = InvitationStatus.CHECKED_IN;
  this.checkedInAt = entryTime;
};

// generarCodigosFaltantes: a resent invitation keeps its code; a new one never
// repeats one of the used codes.
GuestSchema.statics.generateMissingCodes = async function (guests: GuestDocument[], used: string[]) {
  const usedCodes = new Set(used);
  const withoutCode = guests.filter((guest) => !guest.code);
  for (const guest of withoutCode) {
    let code = generateCode();
    while (usedCodes.has(code)) code = generateCode();
    usedCodes.add(code);
    guest.code = code;
  }
  await Promise.all(withoutCode.map((guest) => guest.save()));
};
// marcarInvitacionEnviada
GuestSchema.statics.markInvitationSent = async function (guestIds: Types.ObjectId[]) {
  await this.updateMany(
    { _id: { $in: guestIds }, status: InvitationStatus.NOT_SENT },
    { status: InvitationStatus.PENDING }
  );
  await this.updateMany({ _id: { $in: guestIds } }, { lastSentAt: new Date() });
};
// registrarEnvio
GuestSchema.statics.registerMailing = async function (guestIds: Types.ObjectId[]) {
  await this.updateMany({ _id: { $in: guestIds } }, { lastSentAt: new Date() });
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

export const Guest = ((mongoose.models.Guest as GuestBaseModel | undefined) ??
  model<IGuestSchema, GuestBaseModel>("Guest", GuestSchema)) as GuestModel;
