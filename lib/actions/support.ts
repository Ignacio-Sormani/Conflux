"use server";

import type { Types } from "mongoose";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireRole } from "@/lib/auth-guard";
import { releaseSlot } from "@/lib/availability";
import { connectToDB } from "@/lib/database";
import { findPublishedArticles } from "@/lib/data/help-articles";
import {
  BookingStatus,
  EscalationReason,
  EventStatus,
  MessageAuthor,
  SubscriptionStatus,
  SupportQueryStatus,
  UserRole,
} from "@/lib/enums";
import { resolveLinkedEvent } from "@/lib/event-cancellation";
import { getFormFields } from "@/lib/form-fields";
import { subscribeNotifiers } from "@/lib/notifications/subscribers";
import { activeEventLimit, countActiveEvents, findCurrentSubscription } from "@/lib/plan-access";
import { PLANS } from "@/lib/plans";
import { currentBookingStatus, withdrawalLimit } from "@/lib/state/booking-state";
import { StateError } from "@/lib/state/state-error";
import { elaborateReply, type AssistantRequest } from "@/lib/support/assistant";
import { ESCALATION_NOTICE, OUT_OF_TERM_SUBJECT, UNAVAILABLE_REPLY, UNRESOLVED_REPLY } from "@/lib/support/fixed-replies";
import {
  fieldErrors,
  objectIdSchema,
  ratingSchema,
  resolutionSchema,
  supportMessageSchema,
  TEXT_MAX_LENGTH,
} from "@/lib/validations";
import {
  AvailabilitySlot,
  Booking,
  Event,
  nextCounterValue,
  Space,
  SupportMessage,
  SupportQuery,
  User,
  type IAvailabilitySlotSchema,
} from "@/models";
import type { ActionResponse } from "./types";

// The articles the assistant receives, the most relevant first.
const RELATED_ARTICLES = 3;

const UNAUTHORIZED: ActionResponse = { success: false, message: "No autorizado" };
const QUERY_NOT_FOUND: ActionResponse = { success: false, message: "Consulta no encontrada" };
const QUERY_NOT_OPEN: ActionResponse = { success: false, message: "La consulta ya no está abierta" };

type LoadedSlot = IAvailabilitySlotSchema & { _id: Types.ObjectId };

// The subject is the first line of the first message, cut to the length of a stored name.
function subjectOf(text: string): string {
  const [firstLine] = text.trim().split("\n");
  return firstLine.length > TEXT_MAX_LENGTH ? `${firstLine.slice(0, TEXT_MAX_LENGTH - 1).trimEnd()}…` : firstLine;
}

function revalidateQuery(queryId: string) {
  revalidatePath(`/client/support/${queryId}`);
  revalidatePath("/client/support");
  revalidatePath(`/superadmin/support/${queryId}`);
  revalidatePath("/superadmin/support");
}

// CU-004-002: iniciarConsulta(idCliente, texto).
export async function startQuery(prevState: unknown, formData: FormData): Promise<ActionResponse> {
  const client = await requireRole(UserRole.CLIENT);
  if (!client) return UNAUTHORIZED;

  const fields = getFormFields(formData, ["text"]);
  const validated = supportMessageSchema.safeParse(fields);
  if (!validated.success) {
    return { success: false, message: "Revisá los campos marcados", errors: fieldErrors(validated.error), fields };
  }
  const { text } = validated.data;

  let queryId: string;
  try {
    await connectToDB();
    const query = await SupportQuery.create({
      client: client.id,
      number: await nextCounterValue("supportQuery"),
      subject: subjectOf(text),
    });
    queryId = query._id.toString();
    await SupportMessage.create({ query: query._id, author: MessageAuthor.CLIENT, text });
    await elaborateAssistantReply(query._id);
  } catch {
    return { success: false, message: "No se pudo enviar la consulta", fields };
  }

  revalidatePath("/client/support");
  redirect(`/client/support/${queryId}`);
}

