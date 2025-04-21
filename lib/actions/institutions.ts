"use server";

import { connectToDB } from "@/lib/database";
import { Institution } from "@/models";
import { sanitizeInstitution } from "@/lib/sanitize";

export async function getInstitutions() {
  try {
    await connectToDB();
    // throw new Error();
    const institutions = await Institution.find().populate(
      "admins",
      "_id email firstname lastname isActive"
    );

    return {
      data: institutions.map((institution) => sanitizeInstitution(institution)),
    };
  } catch (error) {
    console.error("Error fetching institutions:", error);
    return { data: [] };
  }
}
