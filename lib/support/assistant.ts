import { formatDayMonth, formatLongDate, formatNumericDate, formatTime } from "@/lib/date-format";
import { BookingStatus, EventStatus, MessageAuthor } from "@/lib/enums";

// What the control hands to the AI provider: the conversation, the related
// published articles and the context of the client, never data of other users.
export interface AssistantRequest {
  messages: { author: MessageAuthor; text: string }[];
  articles: { id: string; title: string; content: string; score?: number }[];
  context: {
    client: { firstname: string };
    plan: { name: string; endDate: Date; cancellationScheduled: boolean; activeEvents: number; activeEventLimit: number } | null;
    // With the status as of now.
    bookings: {
      spaceName: string;
      startsAt: Date;
      status: BookingStatus;
      paymentDueAt: Date;
      // The last moment of the withdrawal window, for a confirmed booking.
      withdrawalLimit?: Date;
    }[];
    events: { name: string; date: Date; status: EventStatus }[];
  };
}

export interface AssistantReply {
  text: string;
  articleIds: string[];
  // False when the query cannot be solved with the information available.
  resolved: boolean;
}

const CLARIFICATION_REPLY =
  "No terminé de entender tu consulta. Puedo ayudarte con el pago de tus reservas, con su cancelación y reintegro, o con tu plan y tus eventos. ¿Me contás con más detalle qué necesitás?";

// The minimum text search relevance for an article to answer by itself.
const MIN_ARTICLE_SCORE = 1;

type Intent = "CANCELLATION" | "PAYMENT" | "PLAN";

// Checked in this order: "cancelar una reserva pendiente de pago" is a cancellation.
const INTENT_KEYWORDS: [Intent, RegExp][] = [
  ["CANCELLATION", /\b(cancel\w*|arrepent\w*|reintegr\w*|reembols\w*|devoluci\w*)/],
  ["PAYMENT", /\b(pagar\w*|pago\w*|pague\w*|abon\w*|venc\w*)/],
  ["PLAN", /\b(plan|planes|premium|profesional|limite|suscripci\w*)/],
];

function normalize(text: string): string {
  return text
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase();
}

function detectIntent(text: string): Intent | null {
  const normalized = normalize(text);
  return INTENT_KEYWORDS.find(([, keywords]) => keywords.test(normalized))?.[0] ?? null;
}

const bookingName = (booking: AssistantRequest["context"]["bookings"][number]) =>
  `tu reserva en ${booking.spaceName} del ${formatDayMonth(booking.startsAt.toISOString())}`;

function capitalize(text: string): string {
  return text.charAt(0).toUpperCase() + text.slice(1);
}

function paymentReply({ bookings }: AssistantRequest["context"]): string {
  const pending = bookings.filter((booking) => booking.status === BookingStatus.PENDING_PAYMENT);
  if (pending.length === 0) {
    return "No tenés reservas pendientes de pago: las que ya pagaste figuran como confirmadas en Mis Reservas.";
  }
  const sentences = pending.map((booking) => {
    const due = booking.paymentDueAt.toISOString();
    return `${capitalize(bookingName(booking))} está pendiente de pago y vence el ${formatDayMonth(due)} a las ${formatTime(due)}.`;
  });
  return `${sentences.join(" ")} El botón "Pagar" está en Mis Reservas, en la fila de la reserva.`;
}

function cancellationReply({ bookings }: AssistantRequest["context"]): string {
  const now = new Date();
  const sentences = bookings.flatMap((booking) => {
    if (booking.status === BookingStatus.PENDING_PAYMENT) {
      return [`${capitalize(bookingName(booking))} está pendiente de pago: podés cancelarla sin costo desde Mis Reservas.`];
    }
    if (booking.status !== BookingStatus.CONFIRMED || !booking.withdrawalLimit) return [];
    const limit = formatNumericDate(booking.withdrawalLimit.toISOString());
    return booking.withdrawalLimit >= now
      ? [`Podés cancelar sin costo ${bookingName(booking)} hasta el ${limit}, con "Cancelar" en Mis Reservas. El reintegro del total lo gestiona el equipo de Conflux.`]
      : [`El plazo de arrepentimiento de ${bookingName(booking)} venció el ${limit}. Desde "Cancelar" en Mis Reservas podés solicitar la cancelación al equipo.`];
  });
  return sentences.length > 0 ? sentences.join(" ") : "No tenés reservas pendientes de pago ni confirmadas para cancelar.";
}

function planReply({ plan }: AssistantRequest["context"]): string {
  if (!plan) {
    return "No tenés un plan vigente. Con el plan Premium o el Profesional podés gestionar tus eventos y sus invitados.";
  }
  const until = formatLongDate(plan.endDate.toISOString());
  const reply = `Tenés el plan ${plan.name} vigente hasta el ${until}, con ${plan.activeEvents} de ${plan.activeEventLimit} eventos activos.`;
  return plan.cancellationScheduled ? `${reply} La baja ya está programada para esa fecha.` : reply;
}

const INTENT_REPLIES: Record<Intent, (context: AssistantRequest["context"]) => string> = {
  PAYMENT: paymentReply,
  CANCELLATION: cancellationReply,
  PLAN: planReply,
};

//! Ask Claude Haiku 5.5 through the Anthropic API instead: this mock answers a few
//! known intents with the client's data, or with the first paragraph of the most
//! relevant article, and otherwise asks back once and then reports it could not
//! solve the query.
export async function elaborateReply({ messages, articles, context }: AssistantRequest): Promise<AssistantReply> {
  const lastMessage = messages.findLast((message) => message.author === MessageAuthor.CLIENT)?.text ?? "";
  const [topArticle] = articles;

  const intent = detectIntent(lastMessage);
  if (intent) {
    return { text: INTENT_REPLIES[intent](context), articleIds: topArticle ? [topArticle.id] : [], resolved: true };
  }

  if (topArticle && (topArticle.score ?? 0) >= MIN_ARTICLE_SCORE) {
    const [firstParagraph] = topArticle.content.split(/\n\s*\n/);
    return { text: firstParagraph.trim(), articleIds: [topArticle.id], resolved: true };
  }

  // A real model asks back once before giving up on a vague message.
  const alreadyAsked = messages.some(
    (message) => message.author === MessageAuthor.ASSISTANT && message.text === CLARIFICATION_REPLY
  );
  if (!alreadyAsked) return { text: CLARIFICATION_REPLY, articleIds: [], resolved: true };

  return { text: "", articleIds: [], resolved: false };
}
