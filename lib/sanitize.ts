import { IInstitution, IUser } from "@/models";

// Lean document type - what we get from .lean() queries
type LeanDocument<T> = T & { _id: any };

export function sanitizeInstitution(doc: LeanDocument<any>): IInstitution {
  // Safely handle admins array (populated or not)
  const populatedAdmins = doc.admins as any[] | undefined;

  const admins = Array.isArray(populatedAdmins)
    ? populatedAdmins
        .filter((admin) => admin != null && typeof admin === "object" && "_id" in admin)
        .map((admin) => ({
          id: admin._id.toString(),
          firstname: admin.firstname,
          lastname: admin.lastname,
          email: admin.email,
        }))
    : [];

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

export function sanitizeUser(doc: LeanDocument<any>): IUser {
  const populatedInstitution = doc.institution;

  return {
    id: doc._id.toString(),
    firstname: doc.firstname,
    lastname: doc.lastname,
    email: doc.email,
    role: doc.role,
    institution:
      populatedInstitution && typeof populatedInstitution === "object"
        ? {
            id: populatedInstitution._id.toString(),
            name: populatedInstitution.name,
          }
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
