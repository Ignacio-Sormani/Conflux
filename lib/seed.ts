import { connectToDB } from "@/lib/database";
import mongoose, { type Types } from "mongoose";
import {
  User,
  Administration,
  AvailabilitySlot,
  Booking,
  BookingItem,
  Event,
  Guest,
  HelpArticle,
  MessageTemplate,
  Notification,
  Pack,
  Payment,
  Service,
  Space,
  Subscription,
} from "@/models";
import { DAY_MS } from "@/lib/argentina-time";
import { usdToArs } from "@/lib/currency";
import { CHANGE_TYPE, type Change } from "@/lib/notifications/changes";
import { describeChange } from "@/lib/notifications/messages";
import { PLANS } from "@/lib/plans";
import { calculateBookingTotal } from "@/lib/pricing/booking-pricing";
import { Pack as PricedPack, Service as PricedService } from "@/lib/pricing/service-component";
import {
  BookingStatus,
  CommunicationType,
  EventStatus,
  InvitationStatus,
  SlotStatus,
  SpaceCategory,
  SubscriptionPlan,
  SubscriptionStatus,
  UserRole,
} from "./enums";
import bcrypt from "bcryptjs";

// Every date is relative to the moment the seed runs.
const daysAgo = (days: number) => new Date(Date.now() - days * DAY_MS);

function daysFromNow(days: number, hour: number) {
  const date = new Date();
  date.setDate(date.getDate() + days);
  date.setHours(hour, 0, 0, 0);
  return date;
}

