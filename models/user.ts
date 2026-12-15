import mongoose, { Schema, model, Types, type Model } from "mongoose";
import { UserRole } from "@/lib/enums";
import { applySoftDelete } from "@/lib/soft-delete";
import { EMAIL_MATCH } from "@/lib/email-match";

export interface IUserSchema {
  firstname: string;
  lastname: string;
  email: string;
  // A designated administrator has no password until the account is activated.
  password?: string;
  role: UserRole;
  isActive: boolean;
  // Set once, when the account is activated with the code. Without it the account
  // is pending activation, which tells it apart from a deactivated one.
  activatedAt?: Date;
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
      match: EMAIL_MATCH,
    },
    password: { type: String },
    role: {
      type: String,
      enum: Object.values(UserRole),
      default: UserRole.CLIENT,
      required: true,
    },
    isActive: { type: Boolean, default: false },
    activatedAt: { type: Date },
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
