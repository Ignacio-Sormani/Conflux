import { requireRole } from "@/lib/auth-guard";
import { connectToDB } from "@/lib/database";
import { SlotStatus, SpaceCategory, UserRole } from "@/lib/enums";
import { buildServiceTree } from "@/lib/pricing/service-component";
import {
  Administration,
  AvailabilitySlot,
  Image,
  Pack,
  Rating,
  Service,
  Space,
  User,
  type LeanSpace,
} from "@/models";

export interface SpaceFilters {
  name?: string;
  category?: SpaceCategory;
  isActive?: boolean;
}

export interface SpaceListItem {
  id: string;
  name: string;
  category: SpaceCategory;
  capacity: number;
  isActive: boolean;
}

export interface SpaceFormData {
  id: string;
  name: string;
  description?: string;
  category: SpaceCategory;
  capacity: number;
  street: string;
  number: string;
  city: string;
  province: string;
}

export interface SpaceDetail extends SpaceFormData {
  isActive: boolean;
  ratingAverage: number;
  ratingCount: number;
  images: { id: string; url: string }[];
  slots: { id: string; startsAt: string; endsAt: string; basePrice: number; status: SlotStatus }[];
  services: { id: string; name: string; price: number; discount?: number }[];
  ratings: { id: string; author: string; score: number; comment?: string; createdAt: string }[];
}

// The administration of the signed-in administrator.
async function findAdministrationOfAdmin() {
  const admin = await requireRole(UserRole.ADMIN);
  if (!admin?.administration) return null;
  await connectToDB();
  return Administration.findById(admin.administration).lean();
}

// A space is only reached by the administrators of its administration.
async function findOwnSpace(spaceId: string) {
  const admin = await requireRole(UserRole.ADMIN);
  if (!admin?.administration) return null;
  await connectToDB();
  return Space.findOne({ _id: spaceId, administration: admin.administration }).lean<LeanSpace>();
}

function toListItem(space: LeanSpace): SpaceListItem {
  return {
    id: space._id.toString(),
    name: space.name,
    category: space.category,
    capacity: space.capacity,
    isActive: space.isActive,
  };
}

export async function getAdministrationSpaces(): Promise<SpaceListItem[]> {
  const administration = await findAdministrationOfAdmin();
  if (!administration) return [];

  const spaces = await Space.find({ administration: administration._id })
    .collation({ locale: "es" })
    .sort({ name: 1 })
    .lean<LeanSpace[]>();
  return spaces.map(toListItem);
}

// Each letter of the name matches with or without its accent.
function accentInsensitive(text: string) {
  const escaped = text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return escaped
    .replace(/[aá]/gi, "[aá]")
    .replace(/[eé]/gi, "[eé]")
    .replace(/[ií]/gi, "[ií]")
    .replace(/[oó]/gi, "[oó]")
    .replace(/[uúü]/gi, "[uúü]");
}

export async function filterSpaces({ name, category, isActive }: SpaceFilters): Promise<SpaceListItem[]> {
  const administration = await findAdministrationOfAdmin();
  if (!administration) return [];

  const spaces = await Space.find({
    administration: administration._id,
    ...(name && { name: { $regex: accentInsensitive(name), $options: "i" } }),
    ...(category && { category }),
    ...(isActive !== undefined && { isActive }),
  })
    .collation({ locale: "es" })
    .sort({ name: 1 })
    .lean<LeanSpace[]>();
  return spaces.map(toListItem);
}

export async function getSpace(spaceId: string): Promise<SpaceFormData | null> {
  const space = await findOwnSpace(spaceId);
  if (!space) return null;
  return {
    id: space._id.toString(),
    name: space.name,
    description: space.description,
    category: space.category,
    capacity: space.capacity,
    street: space.street,
    number: space.number,
    city: space.city,
    province: space.province,
  };
}

// A client is shown by first name and initial, as in the prototype ("María G.").
function shortName(user?: { firstname: string; lastname: string }) {
  if (!user) return "Cliente";
  return `${user.firstname} ${user.lastname.charAt(0)}.`;
}

export async function getSpaceDetail(spaceId: string): Promise<SpaceDetail | null> {
  const space = await findOwnSpace(spaceId);
  if (!space) return null;

  const [slots, services, packs, ratings] = await Promise.all([
    AvailabilitySlot.find({ space: space._id }).sort({ startsAt: 1 }).lean(),
    Service.find({ space: space._id }).collation({ locale: "es" }).sort({ name: 1 }).lean(),
    Pack.find({ space: space._id }).collation({ locale: "es" }).sort({ name: 1 }).lean(),
    Rating.find({ space: space._id }).sort({ createdAt: -1 }).lean(),
  ]);
  const clients = await User.find({ _id: { $in: ratings.map((rating) => rating.client) } })
    .select("firstname lastname")
    .lean();
  const images = await Image.find({ space: space._id }).select("url").sort({ order: 1 }).lean();

  const clientById = new Map(clients.map((client) => [client._id.toString(), client]));
  const tree = buildServiceTree(
    services.map((service) => ({ id: service._id.toString(), name: service.name, price: service.price })),
    packs.map((pack) => ({
      id: pack._id.toString(),
      name: pack.name,
      discount: pack.discount,
      componentIds: pack.components.map((id) => id.toString()),
    }))
  );
  const price = (id: string) => tree.get(id)?.calculatePrice().round(2).toNumber() ?? 0;

  return {
    id: space._id.toString(),
    name: space.name,
    description: space.description,
    category: space.category,
    capacity: space.capacity,
    street: space.street,
    number: space.number,
    city: space.city,
    province: space.province,
    isActive: space.isActive,
    ratingAverage: space.ratingAverage,
    ratingCount: space.ratingCount,
    images: images.map((image) => ({ id: image._id.toString(), url: image.url })),
    slots: slots.map((slot) => ({
      id: slot._id.toString(),
      startsAt: slot.startsAt.toISOString(),
      endsAt: slot.endsAt.toISOString(),
      basePrice: slot.basePrice,
      status: slot.status,
    })),
    services: [
      ...services.map((service) => ({ id: service._id.toString(), name: service.name, price: price(service._id.toString()) })),
      ...packs.map((pack) => ({
        id: pack._id.toString(),
        name: pack.name,
        price: price(pack._id.toString()),
        discount: pack.discount,
      })),
    ],
    ratings: ratings.map((rating) => ({
      id: rating._id.toString(),
      author: shortName(clientById.get(rating.client.toString())),
      score: rating.score,
      comment: rating.comment,
      createdAt: rating.createdAt.toISOString(),
    })),
  };
}