// CU-004-003: enviarMensaje(idConsulta, texto).
export async function sendMessage(prevState: unknown, formData: FormData): Promise<ActionResponse> {
  const client = await requireRole(UserRole.CLIENT);
  if (!client) return UNAUTHORIZED;

  const parsedId = objectIdSchema.safeParse(formData.get("queryId"));
  if (!parsedId.success) return QUERY_NOT_FOUND;
  const queryId = parsedId.data;

  const fields = getFormFields(formData, ["text"]);
  const validated = supportMessageSchema.safeParse(fields);
  if (!validated.success) {
    return { success: false, message: "Revisá los campos marcados", errors: fieldErrors(validated.error), fields };
  }

  try {
    await connectToDB();
    const query = await SupportQuery.findOne({ _id: queryId, client: client.id }); // buscarPorId
    if (!query) return { ...QUERY_NOT_FOUND, fields };
    // admiteMensajes
    if (query.status === SupportQueryStatus.CLOSED) {
      return { success: false, message: "La consulta está cerrada: para recibir ayuda, iniciá una nueva.", fields };
    }

    await SupportMessage.create({ query: query._id, author: MessageAuthor.CLIENT, text: validated.data.text });
    // estaDerivada: an escalated query waits for the team, the assistant no longer answers.
    if (query.status === SupportQueryStatus.OPEN) await elaborateAssistantReply(query._id);
  } catch {
    return { success: false, message: "No se pudo enviar el mensaje", fields };
  }

  revalidateQuery(queryId);
  return { success: true };
}

// CU-004-004: prepararAtencionHumana(idConsulta). The dialog opens only for an open query.
export async function prepareHumanAttention(queryId: string): Promise<ActionResponse> {
  const client = await requireRole(UserRole.CLIENT);
  if (!client) return UNAUTHORIZED;
  if (!objectIdSchema.safeParse(queryId).success) return QUERY_NOT_FOUND;

  await connectToDB();
  const query = await SupportQuery.findOne({ _id: queryId, client: client.id }).select("status").lean(); // buscarPorId
  if (!query) return QUERY_NOT_FOUND;
  return query.status === SupportQueryStatus.OPEN ? { success: true } : QUERY_NOT_OPEN; // estaAbierta
}

// The client asks for a person, by themselves or from the assistant's offer.
const HUMAN_ATTENTION_REASONS = [EscalationReason.CLIENT_REQUEST, EscalationReason.ASSISTANT_UNRESOLVED];

// CU-004-004: solicitarAtencionHumana(idConsulta, motivo).
export async function requestHumanAttention(queryId: string, reason: EscalationReason): Promise<ActionResponse> {
  const client = await requireRole(UserRole.CLIENT);
  if (!client) return UNAUTHORIZED;
  if (!objectIdSchema.safeParse(queryId).success) return QUERY_NOT_FOUND;
  if (!HUMAN_ATTENTION_REASONS.includes(reason)) return { success: false, message: "Motivo inválido" };

  try {
    await connectToDB();
    const result = await escalateQuery(queryId, client.id, reason);
    if (!result.success) return result;
  } catch {
    return { success: false, message: "No se pudo derivar la consulta" };
  }

  revalidateQuery(queryId);
  return { success: true };
}

// CU-004-002, 1.A: solicitarCancelacionFueraDePlazo(idCliente, idReserva). The
// query is registered with the booking and escalated at once, without the assistant.
export async function requestOutOfTermCancellation(bookingId: string): Promise<ActionResponse> {
  const client = await requireRole(UserRole.CLIENT);
  if (!client) return UNAUTHORIZED;
  if (!objectIdSchema.safeParse(bookingId).success) return { success: false, message: "Reserva no encontrada" };

  let queryId: string;
  try {
    await connectToDB();
    const booking = await Booking.findOne({ _id: bookingId, client: client.id }).populate<{ slot: IAvailabilitySlotSchema }>("slot"); // buscarPorId
    if (!booking) return { success: false, message: "Reserva no encontrada" };

    // Only a confirmed booking whose withdrawal window has passed.
    const lapsed = currentBookingStatus(booking, booking.slot) === BookingStatus.CONFIRMED && !booking.canBeCancelled();
    if (!lapsed) return { success: false, message: "La reserva no está fuera del plazo de arrepentimiento" };

    const query = await SupportQuery.create({
      client: client.id,
      booking: booking._id,
      number: await nextCounterValue("supportQuery"),
      subject: OUT_OF_TERM_SUBJECT,
    }); // new(idCliente, asunto, idReserva)
    queryId = query._id.toString();
    await escalateQuery(queryId, client.id, EscalationReason.OUT_OF_TERM_CANCELLATION);
  } catch {
    return { success: false, message: "No se pudo enviar la solicitud" };
  }

  revalidatePath("/client/support");
  redirect(`/client/support/${queryId}`);
}

