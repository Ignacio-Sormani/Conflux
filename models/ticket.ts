import mongoose, { Schema, model, Document, Types } from "mongoose";
import { TicketType, TicketStatus } from "@/lib/enums";
import { IUser } from "@/models";

// Documento de Mongoose
export interface TicketDocument extends Document {
  user: Types.ObjectId;
  subject: string;
  description: string;
  ticketType: TicketType;
  status: TicketStatus;
  createdAt: Date;
  updatedAt: Date;
}

// Interfaz para usar en la app
export interface ITicket {
  id: string;
  user: IUser;
  subject: string;
  description: string;
  ticketType: TicketType;
  status: TicketStatus;
  createdAt: Date;
  updatedAt: Date;
}

const TicketSchema = new Schema<TicketDocument>(
  {
    user: { type: Schema.Types.ObjectId, ref: "User", required: true },
    subject: { type: String, required: true },
    description: { type: String, required: true },
    ticketType: {
      type: String,
      enum: Object.values(TicketType),
      required: true,
    },
    status: {
      type: String,
      enum: Object.values(TicketStatus),
      default: TicketStatus.NEW,
      required: true,
    },
  },
  { timestamps: true }
);

export const Ticket =
  mongoose.models?.Ticket || model<TicketDocument>("Ticket", TicketSchema);
