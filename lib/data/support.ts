import type { Types } from "mongoose";
import { requireRole } from "@/lib/auth-guard";
import { connectToDB } from "@/lib/database";
import { BookingStatus, EscalationReason, EventStatus, MessageAuthor, SupportQueryStatus, UserRole } from "@/lib/enums";
import { currentBookingStatus } from "@/lib/state/booking-state";
import {
  AvailabilitySlot,
  Booking,
  Event,
  HelpArticle,
  Space,
  SupportMessage,
  SupportQuery,
  User,
  type IAvailabilitySlotSchema,
  type ISupportQuerySchema,
} from "@/models";

// SoporteController: the client's reads of their own support queries (cu4), and
// the Super Admin's reads of every query of the platform.

type LeanQuery = ISupportQuerySchema & { _id: Types.ObjectId };
type LeanSlot = IAvailabilitySlotSchema & { _id: Types.ObjectId };

interface LeanUser {
  _id: Types.ObjectId;
  firstname: string;
  lastname: string;
  email: string;
}

export interface SupportQueryFilters {
  status?: SupportQueryStatus;
}

export interface SupportQueryListItem {
  id: string;
  number: number;
  clientName: string;
  subject: string;
  createdAt: string;
  status: SupportQueryStatus;
  isEscalated: boolean;
  score?: number;
}

export interface SupportMessageItem {
  id: string;
  author: MessageAuthor;
  text: string;
  createdAt: string;
}

export interface SupportQueryDetail {
  id: string;
  number: number;
  subject: string;
  status: SupportQueryStatus;
  createdAt: string;
  client: { name: string; email: string };
  escalationReason?: EscalationReason;
  escalatedAt?: string;
  superadminName?: string;
  attendedByMe: boolean;
  booking?: {
    spaceName: string;
    startsAt: string;
    endsAt: string;
    status: BookingStatus;
    confirmedEventName?: string;
  };
  messages: SupportMessageItem[];
  resolution?: string;
  resolvedAt?: string;
  closedByClient: boolean;
  score?: number;
  ratingComment?: string;
}

export interface ClientQueryListItem {
  id: string;
  number: number;
  subject: string;
  createdAt: string;
  status: SupportQueryStatus;
  isEscalated: boolean;
  score?: number;
}

export interface ClientMessageItem extends SupportMessageItem {
  articles: { id: string; title: string }[];
}

export interface ClientQueryDetail {
  id: string;
  number: number;
  subject: string;
  status: SupportQueryStatus;
  isEscalated: boolean;
  messages: ClientMessageItem[];
  resolution?: string;
  resolvedAt?: string;
  closedByClient: boolean;
  score?: number;
}

const fullName = (user: LeanUser | undefined) => (user ? `${user.firstname} ${user.lastname}` : "");

function toClientListItem(query: LeanQuery): ClientQueryListItem {
  return {
    id: query._id.toString(),
    number: query.number,
    subject: query.subject,
    createdAt: query.createdAt.toISOString(),
    status: query.status,
    isEscalated: query.escalatedAt !== undefined,
    score: query.score,
  };
}

// CU-004-001: obtenerConsultas(idCliente).
export async function getClientQueries(): Promise<ClientQueryListItem[]> {
  const client = await requireRole(UserRole.CLIENT);
  if (!client) return [];

  await connectToDB();
  const queries = await SupportQuery.find({ client: client.id }).sort({ number: -1 }).lean<LeanQuery[]>(); // buscarPorCliente
  return queries.map(toClientListItem);
}

// CU-004-001, 3.A: filtrarConsultas(idCliente, estado).
export async function filterClientQueries(status: SupportQueryStatus): Promise<ClientQueryListItem[]> {
  const client = await requireRole(UserRole.CLIENT);
  if (!client) return [];

  await connectToDB();
  const queries = await SupportQuery.find({ client: client.id, status }) // buscarPorClienteYEstado
    .sort({ number: -1 })
    .lean<LeanQuery[]>();
  return queries.map(toClientListItem);
}

