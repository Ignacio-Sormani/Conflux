import { connectToDB } from "@/lib/database";
import mongoose from "mongoose";
import { User, Administration, MessageTemplate } from "@/models";
import { CommunicationType, UserRole } from "./enums";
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

    await User.create({
      firstname: "Alice",
      lastname: "Client",
      email: "alice@example.com",
      password,
      role: UserRole.CLIENT,
      isActive: true,
    });

    await User.create({
      firstname: "Bob",
      lastname: "Admin",
      email: "bob@example.com",
      password,
      role: UserRole.ADMIN,
      administration: administration1._id,
      isActive: true,
    });

    await User.create({
      firstname: "Charlie",
      lastname: "Superadmin",
      email: "charlie@example.com",
      password,
      role: UserRole.SUPERADMIN,
      isActive: true,
    });

    console.log("Users created");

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