// CU-004-005: confirmarResolucion(idConsulta). The client closes the query from
// any status but closed; the team hears of it if the query was already theirs.
export async function confirmResolution(queryId: string): Promise<ActionResponse> {
  const client = await requireRole(UserRole.CLIENT);
  if (!client) return UNAUTHORIZED;
  if (!objectIdSchema.safeParse(queryId).success) return QUERY_NOT_FOUND;

  try {
    await connectToDB();
    const query = await SupportQuery.findOne({ _id: queryId, client: client.id }); // buscarPorId
    if (!query) return QUERY_NOT_FOUND;
    if (query.status === SupportQueryStatus.CLOSED) return { success: false, message: "La consulta ya está cerrada" };

    const wasEscalated = query.status !== SupportQueryStatus.OPEN;
    // cerrar(fechaResolucion)
    query.status = SupportQueryStatus.CLOSED;
    query.resolvedAt = new Date();
    query.closedByClient = true;
    await query.save();

    if (wasEscalated) {
      subscribeNotifiers(query);
      await query.notifySubscribers("CLOSED_BY_CLIENT");
    }
  } catch {
    return { success: false, message: "No se pudo cerrar la consulta" };
  }

  revalidateQuery(queryId);
  return { success: true };
}

// CU-004-006: calificarAtencion(idConsulta, puntaje, comentario). A closed query
// is rated once.
export async function rateAttention(prevState: unknown, formData: FormData): Promise<ActionResponse> {
  const client = await requireRole(UserRole.CLIENT);
  if (!client) return UNAUTHORIZED;

  const parsedId = objectIdSchema.safeParse(formData.get("queryId"));
  if (!parsedId.success) return QUERY_NOT_FOUND;
  const queryId = parsedId.data;

  const fields = getFormFields(formData, ["score", "comment"]);
  const validated = ratingSchema.safeParse(fields);
  if (!validated.success) {
    return { success: false, message: "Revisá los campos marcados", errors: fieldErrors(validated.error), fields };
  }

  try {
    await connectToDB();
    const query = await SupportQuery.findOne({ _id: queryId, client: client.id }); // buscarPorId
    if (!query) return { ...QUERY_NOT_FOUND, fields };
    // admiteCalificacion
    if (query.status !== SupportQueryStatus.CLOSED || query.score !== undefined) {
      return { success: false, message: "La consulta ya no admite calificación", fields };
    }

    // calificar(puntaje, comentario)
    query.score = validated.data.score;
    query.ratingComment = validated.data.comment;
    await query.save();
  } catch {
    return { success: false, message: "No se pudo registrar la calificación", fields };
  }

  revalidateQuery(queryId);
  redirect("/client/support?saved=rated");
}

const QUERY_NOT_IN_PROGRESS: ActionResponse = { success: false, message: "La consulta no está en atención" };
const QUERY_NOT_ASSIGNED: ActionResponse = { success: false, message: "La consulta la atiende otro Super Admin" };

// The Super Admin takes an escalated query: it is now in progress and assigned
// to them. Only they act on it from then on.
export async function takeQuery(queryId: string): Promise<ActionResponse> {
  const superadmin = await requireRole(UserRole.SUPERADMIN);
  if (!superadmin) return UNAUTHORIZED;
  if (!objectIdSchema.safeParse(queryId).success) return QUERY_NOT_FOUND;

  try {
    await connectToDB();
    // Conditional on the status, so two Super Admins cannot take it at once.
    const query = await SupportQuery.findOneAndUpdate(
      { _id: queryId, status: SupportQueryStatus.ESCALATED },
      { status: SupportQueryStatus.IN_PROGRESS, superadmin: superadmin.id }
    );
    if (!query) return { success: false, message: "La consulta ya no está derivada" };
  } catch {
    return { success: false, message: "No se pudo atender la consulta" };
  }

  revalidateQuery(queryId);
  return { success: true, message: "La consulta quedó en atención" };
}

