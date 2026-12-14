import { connectToDB } from "@/lib/database";
import mongoose from "mongoose";
import { User, Administration, MessageTemplate, Notification } from "@/models";
import { CommunicationType, NotificationType, UserRole } from "./enums";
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

    console.log("Administration created");

    const password = await bcrypt.hash(seedPassword, 10);

    const client = await User.create({
      firstname: "Alice",
      lastname: "Client",
      email: "alice@example.com",
      password,
      role: UserRole.CLIENT,
      isActive: true,
    });

    const admin = await User.create({
      firstname: "Bob",
      lastname: "Admin",
      email: "bob@example.com",
      password,
      role: UserRole.ADMIN,
      administration: administration1._id,
      isActive: true,
    });

    const superadmin = await User.create({
      firstname: "Charlie",
      lastname: "Superadmin",
      email: "charlie@example.com",
      password,
      role: UserRole.SUPERADMIN,
      isActive: true,
    });

    console.log("Users created");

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

    console.log("Database seeding completed.");
    process.exit(0);
  } catch (error) {
    console.error("Error seeding database:", error);
    process.exit(1);
  }
}

seed();
