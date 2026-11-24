import type { Types } from "mongoose";
import type { IInstitution, IInstitutionSchema, IUser, IUserSchema } from "@/models";

type LeanDocument<T> = T & { _id: Types.ObjectId };

interface PopulatedAdmin {
  _id: Types.ObjectId;
  firstname: string;
  lastname: string;
  email: string;
}

interface PopulatedInstitution {
  _id: Types.ObjectId;
  name: string;
}

export type LeanInstitution =LeanDocument<Omit<IInstitutionSchema, "admins">> & {
  admins?: (Types.ObjectId | PopulatedAdmin | null)[];
};

export type LeanUser =LeanDocument<Omit<IUserSchema, "institution">> & {
  institution?: Types.ObjectId | PopulatedInstitution | null;
};

function isPopulatedAdmin(
  admin: Types.ObjectId | PopulatedAdmin | null
): admin is PopulatedAdmin {
  return admin != null && "email" in admin;
}

function isPopulatedInstitution(
  institution: Types.ObjectId | PopulatedInstitution | null | undefined
): institution is PopulatedInstitution {
  return institution != null && "name" in institution;
}

export function sanitizeInstitution(doc: LeanInstitution): IInstitution {
  const admins = (doc.admins ?? []).filter(isPopulatedAdmin).map((admin) => ({
    id: admin._id.toString(),
    firstname: admin.firstname,
    lastname: admin.lastname,
    email: admin.email,
  }));

  return {
    id: doc._id.toString(),
    name: doc.name,
    description: doc.description,
    address: doc.address,
    contactPhone: doc.contactPhone,
    email: doc.email,
    website: doc.website,
    createdAt: doc.createdAt,
    updatedAt: doc.updatedAt,
    isActive: doc.isActive,
    admins,
  };
}

export function sanitizeUser(doc: LeanUser): IUser {
  const institution = doc.institution;

  return {
    id: doc._id.toString(),
    firstname: doc.firstname,
    lastname: doc.lastname,
    email: doc.email,
    role: doc.role,
    institution: isPopulatedInstitution(institution)
      ? { id: institution._id.toString(), name: institution.name }
      : undefined,
    isActive: doc.isActive,
    phone: doc.phone,
    plan: doc.plan,
    subscriptionDate: doc.subscriptionDate,
    position: doc.position,
    createdAt: doc.createdAt,
    updatedAt: doc.updatedAt,
  };
}
