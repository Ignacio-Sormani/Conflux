"use server";

import { connectToDB } from "@/lib/database";
import { User, IUser } from "@/models/user";

export async function getUsers() {
  try {
    await connectToDB();

    const users = await User.find({})
      .populate("institution", "name")
      .sort({ createdAt: -1 })
      .lean();

    const formattedUsers: IUser[] = users.map((user) => ({
      id: user._id.toString(),
      firstname: user.firstname,
      lastname: user.lastname,
      email: user.email,
      role: user.role,
      institution: user.institution
        ? {
            id: user.institution._id.toString(),
            name: user.institution.name,
          }
        : undefined,
      isActive: user.isActive,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
    }));

    return { success: true, data: formattedUsers };
  } catch (error) {
    console.error("Error fetching users:", error);
    return {
      success: false,
      error: "Error al obtener usuarios",
      data: [],
    };
  }
}

export async function toggleUserStatus(userId: string) {
  try {
    await connectToDB();

    const user = await User.findById(userId);
    if (!user) {
      return { success: false, error: "Usuario no encontrado" };
    }

    user.isActive = !user.isActive;
    await user.save();

    // Force revalidation to refresh the UI with updated data
    const { revalidatePath } = await import("next/cache");
    revalidatePath("/superadmin/users");

    return { success: true, data: user };
  } catch (error) {
    console.error("Error toggling user status:", error);
    return { success: false, error: "Error al cambiar estado del usuario" };
  }
}
