import { connectToDB } from "@/lib/database";
import mongoose from "mongoose";
import { User, Administration } from "@/models";
import { UserRole } from "./enums";
import bcrypt from "bcryptjs";

async function seed() {
  try {
    await connectToDB();
    console.log("Connected to MongoDB");

    // Clear collections - use direct MongoDB operations to bypass soft delete middleware
    const collections = [
      "users",
      "administrations",
      "spaces",
      "servicecomponents",
      "images",
      "availabilityslots",
      "events",
      "guests",
      "bookings",
      "payments",
      "notifications",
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
      await mongoose.connection.collection("administrations").dropIndexes();
    } catch {
      // Indexes might not exist yet, ignore
    }

    const administration1 = await Administration.create({
      name: "Grand Event Center",
      address: "123 Main St, City",
      phone: "+541112345678",
    });

    console.log("Administration created");

    const hashPassword = async (password: string) => {
      return bcrypt.hash(password, 10);
    };

    await User.create({
      firstname: "Alice",
      lastname: "Client",
      email: "alice@example.com",
      password: await hashPassword("conflux2026"),
      role: UserRole.CLIENT,
      isActive: true,
    });

    await User.create({
      firstname: "Bob",
      lastname: "Admin",
      email: "bob@example.com",
      password: await hashPassword("conflux2026"),
      role: UserRole.ADMIN,
      administration: administration1._id,
      isActive: true,
    });

    await User.create({
      firstname: "Charlie",
      lastname: "Superadmin",
      email: "charlie@example.com",
      password: await hashPassword("conflux2026"),
      role: UserRole.SUPERADMIN,
      isActive: true,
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