// The team answers in a query in progress; the client is notified.
export async function replyToQuery(prevState: unknown, formData: FormData): Promise<ActionResponse> {
  const superadmin = await requireRole(UserRole.SUPERADMIN);
  if (!superadmin) return UNAUTHORIZED;

  const parsedId = objectIdSchema.safeParse(formData.get("queryId"));
  if (!parsedId.success) return QUERY_NOT_FOUND;
  const queryId = parsedId.data;

  const fields = getFormFields(formData, ["text"]);
  const validated = supportMessageSchema.safeParse(fields);
  if (!validated.success) {
    return { success: false, message: "Revisá los campos marcados", errors: fieldErrors(validated.error), fields };
  }

  try {
    await connectToDB();
    const query = await SupportQuery.findById(queryId);
    if (!query) return { ...QUERY_NOT_FOUND, fields };
    if (query.status !== SupportQueryStatus.IN_PROGRESS) return { ...QUERY_NOT_IN_PROGRESS, fields };
    if (query.superadmin?.toString() !== superadmin.id) return { ...QUERY_NOT_ASSIGNED, fields };

    await SupportMessage.create({ query: query._id, author: MessageAuthor.TEAM, text: validated.data.text });

    subscribeNotifiers(query);
    await query.notifySubscribers("TEAM_REPLIED");
  } catch {
    return { success: false, message: "No se pudo enviar el mensaje", fields };
  }

  revalidateQuery(queryId);
  return { success: true };
}

// The Super Admin records the resolution of a query in progress, which closes
// it; the client is notified and can rate the attention.
export async function registerResolution(prevState: unknown, formData: FormData): Promise<ActionResponse> {
  const superadmin = await requireRole(UserRole.SUPERADMIN);
  if (!superadmin) return UNAUTHORIZED;

  const parsedId = objectIdSchema.safeParse(formData.get("queryId"));
  if (!parsedId.success) return QUERY_NOT_FOUND;
  const queryId = parsedId.data;

  const fields = getFormFields(formData, ["resolution"]);
  const validated = resolutionSchema.safeParse(fields);
  if (!validated.success) {
    return { success: false, message: "Revisá los campos marcados", errors: fieldErrors(validated.error), fields };
  }

  try {
    await connectToDB();
    const query = await SupportQuery.findById(queryId);
    if (!query) return { ...QUERY_NOT_FOUND, fields };
    if (query.status !== SupportQueryStatus.IN_PROGRESS) return { ...QUERY_NOT_IN_PROGRESS, fields };
    if (query.superadmin?.toString() !== superadmin.id) return { ...QUERY_NOT_ASSIGNED, fields };

    query.status = SupportQueryStatus.CLOSED;
    query.resolution = validated.data.resolution;
    query.resolvedAt = new Date();
    query.closedByClient = false;
    await query.save();

    subscribeNotifiers(query);
    await query.notifySubscribers("RESOLVED");
  } catch {
    return { success: false, message: "No se pudo registrar la resolución", fields };
  }

  revalidateQuery(queryId);
  redirect("/superadmin/support?saved=resolved");
}

// Reserva.cancelarFueraDePlazo(): agreed with the administration, the Super Admin
// cancels the confirmed booking of a query in progress after its withdrawal
// window. The query stays in progress until its resolution is recorded.
export async function cancelOutOfTermBooking(queryId: string): Promise<ActionResponse> {
  const superadmin = await requireRole(UserRole.SUPERADMIN);
  if (!superadmin) return UNAUTHORIZED;
  if (!objectIdSchema.safeParse(queryId).success) return QUERY_NOT_FOUND;

  try {
    await connectToDB();
    const query = await SupportQuery.findById(queryId).select("status booking superadmin").lean();
    if (!query) return QUERY_NOT_FOUND;
    if (query.status !== SupportQueryStatus.IN_PROGRESS) return QUERY_NOT_IN_PROGRESS;
    if (query.superadmin?.toString() !== superadmin.id) return QUERY_NOT_ASSIGNED;

    const booking = query.booking && (await Booking.findById(query.booking).populate<{ slot: LoadedSlot }>("slot"));
    if (!booking || currentBookingStatus(booking, booking.slot) !== BookingStatus.CONFIRMED) {
      return { success: false, message: "La reserva ya no está confirmada" };
    }

    booking.cancelOutOfTerm();
    await booking.save();
    await releaseSlot(booking.slot._id.toString());
    await resolveLinkedEvent(booking._id);

    booking.depopulate("slot");
    subscribeNotifiers(booking);
    await booking.notifySubscribers("CANCELLED_OUT_OF_TERM");
  } catch (error) {
    if (error instanceof StateError) return { success: false, message: error.message };
    return { success: false, message: "No se pudo cancelar la reserva" };
  }

  revalidateQuery(queryId);
  revalidatePath("/client/bookings", "layout");
  revalidatePath("/client/events", "layout");
  revalidatePath("/explore", "layout");
  revalidatePath("/admin/spaces", "layout");
  return { success: true, message: "Reserva cancelada" };
}

