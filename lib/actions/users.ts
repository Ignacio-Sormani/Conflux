"use server";

import { connectToDB } from "@/lib/database";
import { User } from "@/models/user";
import { sanitizeUser } from "@/lib/sanitize";
import { revalidatePath } from "next/cache";

import { ActionResponse } from "./types";

export async function getUsers() {
  try {
    await connectToDB();

    const users = await User.find({ deletedAt: null })
      .populate("institution", "name")
      .sort({ createdAt: -1 })
      .lean();

    return {
      success: true,
      data: users.map((user) => sanitizeUser(user)),
    };
  } catch (error) {
    return {
      success: false,
      message: "Error al obtener usuarios",
      data: [],
    };
  }
}

export async function getUserById(id: string) {
  try {
    await connectToDB();

    const user = await User.findOne({ _id: id, deletedAt: null })
      .populate("institution", "name")
      .lean();

    if (!user) {
      return { success: false, message: "Usuario no encontrado", data: null };
    }

    return { success: true, data: sanitizeUser(user) };
  } catch (error) {
    return { success: false, message: "Error al obtener usuario", data: null };
  }
}

export async function toggleUserStatus(userId: string): Promise<ActionResponse> {
  try {
    await connectToDB();

    const user = await User.findOne({ _id: userId, deletedAt: null });
    if (!user) {
      return { success: false, message: "Usuario no encontrado" };
    }

    const newStatus = !user.isActive;
    await User.findByIdAndUpdate(userId, { isActive: newStatus });

    revalidatePath("/superadmin/users");

    return {
      success: true,
      message: newStatus ? "Usuario habilitado" : "Usuario deshabilitado",
    };
  } catch (error) {
    return { success: false, message: "Error al cambiar estado del usuario" };
  }
}

export async function deleteUser(id: string): Promise<ActionResponse> {
  try {
    await connectToDB();

    const user = await User.findOne({ _id: id, deletedAt: null });
    if (!user) {
      return { success: false, message: "Usuario no encontrado" };
    }

    await User.findByIdAndUpdate(id, { deletedAt: new Date() });

    revalidatePath("/superadmin/users");

    return { success: true, message: "Usuario eliminado exitosamente" };
  } catch (error) {
    return { success: false, message: "No se pudo eliminar el usuario" };
  }
}
