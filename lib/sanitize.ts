import type { Types } from "mongoose";
import type { IAdministration, IAdministrationSchema, IUser, IUserSchema } from "@/models";

type LeanDocument<T> = T & { _id: Types.ObjectId };

interface PopulatedAdmin {
  _id: Types.ObjectId;
  firstname: string;
  lastname: string;
  email: string;
}

interface PopulatedAdministration {
  _id: Types.ObjectId;
  name: string;
}

export type LeanAdministration = LeanDocument<IAdministrationSchema> & {
  admins?: PopulatedAdmin[];
};

export type LeanUser = LeanDocument<Omit<IUserSchema, "administration">> & {
  administration?: Types.ObjectId | PopulatedAdministration | null;
};

function isPopulatedAdministration(
  administration: Types.ObjectId | PopulatedAdministration | null | undefined
): administration is PopulatedAdministration {
  return administration != null && "name" in administration;
}

export function sanitizeAdministration(doc: LeanAdministration): IAdministration {
  return {
    id: doc._id.toString(),
    name: doc.name,
    address: doc.address,
    phone: doc.phone,
    email: doc.email,
    createdAt: doc.createdAt,
    updatedAt: doc.updatedAt,
    isActive: doc.isActive,
    admins: (doc.admins ?? []).map((admin) => ({
      id: admin._id.toString(),
      firstname: admin.firstname,
      lastname: admin.lastname,
      email: admin.email,
    })),
  };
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
