"use server";

import { connectToDB } from "@/lib/database";
import { User } from "@/models";
import { UserRole } from "@/lib/enums";
import bcrypt from "bcryptjs";
import { signIn, signOut } from "@/auth";
import { loginSchema, registerSchema } from "@/lib/validations";
import { getLoginRedirect } from "@/lib/auth-utils";
import { getFormFields } from "@/lib/form-fields";

import { ActionResponse } from "./types";

const REGISTER_FIELDS = ["firstname", "lastname", "email", "phone"] as const;

export async function register(
  prevState: unknown,
  formData: FormData
): Promise<ActionResponse> {
  const fields = getFormFields(formData, REGISTER_FIELDS);
  const validatedFields = registerSchema.safeParse(
    Object.fromEntries(formData)
  );

  if (!validatedFields.success) {
    return {
      success: false,
      message: validatedFields.error.issues[0].message,
      fields,
    };
  }

  try {
    await connectToDB();
    const { firstname, lastname, email, phone, password } = validatedFields.data;

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return { success: false, message: "El usuario ya existe", fields };
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const newUser = new User({
      firstname,
      lastname,
      email,
      phone,
      password: hashedPassword,
      role: UserRole.CLIENT,
    });

    await newUser.save();

    return { success: true, message: "Usuario creado exitosamente" };
  } catch {
    return { success: false, message: "No se pudo crear el usuario", fields };
  }
}

export async function login(
  prevState: unknown,
  formData: FormData
): Promise<ActionResponse> {
  const fields = getFormFields(formData, ["email"]);
  const validatedFields = loginSchema.safeParse(Object.fromEntries(formData));

  if (!validatedFields.success) {
    return {
      success: false,
      message: validatedFields.error.issues[0].message,
      fields,
    };
  }

  const { email, password } = validatedFields.data;

  try {
    // A proxy redirect after the action's redirect leaves the old URL in the
    // browser, so the action goes straight to the final page and needs the role.
    await connectToDB();
    const user = await User.findOne({ email })
      .select("role")
      .lean<{ role: UserRole }>();

    if (!user) {
      return { success: false, message: "Credenciales incorrectas", fields };
    }

    const redirectTo = getLoginRedirect(user.role, formData.get("callbackUrl"));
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
    return { success: false, message: "Credenciales incorrectas", fields };
  }
}

export async function logout(): Promise<void> {
  await signOut({ redirectTo: "/" });
}
