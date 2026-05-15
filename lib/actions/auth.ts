"use server";

import { connectToDB } from "@/lib/database";
import { User } from "@/models";
import { UserRole } from "@/lib/enums";
import bcrypt from "bcryptjs";
import { signIn, signOut } from "@/auth";
import { loginSchema, registerSchema } from "@/lib/validations";
import { getRoleHomePage } from "@/lib/auth-utils";

import { ActionResponse } from "./types";

export async function register(
  prevState: unknown,
  formData: FormData
): Promise<ActionResponse> {
  const validatedFields = registerSchema.safeParse(
    Object.fromEntries(formData)
  );

  if (!validatedFields.success) {
    return { success: false, message: validatedFields.error.errors[0].message };
  }

  try {
    await connectToDB();
    const { firstname, lastname, email, password } = validatedFields.data;

    const existingUser = await User.findOne({ email, deletedAt: null });
    if (existingUser) {
      return { success: false, message: "El usuario ya existe" };
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const newUser = new User({
      firstname,
      lastname,
      email,
      password: hashedPassword,
      role: UserRole.CLIENT,
    });

    await newUser.save();

    return { success: true, message: "Usuario creado exitosamente" };
  } catch (error) {
    return { success: false, message: "No se pudo crear el usuario" };
  }
}

export async function login(
  prevState: unknown,
  formData: FormData
): Promise<ActionResponse> {
  const validatedFields = loginSchema.safeParse(Object.fromEntries(formData));

  if (!validatedFields.success) {
    return { success: false, message: validatedFields.error.errors[0].message };
  }

  const { email, password } = validatedFields.data;

  try {
    await connectToDB();
    const user = await User.findOne({ email, deletedAt: null });

    if (!user) {
      return { success: false, message: "Credenciales incorrectas" };
    }

    const redirectTo = getRoleHomePage(user.role);

    await signIn("credentials", { email, password, redirectTo });
    return { success: true };
  } catch (error: unknown) {
    if (
      error &&
      typeof error === "object" &&
      "digest" in error &&
      typeof error.digest === "string" &&
      error.digest.includes("NEXT_REDIRECT")
    ) {
      throw error;
    }
    return { success: false, message: "Credenciales incorrectas" };
  }
}

export async function logout(): Promise<void> {
  await signOut({ redirectTo: "/" });
}