// CU-004-009: derivarConsulta(idConsulta, motivo). The query keeps the whole
// conversation; the assistant notice and the Super Admin notification follow.
async function escalateQuery(queryId: string, clientId: string, reason: EscalationReason): Promise<ActionResponse> {
  const query = await SupportQuery.findOne({ _id: queryId, client: clientId }); // buscarPorId
  if (!query) return QUERY_NOT_FOUND;
  if (query.status !== SupportQueryStatus.OPEN) return QUERY_NOT_OPEN;

  // derivar(motivo)
  query.status = SupportQueryStatus.ESCALATED;
  query.escalationReason = reason;
  query.escalatedAt = new Date();
  await query.save();

  await SupportMessage.create({ query: query._id, author: MessageAuthor.ASSISTANT, text: ESCALATION_NOTICE });

  subscribeNotifiers(query);
  await query.notifySubscribers("ESCALATED");
  return { success: true };
}

interface LeanSlot {
  _id: Types.ObjectId;
  space: Types.ObjectId;
  startsAt: Date;
  endsAt: Date;
}

// CU-004-008: elaborarRespuesta(idConsulta). The conversation, the related
// published articles and the context of the client (read from each owning
// entity, and only this client's) go to the provider; its reply is stored with
// the articles it used. When it cannot solve the query, or does not answer, the
// assistant offers to talk to a person.
async function elaborateAssistantReply(queryId: Types.ObjectId) {
  const query = await SupportQuery.findById(queryId).select("client").lean(); // buscarPorId
  if (!query) return;
  const clientId = query.client.toString();

  const messages = await SupportMessage.find({ query: queryId }).sort({ createdAt: 1 }).lean(); // buscarPorConsulta
  const lastClientMessage = messages.findLast((message) => message.author === MessageAuthor.CLIENT);
  const articles = (await findPublishedArticles(lastClientMessage?.text)).slice(0, RELATED_ARTICLES); // buscarPublicadosRelacionados

  const client = await User.findById(clientId).select("firstname").lean(); // Cliente.buscarPorId
  const subscription = await findCurrentSubscription(clientId); // Suscripcion.buscarVigentePorCliente
  const bookings = await Booking.find({ client: clientId }).lean(); // Reserva.buscarPorCliente
  const events = await Event.find({ client: clientId }).select("name date status").lean(); // Evento.buscarPorCliente

  const slots = await AvailabilitySlot.find({ _id: { $in: bookings.map((booking) => booking.slot) } }).lean<LeanSlot[]>();
  const spaces = await Space.find({ _id: { $in: slots.map((slot) => slot.space) } }).select("name").lean();

  const context: AssistantRequest["context"] = {
    client: { firstname: client?.firstname ?? "" },
    plan: subscription && {
      name: PLANS[subscription.plan].name,
      endDate: subscription.endDate,
      cancellationScheduled: subscription.status === SubscriptionStatus.CANCELLATION_SCHEDULED,
      activeEvents: await countActiveEvents(clientId),
      activeEventLimit: activeEventLimit(subscription),
    },
    bookings: bookings
      .flatMap((booking) => {
        const slot = slots.find((item) => item._id.equals(booking.slot));
        const space = slot && spaces.find((item) => item._id.equals(slot.space));
        if (!slot || !space) return [];
        const status = currentBookingStatus(booking, slot);
        return [
          {
            spaceName: space.name,
            startsAt: slot.startsAt,
            status,
            paymentDueAt: booking.paymentDueAt,
            withdrawalLimit:
              status === BookingStatus.CONFIRMED && booking.confirmedAt
                ? withdrawalLimit(booking.confirmedAt, slot.startsAt)
                : undefined,
          },
        ];
      })
      .sort((first, second) => first.startsAt.getTime() - second.startsAt.getTime()),
    events: events.map((event) => ({ name: event.name, date: event.date, status: event.status as EventStatus })),
  };

  let reply: { text: string; helpArticles: string[] };
  try {
    const result = await elaborateReply({
      messages: messages.map((message) => ({ author: message.author, text: message.text })),
      articles: articles.map((article) => ({
        id: article._id.toString(),
        title: article.title,
        content: article.content,
        score: article.score,
      })),
      context,
    });
    reply = result.resolved
      ? { text: result.text, helpArticles: result.articleIds }
      : { text: UNRESOLVED_REPLY, helpArticles: [] };
  } catch {
    reply = { text: UNAVAILABLE_REPLY, helpArticles: [] };
  }

  await SupportMessage.create({ query: queryId, author: MessageAuthor.ASSISTANT, ...reply }); // new(idConsulta, ASISTENTE, …)
}
