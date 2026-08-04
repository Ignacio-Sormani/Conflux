import mongoose, { Schema, model, Types } from "mongoose";
import { applySoftDelete } from "@/lib/soft-delete";

// Plain interface for the schema shape
interface ITaskSchema {
  event: Types.ObjectId;
  name: string;
  isCompleted: boolean;
  dueDate?: Date;
  deletedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

// Public interface for populated/sanitized task data
export interface ITask {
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

const TaskSchema = new Schema<ITaskSchema>(
  {
    event: { type: Schema.Types.ObjectId, ref: "Event", required: true },
    name: { type: String, required: true },
    isCompleted: { type: Boolean, default: false },
    dueDate: { type: Date },
    deletedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

TaskSchema.index({ event: 1 });
TaskSchema.index({ isCompleted: 1 });
TaskSchema.index({ dueDate: 1 });
TaskSchema.index({ deletedAt: 1 });

applySoftDelete(TaskSchema);

export const Task =
  mongoose.models?.Task || model<ITaskSchema>("Task", TaskSchema);
