import mongoose, { Schema, model, Types } from "mongoose";
import { UserRole } from "@/lib/enums";
import { applySoftDelete } from "@/lib/soft-delete";

// Plain interface for the schema shape
interface IUserSchema {
  firstname: string;
  lastname: string;
  email: string;
  password: string;
  role: UserRole;
  institution?: Types.ObjectId;
  isActive: boolean;
  deletedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

// Public interface for populated/sanitized user data
export interface IUser {
  id: string;
  firstname: string;
  lastname: string;
  email: string;
  role: UserRole;
  institution?: {
    id: string;
    name: string;
  };
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const UserSchema = new Schema<IUserSchema>(
  {
    firstname: { type: String, required: true },
    lastname: { type: String, required: true },
    email: {
      type: String,
      required: true,
      unique: true,
      match: [
        /^[\w-.]+@([\w-]+\.)+[\w-]{2,4}$/,
        "Please enter a valid email address",
      ],
    },
    password: { type: String, required: true },
    role: {
      type: String,
      enum: Object.values(UserRole),
      default: UserRole.CLIENT,
      required: true,
    },
    institution: {
      type: Schema.Types.ObjectId,
      ref: "Institution",
    },
    isActive: { type: Boolean, default: true },
    deletedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

UserSchema.index({ email: 1 });
UserSchema.index({ role: 1 });
UserSchema.index({ institution: 1 });
UserSchema.index({ isActive: 1 });
UserSchema.index({ deletedAt: 1 });

applySoftDelete(UserSchema);

export const User =
  mongoose.models?.User || model<IUserSchema>("User", UserSchema);
