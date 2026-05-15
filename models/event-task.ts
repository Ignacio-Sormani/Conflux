import mongoose, { Schema, model, Types } from "mongoose";
import { applySoftDelete } from "@/lib/soft-delete";

// Plain interface for the schema shape
interface IEventTaskSchema {
  event: Types.ObjectId;
  name: string;
  isCompleted: boolean;
  dueDate?: Date;
  deletedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

// Public interface for populated/sanitized event task data
export interface IEventTask {
  id: string;
  event: {
    id: string;
  };
  name: string;
  isCompleted: boolean;
  dueDate?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const EventTaskSchema = new Schema<IEventTaskSchema>(
  {
    event: { type: Schema.Types.ObjectId, ref: "Event", required: true },
    name: { type: String, required: true },
    isCompleted: { type: Boolean, default: false },
    dueDate: { type: Date },
    deletedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

EventTaskSchema.index({ event: 1 });
EventTaskSchema.index({ isCompleted: 1 });
EventTaskSchema.index({ dueDate: 1 });
EventTaskSchema.index({ deletedAt: 1 });

applySoftDelete(EventTaskSchema);

export const EventTask =
  mongoose.models?.EventTask ||
  model<IEventTaskSchema>("EventTask", EventTaskSchema);
