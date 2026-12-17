import type { Types } from "mongoose";
import { requireRole } from "@/lib/auth-guard";
import { currentSlotStatus, earliestBookableStart } from "@/lib/availability";
import { applyCharge } from "@/lib/pricing/booking-pricing";
import { connectToDB } from "@/lib/database";
import { SlotStatus, SpaceCategory, UserRole } from "@/lib/enums";
import { buildServiceTree } from "@/lib/pricing/service-component";
import { accentInsensitive } from "@/lib/text-search";
import { IMAGES_MAX } from "@/lib/validations";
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
  // A pack has its discount and the names of the services it groups.
  services: { id: string; name: string; price: number; discount?: number; componentNames?: string[] }[];
  ratings: { id: string; author: string; score: number; comment?: string; createdAt: string }[];
}

export interface SlotItem {
  id: string;
  startsAt: string;
  endsAt: string;
  basePrice: number;
  status: SlotStatus;
}

export interface ServiceItem {
  id: string;
  name: string;
  description?: string;
  price: number;
}

export interface PackItem {
  id: string;
  name: string;
  description?: string;
  discount: number;
  components: { id: string; name: string }[];
  price: number;
}

export interface ImageItem {
  id: string;
  url: string;
}

export interface SpaceImages {
  images: ImageItem[];
  maximumReached: boolean;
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

export async function getSlots(spaceId: string): Promise<SlotItem[] | null> {
  const space = await findOwnSpace(spaceId);
  if (!space) return null;

  const slots = await AvailabilitySlot.find({ space: space._id }).sort({ startsAt: 1 }).lean();
  return slots.map((slot) => ({
    id: slot._id.toString(),
    startsAt: slot.startsAt.toISOString(),
    endsAt: slot.endsAt.toISOString(),
    basePrice: slot.basePrice,
    status: currentSlotStatus(slot),
  }));
}

export async function getServices(spaceId: string): Promise<ServiceItem[] | null> {
  const space = await findOwnSpace(spaceId);
  if (!space) return null;

  const services = await Service.find({ space: space._id }).collation({ locale: "es" }).sort({ name: 1 }).lean();
  return services.map((service) => ({
    id: service._id.toString(),
    name: service.name,
    description: service.description,
    price: service.price,
  }));
}

interface LeanPackWithComponents {
  _id: Types.ObjectId;
  name: string;
  description?: string;
  discount: number;
  components: { _id: Types.ObjectId; name: string; price: number }[];
}

// The price of each pack comes from its components (Composite), never from a stored value.
export async function getPacks(spaceId: string): Promise<PackItem[] | null> {
  const space = await findOwnSpace(spaceId);
  if (!space) return null;

  const packs = await Pack.find({ space: space._id })
    .populate("components", "name price")
    .collation({ locale: "es" })
    .sort({ name: 1 })
    .lean<LeanPackWithComponents[]>();

  return packs.map((pack) => {
    const components = pack.components.map((component) => ({
      id: component._id.toString(),
      name: component.name,
      price: component.price,
    }));
    const tree = buildServiceTree(components, [
      { id: pack._id.toString(), name: pack.name, discount: pack.discount, componentIds: components.map(({ id }) => id) },
    ]);
    return {
      id: pack._id.toString(),
      name: pack.name,
      description: pack.description,
      discount: pack.discount,
      components: components.map(({ id, name }) => ({ id, name })),
      price: tree.get(pack._id.toString())?.calculatePrice().round(2).toNumber() ?? 0,
    };
  });
}

function hasReachedImageLimit(images: unknown[]) {
  return images.length >= IMAGES_MAX;
}

export async function getImages(spaceId: string): Promise<SpaceImages | null> {
  const space = await findOwnSpace(spaceId);
  if (!space) return null;

  const images = await Image.find({ space: space._id }).select("url").sort({ order: 1 }).lean();
  return {
    images: images.map((image) => ({ id: image._id.toString(), url: image.url })),
    maximumReached: hasReachedImageLimit(images),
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
  return buildSpaceDetail(space);
}

// The same detail for the administrator and, read only, for the Super Admin.
async function buildSpaceDetail(space: LeanSpace): Promise<SpaceDetail> {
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
      status: currentSlotStatus(slot),
    })),
    services: [
      ...services.map((service) => ({ id: service._id.toString(), name: service.name, price: price(service._id.toString()) })),
      ...packs.map((pack) => ({
        id: pack._id.toString(),
        name: pack.name,
        price: price(pack._id.toString()),
        discount: pack.discount,
        componentNames: services
          .filter((service) => pack.components.some((id) => id.toString() === service._id.toString()))
          .map((service) => service.name),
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

export interface PlatformSpaceFilters extends SpaceFilters {
  administration?: string;
}

export interface PlatformSpaceListItem extends SpaceListItem {
  administration: { id: string; name: string };
}

export interface PlatformSpaces {
  spaces: PlatformSpaceListItem[];
  // Of the whole platform, not of the filtered list.
  counts: { total: number; active: number; inactive: number };
  administrations: { id: string; name: string }[];
}

export interface PlatformSpaceDetail extends SpaceDetail {
  administration: { name: string; isActive: boolean };
}

type LeanSpaceWithAdministration = Omit<LeanSpace, "administration"> & {
  administration: { _id: Types.ObjectId; name: string; isActive: boolean };
};

// The Super Admin sees the spaces of every administration and moderates them.
export async function getPlatformSpaces({
  name,
  category,
  isActive,
  administration,
}: PlatformSpaceFilters): Promise<PlatformSpaces> {
  const superadmin = await requireRole(UserRole.SUPERADMIN);
  if (!superadmin) return { spaces: [], counts: { total: 0, active: 0, inactive: 0 }, administrations: [] };

  await connectToDB();
  const [spaces, total, active, administrations] = await Promise.all([
    Space.find({
      ...(name && { name: { $regex: accentInsensitive(name), $options: "i" } }),
      ...(category && { category }),
      ...(isActive !== undefined && { isActive }),
      ...(administration && { administration }),
    })
      .populate("administration", "name isActive")
      .collation({ locale: "es" })
      .sort({ name: 1 })
      .lean<LeanSpaceWithAdministration[]>(),
    Space.countDocuments(),
    Space.countDocuments({ isActive: true }),
    Administration.find().select("name").collation({ locale: "es" }).sort({ name: 1 }).lean(),
  ]);

  return {
    spaces: spaces.map((space) => ({
      id: space._id.toString(),
      name: space.name,
      category: space.category,
      capacity: space.capacity,
      isActive: space.isActive,
      administration: { id: space.administration._id.toString(), name: space.administration.name },
    })),
    counts: { total, active, inactive: total - active },
    administrations: administrations.map((item) => ({ id: item._id.toString(), name: item.name })),
  };
}

export async function getPlatformSpaceDetail(spaceId: string): Promise<PlatformSpaceDetail | null> {
  const superadmin = await requireRole(UserRole.SUPERADMIN);
  if (!superadmin) return null;

  await connectToDB();
  const space = await Space.findById(spaceId).lean<LeanSpace>();
  if (!space) return null;
  const administration = await Administration.findById(space.administration).select("name isActive").lean();
  if (!administration) return null;

  return {
    ...(await buildSpaceDetail(space)),
    administration: { name: administration.name, isActive: administration.isActive },
  };
}

// ---------------------------------------------------------------------------
// Public reads: the catalog, the public detail (CU-002-008) and the favorites.
// Only active spaces of active administrations are published. Prices are final:
// with the service charge included (aplicarCargo).
// ---------------------------------------------------------------------------

export interface PublicImage {
  id: string;
  name: string;
  url: string;
  order: number;
}

export interface PublicSpaceCard {
  id: string;
  name: string;
  category: SpaceCategory;
  capacity: number;
  city: string;
  cover?: PublicImage;
  ratingAverage: number;
  ratingCount: number;
  isFavorite: boolean;
  // The slots a client can book, with their final price, for the search filters.
  bookableSlots: { startsAt: string; finalPrice: number }[];
}

export interface PublicSlot {
  id: string;
  startsAt: string;
  endsAt: string;
  finalPrice: number;
  isAvailable: boolean;
}

export interface PublicService {
  id: string;
  name: string;
  // Set for a pack: its discount percentage and the services it groups.
  discount?: number;
  componentNames?: string[];
  finalPrice: number;
}

export interface PublicSpaceDetail {
  id: string;
  name: string;
  description?: string;
  category: SpaceCategory;
  capacity: number;
  street: string;
  number: string;
  city: string;
  province: string;
  ratingAverage: number;
  ratingCount: number;
  isFavorite: boolean;
  images: PublicImage[];
  slots: PublicSlot[];
  services: PublicService[];
  ratings: SpaceDetail["ratings"];
}

async function publishedAdministrationIds() {
  const administrations = await Administration.find({ isActive: true }).select("_id").lean();
  return administrations.map((administration) => administration._id);
}

// The favorites of the signed-in client; a visitor or another role has none.
async function favoriteSpaceIds(): Promise<Set<string>> {
  const client = await requireRole(UserRole.CLIENT);
  if (!client) return new Set();
  const user = await User.findById(client.id).select("favoriteSpaces").lean();
  return new Set((user?.favoriteSpaces ?? []).map((id) => id.toString()));
}

async function buildSpaceCards(spaces: LeanSpace[], favorites: Set<string>): Promise<PublicSpaceCard[]> {
  const spaceIds = spaces.map((space) => space._id);
  const [slots, images] = await Promise.all([
    AvailabilitySlot.find({
      space: { $in: spaceIds },
      status: SlotStatus.AVAILABLE,
      startsAt: { $gt: earliestBookableStart() },
    })
      .sort({ startsAt: 1 })
      .lean(),
    Image.find({ space: { $in: spaceIds } }).sort({ order: 1 }).lean(),
  ]);

  return spaces.map((space) => {
    const id = space._id.toString();
    const cover = images.find((image) => image.space.toString() === id);
    return {
      id,
      name: space.name,
      category: space.category,
      capacity: space.capacity,
      city: space.city,
      cover: cover && { id: cover._id.toString(), name: space.name, url: cover.url, order: 0 },
      ratingAverage: space.ratingAverage,
      ratingCount: space.ratingCount,
      isFavorite: favorites.has(id),
      bookableSlots: slots
        .filter((slot) => slot.space.toString() === id)
        .map((slot) => ({ startsAt: slot.startsAt.toISOString(), finalPrice: applyCharge(slot.basePrice) })),
    };
  });
}

// The published catalog, for the search and the home page. The search filters
// and sorts it on the page, so the results update without asking the server again.
export async function getPublishedSpaces(): Promise<PublicSpaceCard[]> {
  await connectToDB();
  const [administrationIds, favorites] = await Promise.all([publishedAdministrationIds(), favoriteSpaceIds()]);
  const spaces = await Space.find({ isActive: true, administration: { $in: administrationIds } })
    .collation({ locale: "es" })
    .sort({ name: 1 })
    .lean<LeanSpace[]>();
  return buildSpaceCards(spaces, favorites);
}

// CU-002-008: obtenerDetalleEspacio(idEspacio), public, with aplicarCargo on its prices.
export async function getPublicSpaceDetail(spaceId: string): Promise<PublicSpaceDetail | null> {
  await connectToDB();
  const space = await Space.findOne({ _id: spaceId, isActive: true }).lean<LeanSpace>();
  if (!space) return null;
  const administration = await Administration.exists({ _id: space.administration, isActive: true });
  if (!administration) return null;

  const [detail, favorites] = await Promise.all([buildSpaceDetail(space), favoriteSpaceIds()]);
  return {
    id: detail.id,
    name: detail.name,
    description: detail.description,
    category: detail.category,
    capacity: detail.capacity,
    street: detail.street,
    number: detail.number,
    city: detail.city,
    province: detail.province,
    ratingAverage: detail.ratingAverage,
    ratingCount: detail.ratingCount,
    isFavorite: favorites.has(detail.id),
    images: detail.images.map((image, order) => ({ ...image, name: detail.name, order })),
    ...applySpaceCharge(detail),
    ratings: detail.ratings,
  };
}

// aplicarCargo(slots, servicios, packs): the final prices of the detail. A client
// sees only the slots more than 24 hours ahead: available, or occupied by a booking.
function applySpaceCharge(detail: SpaceDetail): Pick<PublicSpaceDetail, "slots" | "services"> {
  return {
    slots: detail.slots
      .filter((slot) => slot.status !== SlotStatus.EXPIRED && new Date(slot.startsAt) > earliestBookableStart())
      .map((slot) => ({
        id: slot.id,
        startsAt: slot.startsAt,
        endsAt: slot.endsAt,
        finalPrice: applyCharge(slot.basePrice),
        isAvailable: slot.status === SlotStatus.AVAILABLE,
      })),
    services: detail.services.map((service) => ({
      id: service.id,
      name: service.name,
      discount: service.discount,
      componentNames: service.componentNames,
      finalPrice: applyCharge(service.price),
    })),
  };
}

// Mis Favoritos: the published spaces the client saved.
export async function getFavoriteSpaces(): Promise<PublicSpaceCard[]> {
  const client = await requireRole(UserRole.CLIENT);
  if (!client) return [];

  await connectToDB();
  const [administrationIds, favorites] = await Promise.all([publishedAdministrationIds(), favoriteSpaceIds()]);
  const spaces = await Space.find({
    _id: { $in: [...favorites] },
    isActive: true,
    administration: { $in: administrationIds },
  })
    .collation({ locale: "es" })
    .sort({ name: 1 })
    .lean<LeanSpace[]>();
  return buildSpaceCards(spaces, favorites);
}
