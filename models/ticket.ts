import mongoose, { Schema, model, Types } from "mongoose";
import { TicketType, TicketStatus, TicketPriority } from "@/lib/enums";
import { applySoftDelete } from "@/lib/soft-delete";

// Plain interface for the schema shape
interface ITicketSchema {
  user: Types.ObjectId;
  subject: string;
  description: string;
  ticketType: TicketType;
  status: TicketStatus;
  priority: TicketPriority;
  deletedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

// Public interface for populated/sanitized ticket data
export interface ITicket {
  id: string;
  user: {
    id: string;
    firstname: string;
    lastname: string;
    email: string;
  };
  subject: string;
  description: string;
  ticketType: TicketType;
  status: TicketStatus;
  priority: TicketPriority;
  createdAt: Date;
  updatedAt: Date;
}

const TicketSchema = new Schema<ITicketSchema>(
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
    priority: {
      type: String,
      enum: Object.values(TicketPriority),
      default: TicketPriority.MEDIUM,
      required: true,
    },
    deletedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

// Indexes on frequently queried fields
TicketSchema.index({ user: 1 });
TicketSchema.index({ status: 1 });
TicketSchema.index({ priority: 1 });
TicketSchema.index({ ticketType: 1 });
TicketSchema.index({ deletedAt: 1 });
TicketSchema.index({ createdAt: -1 });

applySoftDelete(TicketSchema);

export const Ticket =
  mongoose.models?.Ticket || model<ITicketSchema>("Ticket", TicketSchema);
