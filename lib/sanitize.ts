import type { Types } from "mongoose";
import type { IUser, IUserSchema } from "@/models";

type LeanDocument<T> = T & { _id: Types.ObjectId };

interface PopulatedAdministration {
  _id: Types.ObjectId;
  name: string;
}

export type LeanUser = LeanDocument<Omit<IUserSchema, "administration">> & {
  administration?: Types.ObjectId | PopulatedAdministration | null;
};

function isPopulatedAdministration(
  administration: Types.ObjectId | PopulatedAdministration | null | undefined
): administration is PopulatedAdministration {
  return administration != null && "name" in administration;
}

export function sanitizeUser(doc: LeanUser): IUser {
  const administration = doc.administration;

  return {
    id: doc._id.toString(),
    firstname: doc.firstname,
    lastname: doc.lastname,
    email: doc.email,
    role: doc.role,
    administration: isPopulatedAdministration(administration)
      ? { id: administration._id.toString(), name: administration.name }
      : undefined,
    isActive: doc.isActive,
    emailNotifications: doc.emailNotifications,
    phone: doc.phone,
    createdAt: doc.createdAt,
    updatedAt: doc.updatedAt,
  };
}
