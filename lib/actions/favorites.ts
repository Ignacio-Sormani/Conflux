"use server";

import { revalidatePath } from "next/cache";
import { requireRole } from "@/lib/auth-guard";
import { connectToDB } from "@/lib/database";
import { UserRole } from "@/lib/enums";
import { objectIdSchema } from "@/lib/validations";
import { Administration, Space, User } from "@/models";
import type { ActionResponse } from "./types";

function revalidateFavorites(spaceId: string) {
  revalidatePath("/");
  revalidatePath("/explore");
  revalidatePath(`/explore/${spaceId}`);
  revalidatePath("/client/favorites");
}

// A client saves a published space: active, of an active administration.
export async function addFavorite(spaceId: string): Promise<ActionResponse> {
  const client = await requireRole(UserRole.CLIENT);
  if (!client) return { success: false, message: "Iniciá sesión como cliente para guardar favoritos" };
  if (!objectIdSchema.safeParse(spaceId).success) return { success: false, message: "Espacio no encontrado" };

  try {
    await connectToDB();
    const space = await Space.findOne({ _id: spaceId, isActive: true }).select("administration").lean();
    const isPublished = space && (await Administration.exists({ _id: space.administration, isActive: true }));
    if (!isPublished) return { success: false, message: "Espacio no encontrado" };

    await User.updateOne({ _id: client.id }, { $addToSet: { favoriteSpaces: spaceId } });
  } catch {
    return { success: false, message: "No se pudo guardar el favorito" };
  }

  revalidateFavorites(spaceId);
  return { success: true };
}

export async function removeFavorite(spaceId: string): Promise<ActionResponse> {
  const client = await requireRole(UserRole.CLIENT);
  if (!client) return { success: false, message: "Iniciá sesión como cliente para guardar favoritos" };
  if (!objectIdSchema.safeParse(spaceId).success) return { success: false, message: "Espacio no encontrado" };

  try {
    await connectToDB();
    await User.updateOne({ _id: client.id }, { $pull: { favoriteSpaces: spaceId } });
  } catch {
    return { success: false, message: "No se pudo quitar el favorito" };
  }

  revalidateFavorites(spaceId);
  return { success: true };
}
