import type {
  BookingStatus,
  EventStatus,
  EventType,
  GuestInvitationStatus,
  NotificationType,
  ResponseOrigin,
  SlotStatus,
  SpaceCategory,
  SubscriptionMode,
  SubscriptionPlan,
  SubscriptionStatus,
  TaskStatus,
} from "@/lib/enums";

// Ids are strings and dates ISO strings so the data crosses the
// server/client boundary as plain JSON. Money is in USD (see lib/currency.ts).

export interface Administration {
  id: string;
  name: string;
  address: string;
  phone: string;
  email: string;
  active: boolean;
}

export type SpaceScene =
  | "hall"
  | "garden"
  | "quincho"
  | "terrace"
  | "auditorium"
  | "meeting"
  | "pool";

export const ILLUSTRATION_URL_PREFIX = "illustration:";

export interface ImageAsset {
  id: string;
  name: string;
  /** Real URL, or `illustration:<scene>` for the drawn placeholder. */
  url: string;
  order: number;
}

export interface AvailabilitySlot {
  id: string;
  spaceId: string;
  startsAt: string;
  endsAt: string;
  basePriceUsd: number;
  status: SlotStatus;
}

export interface Service {
  id: string;
  name: string;
  description: string;
  priceUsd: number;
}

export interface Pack {
  id: string;
  name: string;
  description: string;
  discount: number;
  serviceIds: string[];
}

export interface Rating {
  id: string;
  spaceId: string;
  clientName: string;
  score: number;
  comment: string;
  date: string;
}

export interface Space {
  id: string;
  administrationId: string;
  name: string;
  description: string;
  category: SpaceCategory;
  capacity: number;
  street: string;
  number: string;
  city: string;
  province: string;
  active: boolean;
  ratingAverage: number;
  ratingCount: number;
  includedAmenities: string[];
  images: ImageAsset[];
  services: Service[];
  packs: Pack[];
  availability: AvailabilitySlot[];
  ratings: Rating[];
}

export interface Payment {
  id: string;
  amountUsd: number;
  paymentMethod: string;
  paymentReference: string;
  date: string;
}

export interface Booking {
  id: string;
  spaceId: string;
  slotId: string;
  clientName: string;
  serviceIds: string[];
  packIds: string[];
  createdAt: string;
  totalUsd: number;
  commissionUsd: number;
  dueAt: string | null;
  confirmedAt: string | null;
  status: BookingStatus;
  payment: Payment | null;
}

export interface Subscription {
  plan: SubscriptionPlan;
  mode: SubscriptionMode;
  startsAt: string;
  endsAt: string;
  status: SubscriptionStatus;
  amountUsd: number;
}

export interface Client {
  id: string;
  firstname: string;
  lastname: string;
  email: string;
  subscription: Subscription | null;
}

export interface Task {
  id: string;
  name: string;
  owner: string;
  daysBeforeEvent: number;
  dueDate: string;
  status: TaskStatus;
}

export interface ItineraryActivity {
  id: string;
  startTime: string;
  endTime: string;
  name: string;
  description: string;
  order: number;
}

// The client enters these amounts, so they are kept in pesos, unlike the
// platform prices, which are stored in USD.
export interface CostItem {
  id: string;
  category: string;
  description: string;
  plannedArs: number;
  actualArs: number;
  paidArs: number;
}

export interface Group {
  id: string;
  name: string;
  capacity: number | null;
}

export interface Invitation {
  id: string;
  groupId: string | null;
  firstname: string;
  lastname: string;
  email: string | null;
  phone: string | null;
  code: string | null;
  status: GuestInvitationStatus;
  responseOrigin: ResponseOrigin | null;
  respondedAt: string | null;
  lastSentAt: string | null;
  checkedInAt: string | null;
}

export interface Event {
  id: string;
  name: string;
  description: string;
  type: EventType;
  date: string;
  maxCapacity: number;
  status: EventStatus;
  publicPageText: string;
  bookingId: string | null;
  tasks: Task[];
  itinerary: ItineraryActivity[];
  costs: CostItem[];
  groups: Group[];
  invitations: Invitation[];
}

export interface Notification {
  id: string;
  title: string;
  message: string;
  type: NotificationType;
  read: boolean;
  createdAt: string;
}
