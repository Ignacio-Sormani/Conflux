import { connectToDB } from "@/lib/database";
import mongoose from "mongoose";
import {
  User,
  Institution,
  Space,
  Event,
  Booking,
  Payment,
  Request,
  Ticket,
} from "@/models";
import {
  UserRole,
  EventStatus,
  BookingStatus,
  PaymentStatus,
  RequestType,
  RequestStatus,
  TicketType,
  TicketStatus,
} from "./enums";
import bcrypt from "bcryptjs";

async function seed() {
  try {
    await connectToDB();
    console.log("Connected to MongoDB");

    // Clear collections - use direct MongoDB operations to bypass soft delete middleware
    const collections = [
      "users",
      "institutions",
      "spaces",
      "events",
      "bookings",
      "payments",
      "requests",
      "tickets",
      "reviews",
      "invitations",
      "eventtasks",
      "itineraryitems",
      "spaceservices",
      "availabilityslots",
      "bookingservices",
    ];

    for (const collectionName of collections) {
      try {
        const collection = mongoose.connection.collection(collectionName);
        await collection.deleteMany({});
      } catch (error) {
        console.warn(`Warning: Could not clear collection ${collectionName}:`, error);
      }
    }
    console.log("Collections cleared");

    // Drop indexes to avoid unique constraint issues on re-seed
    try {
      await mongoose.connection.collection("users").dropIndexes();
      await mongoose.connection.collection("institutions").dropIndexes();
    } catch (error) {
      // Indexes might not exist yet, ignore
    }

    const institution1 = await Institution.create({
      name: "Grand Event Center",
      address: "123 Main St, City",
      contactPhone: "+541112345678",
      admins: [],
    });

    console.log("Institution created");

    const hashPassword = async (password: string) => {
      return bcrypt.hash(password, 10);
    };

    const userClient = await User.create({
      firstname: "Alice",
      lastname: "Client",
      email: "alice@example.com",
      password: await hashPassword("password"),
      role: UserRole.CLIENT,
      isActive: true,
      deletedAt: null,
    });

    const userAdmin = await User.create({
      firstname: "Bob",
      lastname: "Admin",
      email: "bob@example.com",
      password: await hashPassword("password"),
      role: UserRole.ADMIN,
      institution: institution1._id,
      isActive: true,
      deletedAt: null,
    });

    // Update institution with admin using findByIdAndUpdate instead of .save()
    await Institution.findByIdAndUpdate(institution1._id, {
      $push: { admins: userAdmin._id },
    });

    const userSuperadmin = await User.create({
      firstname: "Charlie",
      lastname: "Superadmin",
      email: "charlie@example.com",
      password: await hashPassword("password"),
      role: UserRole.SUPERADMIN,
      isActive: true,
      deletedAt: null,
    });

    console.log("Users created");

    console.log("Database seeding completed.");
    process.exit(0);
  } catch (error) {
    console.error("Error seeding database:", error);
    process.exit(1);
  }
}

seed();
