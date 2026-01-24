import mongoose, { Schema, model, Document, Types, ObjectId } from "mongoose";
import { UserRole } from "@/lib/enums";
import { IInstitution } from "@/models";

export interface UserDocument extends Document {
  _id: ObjectId;
  firstname: string;
  lastname: string;
  email: string;
  password: string;
  role: UserRole;
  institution?: Types.ObjectId;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface IUser {
  id: string;
  firstname: string;
  lastname: string;
  email: string;
  role: UserRole;
  institution?: IInstitution;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const UserSchema = new Schema<UserDocument>(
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
      validate: {
        validator: function (this: UserDocument, value: Types.ObjectId) {
          return this.role !== UserRole.ADMIN || !!value;
        },
        message: "Admin users must have an institution assigned.",
      },
    },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

UserSchema.index({ role: 1 });
UserSchema.index({ institution: 1 });
UserSchema.index({ isActive: 1 });

export const User =
  mongoose.models?.User || model<UserDocument>("User", UserSchema);
