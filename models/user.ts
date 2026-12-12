import mongoose, { Schema, model, Types, type Model } from "mongoose";
import { UserRole } from "@/lib/enums";
import { applySoftDelete } from "@/lib/soft-delete";

export interface IUserSchema {
  firstname: string;
  lastname: string;
  email: string;
  password: string;
  role: UserRole;
  isActive: boolean;
  emailNotifications: boolean;
  phone?: string;
  favoriteSpaces: Types.ObjectId[];
  administration?: Types.ObjectId;
  deletedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface IUser {
  id: string;
  firstname: string;
  lastname: string;
  email: string;
  role: UserRole;
  administration?: {
    id: string;
    name: string;
  };
  isActive: boolean;
  emailNotifications: boolean;
  phone?: string;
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
    isActive: { type: Boolean, default: true },
    emailNotifications: { type: Boolean, default: true },
    phone: { type: String },
    favoriteSpaces: [{ type: Schema.Types.ObjectId, ref: "Space" }],
    administration: {
      type: Schema.Types.ObjectId,
      ref: "Administration",
    },
    deletedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

UserSchema.index({ role: 1 });
UserSchema.index({ administration: 1 });
UserSchema.index({ isActive: 1 });
UserSchema.index({ deletedAt: 1 });

applySoftDelete(UserSchema);

export const User =
  (mongoose.models.User as Model<IUserSchema> | undefined) ??
  model<IUserSchema>("User", UserSchema);
