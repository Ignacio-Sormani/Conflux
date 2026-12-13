"use server";

import { connectToDB } from "@/lib/database";
import { User } from "@/models";
import { UserRole } from "@/lib/enums";
import bcrypt from "bcryptjs";
import { AuthError } from "next-auth";
import { signIn, signOut } from "@/auth";
import { loginSchema, registerSchema } from "@/lib/validations";
import { getLoginRedirect } from "@/lib/auth-utils";
import { getFormFields } from "@/lib/form-fields";
import { isDuplicateKeyError } from "@/lib/mongo-errors";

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
  } catch (error: unknown) {
    if (isDuplicateKeyError(error)) {
      return { success: false, message: "El usuario ya existe", fields };
    }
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

  // A proxy redirect after the action's redirect leaves the old URL in the
  // browser, so the action goes straight to the final page and needs the role.
  let role: UserRole;
  try {
    await connectToDB();
    const user = await User.findOne({ email })
      .select("role")
      .lean<{ role: UserRole }>();
    if (!user) {
      return { success: false, message: "Credenciales incorrectas", fields };
    }
    role = user.role;
  } catch {
    return { success: false, message: "No se pudo iniciar sesión", fields };
  }

  // On success signIn throws the redirect, which must reach Next.js.
  try {
    const redirectTo = getLoginRedirect(role, formData.get("callbackUrl"));
    await signIn("credentials", { email, password, redirectTo });
    return { success: true };
  } catch (error: unknown) {
    if (error instanceof AuthError) {
      return { success: false, message: "Credenciales incorrectas", fields };
    }
    throw error;
  }
}

export async function logout(): Promise<void> {
  await signOut({ redirectTo: "/" });
}