// CU-004-007: obtenerDetalleConsulta(idConsulta). Only a query of the client.
export async function getClientQueryDetail(queryId: string): Promise<ClientQueryDetail | null> {
  const client = await requireRole(UserRole.CLIENT);
  if (!client) return null;

  await connectToDB();
  const query = await SupportQuery.findOne({ _id: queryId, client: client.id }).lean<LeanQuery>(); // buscarPorId
  if (!query) return null;
  const messages = await SupportMessage.find({ query: query._id }).sort({ createdAt: 1 }).lean(); // buscarPorConsulta
  const articles = await HelpArticle.find({ _id: { $in: messages.flatMap((message) => message.helpArticles) } }) // buscarPorMensajes
    .select("title")
    .lean();

  return {
    id: query._id.toString(),
    number: query.number,
    subject: query.subject,
    status: query.status,
    isEscalated: query.escalatedAt !== undefined,
    messages: messages.map((message) => ({
      id: message._id.toString(),
      author: message.author,
      text: message.text,
      createdAt: message.createdAt.toISOString(),
      articles: articles
        .filter((article) => message.helpArticles.some((articleId) => articleId.equals(article._id)))
        .map((article) => ({ id: article._id.toString(), title: article.title })),
    })),
    resolution: query.resolution,
    resolvedAt: query.resolvedAt?.toISOString(),
    closedByClient: query.closedByClient,
    score: query.score,
  };
}

export async function getSupportQueries({ status }: SupportQueryFilters): Promise<SupportQueryListItem[]> {
  const superadmin = await requireRole(UserRole.SUPERADMIN);
  if (!superadmin) return [];

  await connectToDB();
  const queries = await SupportQuery.find(status ? { status } : {})
    .sort({ number: -1 })
    .lean<LeanQuery[]>();
  const clients = await User.find({ _id: { $in: queries.map((query) => query.client) } })
    .select("firstname lastname email")
    .lean<LeanUser[]>();

  return queries.map((query) => ({
    id: query._id.toString(),
    number: query.number,
    clientName: fullName(clients.find((client) => client._id.equals(query.client))),
    subject: query.subject,
    createdAt: query.createdAt.toISOString(),
    status: query.status,
    isEscalated: query.escalatedAt !== undefined,
    score: query.score,
  }));
}

export async function getSupportQueryDetail(queryId: string): Promise<SupportQueryDetail | null> {
  const superadmin = await requireRole(UserRole.SUPERADMIN);
  if (!superadmin) return null;

  await connectToDB();
  const query = await SupportQuery.findById(queryId).lean<LeanQuery>();
  if (!query) return null;

  const [messages, users] = await Promise.all([
    SupportMessage.find({ query: query._id }).sort({ createdAt: 1 }).lean(),
    User.find({ _id: { $in: [query.client, query.superadmin].filter(Boolean) } })
      .select("firstname lastname email")
      .lean<LeanUser[]>(),
  ]);
  const client = users.find((user) => user._id.equals(query.client));
  const assigned = query.superadmin && users.find((user) => user._id.equals(query.superadmin));

  return {
    id: query._id.toString(),
    number: query.number,
    subject: query.subject,
    status: query.status,
    createdAt: query.createdAt.toISOString(),
    client: { name: fullName(client), email: client?.email ?? "" },
    escalationReason: query.escalationReason,
    escalatedAt: query.escalatedAt?.toISOString(),
    superadminName: assigned ? fullName(assigned) : undefined,
    attendedByMe: query.superadmin?.toString() === superadmin.id,
    booking: query.booking ? await linkedBooking(query.booking) : undefined,
    messages: messages.map((message) => ({
      id: message._id.toString(),
      author: message.author,
      text: message.text,
      createdAt: message.createdAt.toISOString(),
    })),
    resolution: query.resolution,
    resolvedAt: query.resolvedAt?.toISOString(),
    closedByClient: query.closedByClient,
    score: query.score,
    ratingComment: query.ratingComment,
  };
}

// The booking of an out-of-term cancellation request, with its status as of now
// and its confirmed event, which the cancellation would also cancel.
async function linkedBooking(bookingId: Types.ObjectId): Promise<SupportQueryDetail["booking"]> {
  const booking = await Booking.findById(bookingId).lean();
  if (!booking) return undefined;
  const slot = await AvailabilitySlot.findById(booking.slot).lean<LeanSlot>();
  if (!slot) return undefined;
  const [space, event] = await Promise.all([
    Space.findById(slot.space).select("name").lean(),
    Event.findOne({ booking: booking._id, status: EventStatus.CONFIRMED }).select("name").lean(),
  ]);

  return {
    spaceName: space?.name ?? "",
    startsAt: slot.startsAt.toISOString(),
    endsAt: slot.endsAt.toISOString(),
    status: currentBookingStatus(booking, slot),
    confirmedEventName: event?.name,
  };
}
