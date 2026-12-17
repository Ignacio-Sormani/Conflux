import { connectToDB } from "@/lib/database";
import mongoose from "mongoose";
import {
  User,
  Administration,
  AvailabilitySlot,
  Booking,
  BookingItem,
  Communication,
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
import { usdToArs } from "@/lib/currency";
import { PLANS } from "@/lib/plans";
import { calculateBookingTotal } from "@/lib/pricing/booking-pricing";
import { Pack as PricedPack, Service as PricedService } from "@/lib/pricing/service-component";
import {
  BookingStatus,
  CommunicationType,
  EventStatus,
  InvitationStatus,
  NotificationType,
  SlotStatus,
  SpaceCategory,
  SubscriptionPlan,
  SubscriptionStatus,
  UserRole,
} from "./enums";
import bcrypt from "bcryptjs";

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

    const administration1 = await Administration.create({
      name: "Grand Event Center",
      address: "123 Main St, City",
      phone: "+541112345678",
      linkedPaymentAccount: "TEST-PAYMENT-ACCOUNT",
      isActive: true,
    });

    // Without a linked payment account, so it stays inactive until one of its
    // administrators links it.
    const administration2 = await Administration.create({
      name: "Quintas del Sur",
      address: "Ruta 34 km 12, Funes",
      phone: "+543414567890",
      isActive: false,
    });

    console.log("Administrations created");

    const password = await bcrypt.hash(seedPassword, 10);
    // Every seed account is already activated, so it can be deactivated and activated again.
    const activatedAt = new Date();

    const client = await User.create({
      firstname: "Alice",
      lastname: "Client",
      email: "alice@example.com",
      password,
      role: UserRole.CLIENT,
      isActive: true,
      activatedAt,
    });

    const admin = await User.create({
      firstname: "Bob",
      lastname: "Admin",
      email: "bob@example.com",
      password,
      role: UserRole.ADMIN,
      administration: administration1._id,
      isActive: true,
      activatedAt,
    });

    await User.create({
      firstname: "Ana",
      lastname: "Admin",
      email: "ana@example.com",
      password,
      role: UserRole.ADMIN,
      administration: administration1._id,
      isActive: true,
      activatedAt,
    });

    await User.create({
      firstname: "Dana",
      lastname: "Admin",
      email: "dana@example.com",
      password,
      role: UserRole.ADMIN,
      administration: administration2._id,
      isActive: true,
      activatedAt,
    });

    const superadmin = await User.create({
      firstname: "Charlie",
      lastname: "Superadmin",
      email: "charlie@example.com",
      password,
      role: UserRole.SUPERADMIN,
      isActive: true,
      activatedAt,
    });

    console.log("Users created");

    const premiumClient = await User.create({
      firstname: "Pablo",
      lastname: "Premium",
      email: "pablo@example.com",
      password,
      role: UserRole.CLIENT,
      isActive: true,
      activatedAt,
    });

    const professionalClient = await User.create({
      firstname: "Laura",
      lastname: "Profesional",
      email: "laura@example.com",
      password,
      role: UserRole.CLIENT,
      isActive: true,
      activatedAt,
    });

    const subscriptionStart = new Date();
    const subscriptionEnd = new Date(subscriptionStart);
    subscriptionEnd.setMonth(subscriptionEnd.getMonth() + 1);

    const subscribers = [
      { client: premiumClient, plan: SubscriptionPlan.PREMIUM, reference: "MP-SEEDSUB01" },
      { client: professionalClient, plan: SubscriptionPlan.PROFESSIONAL, reference: "MP-SEEDSUB02" },
    ];
    for (const { client: subscriber, plan, reference } of subscribers) {
      const subscription = await Subscription.create({
        client: subscriber._id,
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

    const rosario = { city: "Rosario", province: "Santa Fe" };
    const [salonImperial, terrazaDelRio] = await Space.create([
      { administration: administration1._id, name: "Salón Imperial", category: SpaceCategory.SOCIAL, capacity: 200, street: "Av. Pellegrini", number: "1234", ...rosario, description: "Salón de eventos con vista panorámica y terraza privada." },
      { administration: administration1._id, name: "Terraza del Río", category: SpaceCategory.SOCIAL, capacity: 120, street: "Av. de la Costa", number: "450", ...rosario },
      { administration: administration1._id, name: "Sala Ejecutiva", category: SpaceCategory.CORPORATE, capacity: 30, street: "Córdoba", number: "1650", ...rosario },
      { administration: administration1._id, name: "Auditorio Central", category: SpaceCategory.CONFERENCE, capacity: 500, street: "Mitre", number: "830", ...rosario },
      { administration: administration1._id, name: "Quincho del Parque", category: SpaceCategory.RECREATIONAL, capacity: 60, street: "Av. Belgrano", number: "2100", ...rosario, isActive: false },
      { administration: administration2._id, name: "Quinta Los Aromos", category: SpaceCategory.RECREATIONAL, capacity: 150, street: "Los Aromos", number: "s/n", city: "Funes", province: "Santa Fe" },
    ]);

    const daysFromNow = (days: number, hour: number) => {
      const date = new Date();
      date.setDate(date.getDate() + days);
      date.setHours(hour, 0, 0, 0);
      return date;
    };
    await AvailabilitySlot.create([
      { space: salonImperial._id, startsAt: daysFromNow(10, 12), endsAt: daysFromNow(10, 17), basePrice: 450000 },
      { space: salonImperial._id, startsAt: daysFromNow(10, 20), endsAt: daysFromNow(11, 2), basePrice: 780000 },
      { space: salonImperial._id, startsAt: daysFromNow(17, 20), endsAt: daysFromNow(18, 2), basePrice: 820000 },
    ]);

    const [catering, dj] = await Service.create([
      { space: salonImperial._id, name: "Catering básico", price: 250000 },
      { space: salonImperial._id, name: "DJ y sonido", price: 150000 },
      { space: salonImperial._id, name: "Iluminación", price: 100000 },
    ]);
    const fiesta = await Pack.create({ space: salonImperial._id, name: "Pack Fiesta", discount: 10, components: [catering._id, dj._id] });

    console.log("Spaces created");

    // Alice's bookings, one in each case the screens handle. The amounts are
    // calculated as the booking action does and stored as they are.
    const pricedFiesta = new PricedPack(fiesta._id.toString(), fiesta.name, fiesta.discount, [
      new PricedService(catering._id.toString(), catering.name, catering.price),
      new PricedService(dj._id.toString(), dj.name, dj.price),
    ]);
    const daysAgo = (days: number) => new Date(Date.now() - days * 24 * 60 * 60 * 1000);

    async function seedBooking({
      space,
      startsInDays,
      basePrice,
      slotStatus,
      status,
      createdDaysAgo,
      withPack = false,
      confirmedDaysAgo,
      reference,
    }: {
      space: typeof salonImperial;
      startsInDays: number;
      basePrice: number;
      slotStatus: SlotStatus;
      status: BookingStatus;
      createdDaysAgo: number;
      withPack?: boolean;
      confirmedDaysAgo?: number;
      reference?: string;
    }) {
      const startsAt = daysFromNow(startsInDays, 20);
      const [slot] = await AvailabilitySlot.create([
        { space: space._id, startsAt, endsAt: daysFromNow(startsInDays + 1, 2), basePrice, status: slotStatus },
      ]);
      const total = calculateBookingTotal(basePrice, withPack ? [pricedFiesta] : []);
      const createdAt = daysAgo(createdDaysAgo);
      const booking = await Booking.create({
        client: client._id,
        slot: slot._id,
        status,
        spacePrice: total.spacePrice,
        totalAmount: total.totalAmount,
        commission: total.commission,
        paymentDueAt: new Date(Math.min(createdAt.getTime() + 24 * 60 * 60 * 1000, startsAt.getTime() - 24 * 60 * 60 * 1000)),
        confirmedAt: confirmedDaysAgo === undefined ? undefined : daysAgo(confirmedDaysAgo),
        createdAt,
      });
      await BookingItem.create(total.items.map((item) => ({ booking: booking._id, component: item.componentId, price: item.price })));
      if (reference && confirmedDaysAgo !== undefined) {
        await Payment.create({
          booking: booking._id,
          amount: total.totalAmount,
          paymentMethod: "Mercado Pago",
          reference,
          date: daysAgo(confirmedDaysAgo),
        });
      }
    }

    // Pending payment, still within its deadline.
    await seedBooking({ space: salonImperial, startsInDays: 20, basePrice: 700000, slotStatus: SlotStatus.BLOCKED, status: BookingStatus.PENDING_PAYMENT, createdDaysAgo: 0, withPack: true });
    // Confirmed two days ago: it can still be withdrawn at no cost.
    await seedBooking({ space: terrazaDelRio, startsInDays: 25, basePrice: 520000, slotStatus: SlotStatus.RESERVED, status: BookingStatus.CONFIRMED, createdDaysAgo: 2, confirmedDaysAgo: 2, reference: "MP-SEED0001" });
    // Confirmed fifteen days ago: the withdrawal period is over.
    await seedBooking({ space: salonImperial, startsInDays: 40, basePrice: 820000, slotStatus: SlotStatus.RESERVED, status: BookingStatus.CONFIRMED, createdDaysAgo: 15, withPack: true, confirmedDaysAgo: 15, reference: "MP-SEED0002" });
    // Completed and not rated yet.
    await seedBooking({ space: terrazaDelRio, startsInDays: -10, basePrice: 480000, slotStatus: SlotStatus.RESERVED, status: BookingStatus.COMPLETED, createdDaysAgo: 30, confirmedDaysAgo: 29, reference: "MP-SEED0003" });
    // Cancelled before paying: its slot was released.
    await seedBooking({ space: salonImperial, startsInDays: 30, basePrice: 650000, slotStatus: SlotStatus.AVAILABLE, status: BookingStatus.CANCELLED, createdDaysAgo: 5 });

    console.log("Bookings created");

    // The data of the black-box test of adding a guest: a confirmed event with a
    // pending guest and a removed one, and another event of the same client.
    // Its maximum capacity is already reached, to try the capacity dialog.
    const wedding = await Event.create({
      client: premiumClient._id,
      name: "Casamiento de Lucía y Martín",
      description: "Ceremonia y fiesta",
      date: daysFromNow(10, 21),
      maxCapacity: 2,
      place: "Salón Imperial, Av. Pellegrini 1234, Rosario",
      pageText: "¡Nos casamos! Confirmá tu asistencia.",
      status: EventStatus.CONFIRMED,
    });
    const sentAt = daysAgo(5);
    await Guest.create([
      { event: wedding._id, firstname: "Rosa", lastname: "Díaz", email: "rosa.diaz@mail.com", description: "Tía de la novia, mesa 3", code: "K7M4QX", status: InvitationStatus.PENDING, lastSentAt: sentAt },
      { event: wedding._id, firstname: "Hugo", lastname: "Ríos", email: "hugo.rios@mail.com", code: "P3W8ZD", status: InvitationStatus.VOIDED, lastSentAt: sentAt },
      { event: wedding._id, firstname: "Marta", lastname: "Suárez", email: "marta.suarez@mail.com", description: "Familia del novio, mesa 2", code: "R9T2HN", status: InvitationStatus.CONFIRMED, respondedAt: daysAgo(3), lastSentAt: sentAt },
      { event: wedding._id, firstname: "Pedro", lastname: "Núñez", description: "Amigo del novio", status: InvitationStatus.CONFIRMED, responseByClient: true, respondedAt: daysAgo(2) },
      { event: wedding._id, firstname: "Laura", lastname: "Sánchez", email: "laura.sanchez@mail.com", description: "Compañera de trabajo", code: "B6C5YJ", status: InvitationStatus.DECLINED, respondedAt: daysAgo(4), lastSentAt: sentAt },
      { event: wedding._id, firstname: "Diego", lastname: "Ferreyra", email: "diego.ferreyra@mail.com", status: InvitationStatus.NOT_SENT },
    ]);

    const birthday = await Event.create({
      client: premiumClient._id,
      name: "Cumpleaños de Sofi",
      date: daysFromNow(30, 20),
      maxCapacity: 40,
      status: EventStatus.CREATED,
    });
    await Guest.create({ event: birthday._id, firstname: "Juan", lastname: "Sosa", email: "juan.sosa@mail.com", status: InvitationStatus.NOT_SENT });

    // Starts within 24 hours: check-in is open and the guest list is closed.
    const congress = await Event.create({
      client: professionalClient._id,
      name: "Congreso de Diseño",
      date: new Date(Date.now() + 12 * 60 * 60 * 1000),
      maxCapacity: 100,
      place: "Auditorio Central, Mitre 830, Rosario",
      status: EventStatus.CONFIRMED,
    });
    await Guest.create([
      { event: congress._id, firstname: "Valeria", lastname: "Gómez", email: "valeria.gomez@mail.com", code: "H4N7KD", status: InvitationStatus.CONFIRMED, respondedAt: daysAgo(6), lastSentAt: daysAgo(8) },
      { event: congress._id, firstname: "Martín", lastname: "Paz", email: "martin.paz@mail.com", code: "W2X9RT", status: InvitationStatus.PENDING, lastSentAt: daysAgo(8) },
    ]);

    console.log("Events created");

    // Until bookings, support and guests publish real changes, these show the
    // notifications page. The dates are set so the list has an order.
    const hoursAgo = (hours: number) => new Date(Date.now() - hours * 60 * 60 * 1000);
    const booking = NotificationType.BOOKING;
    const support = NotificationType.SUPPORT_QUERY;
    const guest = NotificationType.GUEST;

    await Notification.insertMany([
      { user: client._id, type: booking, read: false, createdAt: hoursAgo(1), title: "Reserva confirmada", message: "Se pagó la reserva de Salón Imperial para el 19 de diciembre de 2026." },
      { user: client._id, type: guest, read: false, createdAt: hoursAgo(3), title: "Respuesta de un invitado", message: "Andrea García confirmó su asistencia a Cumpleaños de Sofi." },
      { user: client._id, type: support, read: false, createdAt: hoursAgo(20), title: "Nueva respuesta", message: "El equipo respondió tu consulta #128." },
      { user: client._id, type: guest, read: true, createdAt: hoursAgo(26), title: "Respuesta de un invitado", message: "Martín López declinó su asistencia a Cumpleaños de Sofi." },
      { user: client._id, type: guest, read: true, createdAt: hoursAgo(30), title: "Respuesta de un invitado", message: "Lucía Fernández confirmó su asistencia a Cumpleaños de Sofi." },
      { user: client._id, type: support, read: true, createdAt: hoursAgo(48), title: "Consulta resuelta", message: "El equipo resolvió tu consulta #121." },
      { user: client._id, type: booking, read: true, createdAt: hoursAgo(72), title: "Reserva vencida", message: "Tu reserva de Terraza del Río para el 12 de diciembre de 2026 se canceló porque no se pagó a tiempo." },
      { user: client._id, type: guest, read: true, createdAt: hoursAgo(96), title: "Respuesta de un invitado", message: "Valeria Núñez confirmó su asistencia a Cumpleaños de Sofi." },
      { user: client._id, type: guest, read: true, createdAt: hoursAgo(100), title: "Respuesta de un invitado", message: "Diego Pérez confirmó su asistencia a Cumpleaños de Sofi." },
      { user: client._id, type: support, read: true, createdAt: hoursAgo(120), title: "Nueva respuesta", message: "El equipo respondió tu consulta #121." },
      { user: client._id, type: booking, read: true, createdAt: hoursAgo(150), title: "Reserva confirmada", message: "Se pagó la reserva de Terraza del Río para el 5 de diciembre de 2026." },
      { user: client._id, type: guest, read: true, createdAt: hoursAgo(170), title: "Respuesta de un invitado", message: "Camila Ruiz declinó su asistencia a Cumpleaños de Sofi." },
      { user: admin._id, type: booking, read: false, createdAt: hoursAgo(1), title: "Reserva confirmada", message: "Se pagó la reserva de Salón Imperial para el 19 de diciembre de 2026." },
      { user: admin._id, type: booking, read: false, createdAt: hoursAgo(5), title: "Reserva cancelada", message: "El cliente canceló la reserva de Terraza del Río para el 22 de diciembre de 2026 antes de pagarla." },
      { user: admin._id, type: booking, read: true, createdAt: hoursAgo(150), title: "Reserva confirmada", message: "Se pagó la reserva de Terraza del Río para el 5 de diciembre de 2026." },
      { user: superadmin._id, type: support, read: false, createdAt: hoursAgo(2), title: "Consulta derivada", message: "La consulta #130 necesita atención del equipo." },
      { user: superadmin._id, type: booking, read: false, createdAt: hoursAgo(28), title: "Reserva cancelada por arrepentimiento", message: "El cliente se arrepintió de la reserva confirmada de Salón Imperial para el 30 de diciembre de 2026. Corresponde el reintegro total." },
      { user: superadmin._id, type: support, read: true, createdAt: hoursAgo(80), title: "Consulta cerrada", message: "El cliente cerró la consulta #124." },
    ]);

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

    // An update already sent today: another one is not available until tomorrow.
    const updateTemplate = await MessageTemplate.findOne({ type: CommunicationType.UPDATE });
    const [valeria] = await Guest.find({ event: congress._id, status: InvitationStatus.CONFIRMED });
    if (updateTemplate && valeria) {
      await Communication.create({
        event: congress._id,
        template: updateTemplate._id,
        guests: [valeria._id],
        type: CommunicationType.UPDATE,
        subject: "Novedades de Congreso de Diseño",
        message: "La acreditación abre una hora antes del inicio.",
        sentAt: new Date(Date.now() - 60 * 60 * 1000),
      });
    }

    // Plain text: a blank line starts a new paragraph. Two drafts are not published yet.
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
      {
        title: "Cómo elegir qué notificaciones te llegan por correo",
        content:
          "Todas las notificaciones aparecen en la plataforma. Para recibirlas también por correo, activá la opción en Mi Perfil.\n\nEl comprobante de pago de una reserva te llega siempre por correo, porque es la constancia de la contratación.",
        isPublished: true,
      },
      {
        title: "Cómo vincular una reserva a un evento",
        content:
          "Una reserva confirmada se puede vincular a un evento creado. Desde Mis Reservas, seleccioná \"Vincular evento\" y elegí el evento.\n\nAl vincularla, la fecha, el horario y el lugar del evento pasan a ser los del espacio y el horario reservados.",
        isPublished: false,
      },
      {
        title: "Cómo hablar con una persona del equipo",
        content:
          "Desde una consulta con el asistente podés pedir la atención de una persona del equipo de Conflux.\n\nEl equipo atiende de lunes a viernes de 9 a 17 h y te responde en la misma consulta.",
        isPublished: false,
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