async function seed() {
  const seedPassword = process.env.SEED_PASSWORD;
  if (!seedPassword) {
    console.error("Set SEED_PASSWORD in .env before seeding");
    process.exit(1);
  }

  try {
    await connectToDB();
    console.log("Connected to MongoDB");

    // Every model registered by "@/models", so a new model is cleared without
    // listing it here. The collection is used directly to also remove
    // soft-deleted documents, and syncIndexes drops indexes the schemas no longer define.
    for (const model of Object.values(mongoose.connection.models)) {
      await model.collection.deleteMany({});
      await model.syncIndexes();
    }
    console.log("Collections cleared");

    const administration = await Administration.create({
      name: "Eventos del Litoral",
      address: "Av. Pellegrini 1234, Rosario",
      phone: "+543414567890",
      linkedPaymentAccount: "TEST-PAYMENT-ACCOUNT",
      isActive: true,
    });

    const account = {
      password: await bcrypt.hash(seedPassword, 10),
      isActive: true,
      activatedAt: new Date(),
    };
    const [professionalClient, premiumClient, , admin] = await User.create([
      { ...account, firstname: "Laura", lastname: "Benítez", email: "cliente.profesional@example.com", role: UserRole.CLIENT },
      { ...account, firstname: "Pablo", lastname: "Medina", email: "cliente.premium@example.com", role: UserRole.CLIENT },
      { ...account, firstname: "Lucía", lastname: "Fernández", email: "cliente.sinplan@example.com", role: UserRole.CLIENT },
      { ...account, firstname: "Martín", lastname: "Acosta", email: "admin@example.com", role: UserRole.ADMIN, administration: administration._id },
      { ...account, firstname: "Carolina", lastname: "Vega", email: "superadmin@example.com", role: UserRole.SUPERADMIN },
    ]);

    console.log("Users created");

    const subscriptionStart = new Date();
    const subscriptionEnd = new Date(subscriptionStart);
    subscriptionEnd.setMonth(subscriptionEnd.getMonth() + 1);

    const subscribers = [
      { client: premiumClient, plan: SubscriptionPlan.PREMIUM, reference: "MP-SEEDSUB01" },
      { client: professionalClient, plan: SubscriptionPlan.PROFESSIONAL, reference: "MP-SEEDSUB02" },
    ];
    for (const { client, plan, reference } of subscribers) {
      const subscription = await Subscription.create({
        client: client._id,
        plan,
        startDate: subscriptionStart,
        endDate: subscriptionEnd,
        status: SubscriptionStatus.ACTIVE,
      });
      await Payment.create({
        subscription: subscription._id,
        amount: usdToArs(PLANS[plan].monthlyPriceUsd),
        paymentMethod: "Mercado Pago",
        reference,
        date: subscriptionStart,
      });
    }

    console.log("Subscriptions created");

    const rosario = { administration: administration._id, city: "Rosario", province: "Santa Fe" };
    const [salonImperial, terrazaDelRio] = await Space.create([
      { ...rosario, name: "Salón Imperial", category: SpaceCategory.SOCIAL, capacity: 200, street: "Av. Pellegrini", number: "1234", description: "Salón de eventos con vista panorámica y terraza privada." },
      { ...rosario, name: "Terraza del Río", category: SpaceCategory.CORPORATE, capacity: 120, street: "Av. de la Costa", number: "450", description: "Terraza cubierta frente al río Paraná." },
      { ...rosario, name: "Quincho del Parque", category: SpaceCategory.RECREATIONAL, capacity: 60, street: "Av. Belgrano", number: "2100", description: "Quincho con parrilla y parque arbolado.", isActive: false },
    ]);

    await AvailabilitySlot.create([
      { space: salonImperial._id, startsAt: daysFromNow(12, 12), endsAt: daysFromNow(12, 17), basePrice: 450000 },
      { space: salonImperial._id, startsAt: daysFromNow(12, 20), endsAt: daysFromNow(13, 2), basePrice: 780000 },
      { space: salonImperial._id, startsAt: daysFromNow(17, 20), endsAt: daysFromNow(18, 2), basePrice: 820000 },
    ]);

    const [catering, dj] = await Service.create([
      { space: salonImperial._id, name: "Catering básico", price: 250000 },
      { space: salonImperial._id, name: "DJ y sonido", price: 150000 },
      { space: salonImperial._id, name: "Iluminación", price: 100000 },
    ]);
    const fiesta = await Pack.create({ space: salonImperial._id, name: "Pack Fiesta", discount: 10, components: [catering._id, dj._id] });

    console.log("Spaces created");

    const pricedFiesta = new PricedPack(fiesta._id.toString(), fiesta.name, fiesta.discount, [
      new PricedService(catering._id.toString(), catering.name, catering.price),
      new PricedService(dj._id.toString(), dj.name, dj.price),
    ]);

    // With a payment reference the booking is confirmed, paid the day it was
    // created; without one it is pending payment.
    async function seedBooking({
      client,
      space,
      startsInDays,
      basePrice,
      createdDaysAgo,
      withPack = false,
      reference,
    }: {
      client: typeof professionalClient;
      space: typeof salonImperial;
      startsInDays: number;
      basePrice: number;
      createdDaysAgo: number;
      withPack?: boolean;
      reference?: string;
    }) {
      const startsAt = daysFromNow(startsInDays, 20);
      const slot = await AvailabilitySlot.create({
        space: space._id,
        startsAt,
        endsAt: daysFromNow(startsInDays + 1, 2),
        basePrice,
        status: reference ? SlotStatus.RESERVED : SlotStatus.BLOCKED,
      });
      const total = calculateBookingTotal(basePrice, withPack ? [pricedFiesta] : []);
      const createdAt = daysAgo(createdDaysAgo);
      const booking = await Booking.create({
        client: client._id,
        slot: slot._id,
        status: reference ? BookingStatus.CONFIRMED : BookingStatus.PENDING_PAYMENT,
        spacePrice: total.spacePrice,
        totalAmount: total.totalAmount,
        commission: total.commission,
        paymentDueAt: new Date(Math.min(createdAt.getTime() + DAY_MS, startsAt.getTime() - DAY_MS)),
        confirmedAt: reference ? createdAt : undefined,
        createdAt,
      });
      await BookingItem.create(total.items.map((item) => ({ booking: booking._id, component: item.componentId, price: item.price })));
      if (reference) {
        await Payment.create({
          booking: booking._id,
          amount: total.totalAmount,
          paymentMethod: "Mercado Pago",
          reference,
          date: createdAt,
        });
      }
      return booking;
    }

    const laura = { client: professionalClient };
    // Still within its payment deadline.
    await seedBooking({ ...laura, space: salonImperial, startsInDays: 20, basePrice: 700000, createdDaysAgo: 0, withPack: true });
    // Within the withdrawal period, and it can be linked to an event.
    const withdrawable = await seedBooking({ ...laura, space: terrazaDelRio, startsInDays: 25, basePrice: 520000, createdDaysAgo: 2, reference: "MP-SEED0001" });
    // Out of the withdrawal period.
    const outOfTerm = await seedBooking({ ...laura, space: salonImperial, startsInDays: 40, basePrice: 820000, createdDaysAgo: 15, withPack: true, reference: "MP-SEED0002" });
    // Already held, so it can be rated. The screens show it as completed and the
    // scheduled job stores that status.
    await seedBooking({ ...laura, space: terrazaDelRio, startsInDays: -10, basePrice: 480000, createdDaysAgo: 30, reference: "MP-SEED0003" });
    // Past its payment deadline. The screens show it as cancelled, and the
    // scheduled job stores that status and releases the slot.
    await seedBooking({ ...laura, space: terrazaDelRio, startsInDays: 15, basePrice: 500000, createdDaysAgo: 2 });
    // Linking it to a new event shows the active event limit of the Premium plan.
    await seedBooking({ client: premiumClient, space: terrazaDelRio, startsInDays: 32, basePrice: 520000, createdDaysAgo: 1, reference: "MP-SEED0004" });

    console.log("Bookings created");

    // The data of the black-box test of adding a guest: a confirmed event with a
    // pending guest and a removed one, and another event of the same client.
    // Its maximum capacity is already reached, to try the capacity dialog.
    const wedding = await Event.create({
      client: professionalClient._id,
      name: "Casamiento de Lucía y Martín",
      description: "Ceremonia y fiesta",
      date: daysFromNow(10, 21),
      maxCapacity: 2,
      place: "Salón Imperial, Av. Pellegrini 1234, Rosario",
      pageText: "¡Nos casamos! Confirmá tu asistencia.",
      status: EventStatus.CONFIRMED,
    });
    // More than a week ago, so the pending guest can receive a reminder.
    const lastSentAt = daysAgo(8);
    const [, , marta, , sanchez] = await Guest.create([
      { event: wedding._id, firstname: "Rosa", lastname: "Díaz", email: "rosa.diaz@mail.com", description: "Tía de la novia, mesa 3", code: "K7M4QX", status: InvitationStatus.PENDING, lastSentAt },
      { event: wedding._id, firstname: "Hugo", lastname: "Ríos", email: "hugo.rios@mail.com", code: "P3W8ZD", status: InvitationStatus.VOIDED, lastSentAt },
      { event: wedding._id, firstname: "Marta", lastname: "Suárez", email: "marta.suarez@mail.com", description: "Familia del novio, mesa 2", code: "R9T2HN", status: InvitationStatus.CONFIRMED, respondedAt: daysAgo(3), lastSentAt },
      { event: wedding._id, firstname: "Pedro", lastname: "Núñez", description: "Amigo del novio", status: InvitationStatus.CONFIRMED, responseByClient: true, respondedAt: daysAgo(2) },
      { event: wedding._id, firstname: "Laura", lastname: "Sánchez", email: "laura.sanchez@mail.com", description: "Compañera de trabajo", code: "B6C5YJ", status: InvitationStatus.DECLINED, respondedAt: daysAgo(4), lastSentAt },
      { event: wedding._id, firstname: "Diego", lastname: "Ferreyra", email: "diego.ferreyra@mail.com", status: InvitationStatus.NOT_SENT },
    ]);

    const birthday = await Event.create({
      client: professionalClient._id,
      name: "Cumpleaños de Sofi",
      date: daysFromNow(30, 20),
      maxCapacity: 40,
      status: EventStatus.CREATED,
    });
    await Guest.create({ event: birthday._id, firstname: "Juan", lastname: "Sosa", email: "juan.sosa@mail.com", status: InvitationStatus.NOT_SENT });

    // Starts within 24 hours: check-in is open and the guest list is closed, so
    // the guests of each check-in case have to be here already.
    const congressDate = new Date(Date.now() + DAY_MS / 2);
    congressDate.setMinutes(0, 0, 0);
    const congress = await Event.create({
      client: professionalClient._id,
      name: "Congreso de Diseño",
      date: congressDate,
      maxCapacity: 100,
      place: "Centro de Convenciones, Rosario",
      status: EventStatus.CONFIRMED,
    });
    await Guest.create([
      { event: congress._id, firstname: "Valeria", lastname: "Gómez", email: "valeria.gomez@mail.com", code: "H4N7KD", status: InvitationStatus.CONFIRMED, respondedAt: daysAgo(6), lastSentAt },
      { event: congress._id, firstname: "Sofía", lastname: "Ledesma", email: "sofia.ledesma@mail.com", code: "T8J3VC", status: InvitationStatus.CONFIRMED, respondedAt: daysAgo(5), lastSentAt },
      { event: congress._id, firstname: "Martín", lastname: "Paz", email: "martin.paz@mail.com", code: "W2X9RT", status: InvitationStatus.PENDING, lastSentAt },
      { event: congress._id, firstname: "Bruno", lastname: "Costa", email: "bruno.costa@mail.com", code: "G6Y2MF", status: InvitationStatus.VOIDED, lastSentAt },
    ]);

    // As many active events as the Premium plan allows.
    const premiumEvents = ["Reunión de egresados", "Aniversario de la empresa", "Cena de fin de año", "Bautismo de Emma", "Fiesta de quince de Julieta"];
    await Event.create(
      premiumEvents.map((name, index) => ({
        client: premiumClient._id,
        name,
        date: daysFromNow(35 + index, 20),
        maxCapacity: 50,
        status: EventStatus.CREATED,
      }))
    );

    console.log("Events created");

    // The notifications of what the seeded data already went through, with the
    // same texts the application writes.
    async function seedNotification(recipient: typeof admin, change: Change, entityId: Types.ObjectId, createdAt: Date) {
      const { title, message } = await describeChange(change, entityId, recipient.role);
      await Notification.create({ user: recipient._id, type: CHANGE_TYPE[change], title, message, createdAt });
    }
    await seedNotification(professionalClient, "PAID", outOfTerm._id, daysAgo(15));
    await seedNotification(professionalClient, "GUEST_DECLINED", sanchez._id, daysAgo(4));
    await seedNotification(professionalClient, "GUEST_CONFIRMED", marta._id, daysAgo(3));
    await seedNotification(professionalClient, "PAID", withdrawable._id, daysAgo(2));
    await seedNotification(admin, "PAID", outOfTerm._id, daysAgo(15));
    await seedNotification(admin, "PAID", withdrawable._id, daysAgo(2));

    console.log("Notifications created");

    // {evento}, {fecha} and {lugar} are replaced with the event data when sending.
    await MessageTemplate.create([
      {
        name: "Invitación formal",
        type: CommunicationType.INVITATION,
        subject: "Te invitamos a {evento}",
        body: "Queremos que nos acompañes en {evento}, el {fecha} en {lugar}. Confirmá tu asistencia desde la página del evento.",
      },
      {
        name: "Recordatorio de respuesta",
        type: CommunicationType.REMINDER,
        subject: "Confirmá tu asistencia a {evento}",
        body: "Todavía no nos contaste si vas a venir a {evento}, el {fecha} en {lugar}. Confirmá tu asistencia desde la página del evento.",
      },
      {
        name: "Novedad del evento",
        type: CommunicationType.UPDATE,
        subject: "Novedades de {evento}",
        body: "Queremos contarte una novedad sobre {evento}:",
      },
      {
        name: "Cancelación del evento",
        type: CommunicationType.CANCELLATION,
        subject: "{evento} se canceló",
        body: "Te avisamos que {evento}, previsto para el {fecha} en {lugar}, se canceló. Gracias por haber confirmado tu asistencia.",
      },
      {
        name: "Anulación de la invitación",
        type: CommunicationType.VOIDING,
        subject: "Tu invitación a {evento} quedó anulada",
        body: "Te avisamos que tu invitación a {evento} quedó anulada, así que tu código ya no es válido para ingresar.",
      },
    ]);

    console.log("Message templates created");

    // What the support assistant answers with. Plain text: a blank line starts a new paragraph.
    await HelpArticle.create([
      {
        title: "Cómo pagar una reserva pendiente",
        content:
          "Una reserva queda pendiente de pago hasta que la pagás. Para pagarla, entrá a Mis Reservas y seleccioná \"Pagar\" en la fila de la reserva. Vas a ver el resumen con el total y, al confirmar, la pasarela de pago.\n\nTenés 24 horas desde que creaste la reserva para pagarla, o hasta 24 horas antes del inicio del evento si eso ocurre antes. Si no la pagás a tiempo, la reserva se cancela y el horario vuelve a estar disponible.\n\nCuando el pago se acredita, la reserva pasa a confirmada y te llega el comprobante por correo.",
        isPublished: true,
      },
      {
        title: "Cómo cancelar una reserva",
        content:
          "Desde Mis Reservas seleccioná \"Cancelar\" en la fila de la reserva.\n\nUna reserva pendiente de pago se puede cancelar en cualquier momento, sin costo.\n\nUna reserva confirmada se cancela con el botón de arrepentimiento: tenés 10 días corridos desde el pago, siempre antes de la fecha del evento. Si el plazo vence un sábado o un domingo, se extiende hasta el lunes. El reintegro del total lo gestiona el equipo de Conflux.",
        isPublished: true,
      },
      {
        title: "Qué hacer si venció el plazo de arrepentimiento",
        content:
          "Pasados los 10 días desde el pago, la reserva ya no se cancela desde Mis Reservas. Al intentarlo, podés solicitar la cancelación al equipo de Conflux.\n\nEl equipo revisa el pedido y lo acuerda con la administración del espacio. Si se acepta, la reserva se cancela y te avisamos por notificación.",
        isPublished: true,
      },
      {
        title: "Cómo calificar un espacio",
        content:
          "Cuando pasa la fecha de tu reserva, la reserva queda completada y podés calificar el espacio desde Mis Reservas con \"Calificar\".\n\nElegís un puntaje de 1 a 5 y, si querés, dejás un comentario. Cada reserva se califica una sola vez, y la calificación aparece en el detalle público del espacio.",
        isPublished: true,
      },
      {
        title: "Qué incluye cada plan",
        content:
          "Sin plan podés buscar espacios, reservarlos y pagarlos.\n\nEl plan Premium suma la gestión de eventos: la lista de invitados, las invitaciones, los recordatorios y las novedades por correo, con hasta 5 eventos activos a la vez.\n\nEl plan Profesional suma la acreditación de los invitados con su código, con hasta 25 eventos activos a la vez.",
        isPublished: true,
      },
      {
        title: "Cómo enviar las invitaciones",
        content:
          "Las invitaciones se envían por correo cuando el evento está confirmado. Entrá al evento, abrí la pestaña Invitados y seleccioná \"Enviar invitaciones\".\n\nCada invitado recibe el enlace a la página del evento y su código, con el que confirma o declina su asistencia. Los invitados sin correo no reciben el envío: podés registrar su respuesta a mano.\n\nA cada invitado se le puede enviar una invitación o un recordatorio una vez cada 7 días.",
        isPublished: true,
      },
      {
        title: "Cómo funciona la acreditación",
        content:
          "La acreditación está incluida en el plan Profesional. Se habilita 24 horas antes del inicio del evento confirmado.\n\nEn la entrada, ingresá el código del invitado o buscalo por su nombre. Cada invitado confirmado se acredita una sola vez.\n\nDesde que se habilita la acreditación, la lista de invitados queda cerrada: no se suman ni se quitan invitados y no se registran respuestas.",
        isPublished: true,
      },
    ]);

    console.log("Help articles created");

    console.log("Database seeding completed.");
    process.exit(0);
  } catch (error) {
    console.error("Error seeding database:", error);
    process.exit(1);
  }
}

seed();
