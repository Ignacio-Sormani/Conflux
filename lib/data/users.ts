import { connectToDB } from "@/lib/database";
import { User } from "@/models/user";
import { sanitizeUser, type LeanUser } from "@/lib/sanitize";
import { objectIdSchema } from "@/lib/validations";

export async function getUsers() {
  try {
    await connectToDB();

    const users = await User.find({})
      .populate("administration", "name")
      .sort({ createdAt: -1 })
      .lean<LeanUser[]>();

    return {
      success: true,
      data: users.map((user) => sanitizeUser(user)),
    };
  } catch {
    return {
      success: false,
      message: "Error al obtener usuarios",
      data: [],
    };
  }
}

export async function getUserById(id: string) {
  if (!objectIdSchema.safeParse(id).success) {
    return { success: false, message: "Usuario no encontrado", data: null };
  }

  try {
    await connectToDB();

    const user = await User.findOne({ _id: id })
      .populate("administration", "name")
      .lean<LeanUser>();

    if (!user) {
      return { success: false, message: "Usuario no encontrado", data: null };
    }

    return { success: true, data: sanitizeUser(user) };
  } catch {
    return { success: false, message: "Error al obtener usuario", data: null };
  }
}
