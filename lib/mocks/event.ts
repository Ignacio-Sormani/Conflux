import {
  EventStatus,
  GuestInvitationStatus,
  SubscriptionPlan,
  SubscriptionStatus,
} from "@/lib/enums";
import {
  EventType,
  SubscriptionMode,
  TaskStatus,
  type Client,
  type CostItem,
  type Event,
  type Invitation,
  type ItineraryActivity,
  type Task,
} from "@/lib/mocks/types";

// Reference "today" for mock data, so task status and countdowns stay
// coherent no matter when the screens are captured.
export const MOCK_TODAY = "2026-11-04T10:00:00-03:00";

export const MOCK_CLIENT: Client = {
  id: "client-lucia",
  firstname: "Lucía",
  lastname: "Fernández",
  email: "lucia.fernandez@mail.com",
  subscription: {
    plan: SubscriptionPlan.PREMIUM,
    mode: SubscriptionMode.MONTHLY,
    startsAt: "2026-10-12T00:00:00-03:00",
    endsAt: "2026-11-12T00:00:00-03:00",
    status: SubscriptionStatus.ACTIVE,
  },
};

const EVENT_DATE = "2026-12-12";
const EVENT_START = `${EVENT_DATE}T21:00:00-03:00`;

function dueDate(daysBeforeEvent: number): string {
  const d = new Date(`${EVENT_DATE}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() - daysBeforeEvent);
  return `${d.toISOString().slice(0, 10)}T12:00:00-03:00`;
}

function task(
  index: number,
  name: string,
  owner: string,
  daysBeforeEvent: number,
  status: TaskStatus
): Task {
  return {
    id: `task-${index}`,
    name,
    owner,
    daysBeforeEvent,
    dueDate: dueDate(daysBeforeEvent),
    status,
  };
}

const TASKS: Task[] = [
  task(1, "Reservar el salón", "Lucía", 120, TaskStatus.COMPLETED),
  task(2, "Armar la lista de invitados", "Lucía y Martín", 90, TaskStatus.COMPLETED),
  task(3, "Contratar fotografía y video", "Martín", 75, TaskStatus.COMPLETED),
  task(4, "Elegir el menú con el catering", "Lucía", 60, TaskStatus.COMPLETED),
  task(5, "Enviar las invitaciones por correo", "Lucía", 50, TaskStatus.COMPLETED),
  task(6, "Prueba de vestido", "Lucía", 35, TaskStatus.IN_PROGRESS),
  task(7, "Definir la música con el DJ", "Martín", 30, TaskStatus.PENDING),
  task(8, "Enviar recordatorio a quienes no confirmaron", "Lucía", 21, TaskStatus.PENDING),
  task(9, "Armar la distribución de mesas", "Lucía y Martín", 14, TaskStatus.PENDING),
  task(10, "Confirmar horarios con el salón", "Martín", 7, TaskStatus.PENDING),
  task(11, "Pagar el saldo de proveedores", "Martín", 3, TaskStatus.PENDING),
];

const ITINERARY: ItineraryActivity[] = [
  { id: "act-1", startTime: "21:00", endTime: "22:00", name: "Recepción", description: "Cóctel de bienvenida en la terraza.", order: 1 },
  { id: "act-2", startTime: "22:00", endTime: "22:30", name: "Entrada de los novios", description: "Ingreso al salón y primer brindis.", order: 2 },
  { id: "act-3", startTime: "22:30", endTime: "00:00", name: "Cena", description: "Plato principal y palabras de los padrinos.", order: 3 },
  { id: "act-4", startTime: "00:00", endTime: "00:30", name: "Vals y torta", description: "Vals con la familia y corte de la torta.", order: 4 },
  { id: "act-5", startTime: "00:30", endTime: "04:00", name: "Fiesta", description: "Pista abierta con DJ.", order: 5 },
  { id: "act-6", startTime: "04:00", endTime: "05:00", name: "Mesa dulce y cierre", description: "Mesa dulce y despedida.", order: 6 },
];

const COSTS: CostItem[] = [
  { id: "cost-1", category: "Espacio", description: "Salón Imperial con Pack Fiesta Total", plannedArs: 6_150_000, actualArs: 6_346_333, paidArs: 6_346_333 },
  { id: "cost-2", category: "Fotografía", description: "Foto y video", plannedArs: 1_350_000, actualArs: 1_425_000, paidArs: 450_000 },
  { id: "cost-3", category: "Vestuario", description: "Vestido y traje", plannedArs: 1_800_000, actualArs: 1_650_000, paidArs: 1_050_000 },
  { id: "cost-4", category: "Decoración", description: "Flores para la ceremonia", plannedArs: 600_000, actualArs: 0, paidArs: 0 },
  { id: "cost-5", category: "Souvenirs", description: "Recuerdos para los invitados", plannedArs: 375_000, actualArs: 345_000, paidArs: 345_000 },
];

// 50 first names, so the 36 members of a family never repeat one.
const FIRST_NAMES = [
  "Ana", "Carlos", "Rosa", "Juan", "Laura", "Mateo", "Florencia", "Tomás",
  "Camila", "Joaquín", "Micaela", "Santiago", "Julieta", "Facundo", "Agustina",
  "Lucas", "Victoria", "Benjamín", "Milagros", "Ignacio", "Paula", "Franco",
  "Daniela", "Emiliano", "Carla", "Martina", "Nicolás", "Sofía", "Gonzalo",
  "Valentina", "Marcelo", "Silvia", "Hugo", "Graciela", "Raúl", "Mónica",
  "Jorge", "Norma", "Alberto", "Susana", "Diego", "Lorena", "Pablo", "Natalia",
  "Sebastián", "Romina", "Andrés", "Verónica", "Federico", "Mariana",
];

const UNIQUE_LAST_NAMES = [
  "Pérez", "Díaz", "López", "Sánchez", "Romero", "Álvarez", "Torres", "Ruiz",
  "Benítez", "Acosta", "Medina", "Herrera", "Suárez", "Aguirre", "Molina",
  "Castro", "Ortiz", "Silva", "Rojas", "Morales", "Giménez", "Sosa", "Luna",
  "Juárez", "Cabrera", "Domínguez", "Vega", "Navarro", "Peralta", "Ramos",
  "Méndez", "Carrizo", "Figueroa", "Correa", "Cáceres", "Vázquez", "Ledesma",
  "Villalba", "Moreno", "Blanco", "Ibáñez", "Arias", "Ponce", "Godoy", "Ojeda",
  "Maldonado", "Coronel", "Paz", "Campos", "Ávila", "Mansilla", "Ferrari",
  "Russo", "Costa", "Moretti", "Galli", "Marino", "Conti", "Rinaldi", "Bruno",
  "Esposito", "Greco", "Colombo", "Sarmiento", "Toledo", "Olmos", "Barrios",
  "Bustos", "Miranda", "Aguilar", "Escobar", "Funes", "Gutiérrez", "Martínez",
  "Rodríguez", "García", "González", "Pereyra",
];

const GUEST_PLAN: { description: string | null; count: number; familySurnames?: string[] }[] = [
  { description: "Familia de Lucía", count: 36, familySurnames: ["Fernández", "Ríos", "Bianchi", "Paredes"] },
  { description: "Familia de Martín", count: 36, familySurnames: ["Gómez", "Lombardi", "Quiroga", "Ferreyra"] },
  { description: "Amigos de Lucía", count: 28 },
  { description: "Amigos de Martín", count: 28 },
  { description: "Trabajo de Martín", count: 14 },
  { description: null, count: 8 },
];

const TOTAL_GUESTS = GUEST_PLAN.reduce((sum, part) => sum + part.count, 0);

// The rank spreads the statuses across the guest list (37 and 150 are
// coprime, so every rank appears once).
function guestStatus(index: number): GuestInvitationStatus {
  const rank = (index * 37) % TOTAL_GUESTS;
  if (rank < 128) return GuestInvitationStatus.CONFIRMED;
  if (rank < 137) return GuestInvitationStatus.PENDING;
  if (rank < 144) return GuestInvitationStatus.DECLINED;
  return GuestInvitationStatus.NOT_SENT;
}

function toEmail(firstname: string, lastname: string): string {
  return (
    `${firstname}.${lastname}`
      .normalize("NFD")
      .replace(/[̀-ͯ]/g, "")
      .toLowerCase() + "@mail.com"
  );
}

// Guest codes are six random characters without the confusable ones (0, O,
// 1, I, L). The mock derives them from the index so captures stay stable:
// 48271 is coprime with 31^6, so every index maps to a different code.
const CODE_ALPHABET = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";

function guestCode(index: number): string {
  let n = ((index + 1) * 48271) % CODE_ALPHABET.length ** 6;
  let code = "";
  for (let i = 0; i < 6; i++) {
    code += CODE_ALPHABET[n % CODE_ALPHABET.length];
    n = Math.floor(n / CODE_ALPHABET.length);
  }
  return code;
}

function buildInvitations(): Invitation[] {
  const invitations: Invitation[] = [];
  let uniqueSurnameCursor = 0;

  for (const part of GUEST_PLAN) {
    for (let member = 0; member < part.count; member++) {
      const index = invitations.length;
      const firstname = FIRST_NAMES[index % FIRST_NAMES.length];
      const lastname = part.familySurnames
        ? part.familySurnames[member % part.familySurnames.length]
        : UNIQUE_LAST_NAMES[uniqueSurnameCursor++];
      const status = guestStatus(index);
      // A few older relatives have no email, so the client records their
      // answer. An invitation waiting for an answer was emailed, so it has one.
      const hasEmail =
        !part.familySurnames || member % 9 !== 4 || status === GuestInvitationStatus.PENDING;
      const sent = hasEmail && status !== GuestInvitationStatus.NOT_SENT;
      const answered =
        status === GuestInvitationStatus.CONFIRMED || status === GuestInvitationStatus.DECLINED;
      const respondedDay = 10 + (index % 20);

      invitations.push({
        id: `guest-${index + 1}`,
        firstname,
        lastname,
        description:
          part.familySurnames && part.description
            ? `${part.description}, mesa ${Math.floor(member / 10) + 1}`
            : part.description,
        email: hasEmail ? toEmail(firstname, lastname) : null,
        phone: null,
        code: sent ? guestCode(index) : null,
        status,
        // Guests without email cannot answer from the event page, so the client loads it.
        responseByClient: answered && !hasEmail,
        respondedAt: answered
          ? `2026-10-${String(respondedDay).padStart(2, "0")}T18:00:00-03:00`
          : null,
        lastSentAt: sent ? "2026-10-08T10:00:00-03:00" : null,
        checkedInAt: null,
      });
    }
  }
  return invitations;
}

export const MOCK_EVENT: Event = {
  id: "evt-lucia-martin",
  name: "Casamiento de Lucía y Martín",
  description: "Fiesta de casamiento en el Salón Imperial.",
  type: EventType.WEDDING,
  date: EVENT_START,
  maxCapacity: 150,
  status: EventStatus.CONFIRMED,
  publicPageText:
    "¡Nos casamos! Queremos compartir este día con vos. Confirmá tu asistencia antes del 20 de noviembre.",
  bookingId: "bk-lucia-martin",
  tasks: TASKS,
  itinerary: ITINERARY,
  costs: COSTS,
  invitations: buildInvitations(),
};
