"use server";

import { connectToDB } from "@/lib/database";
import { User } from "@/models";
import { UserRole } from "@/lib/enums";
import bcrypt from "bcryptjs";
import { signIn, signOut } from "@/auth";
import { loginSchema, registerSchema } from "@/lib/validations";
import { getRoleHomePage } from "@/lib/auth-utils";

export type Response = { success: boolean; message?: string };

export const register = async (
  prevState: any,
  formData: FormData
): Promise<Response> => {
  const validatedFields = registerSchema.safeParse(
    Object.fromEntries(formData)
  );

  if (!validatedFields.success) {
    return { success: false, message: validatedFields.error.errors[0].message };
  }

  try {
    await connectToDB();
    const { firstname, lastname, email, password } = validatedFields.data;

    const user = await User.findOne({ email });
    if (user) {
      return { success: false, message: "El usuario ya existe" };
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const newUser = new User({
      firstname,
      lastname,
      email,
      password: hashedPassword,
      role: UserRole.CLIENT,
    });

    await newUser.save();
    console.log("Usuario creado");

    return { success: true };
  } catch (err) {
    console.error("Error al registrar usuario:", err);
    return { success: false, message: "No se pudo crear el usuario" };
  }
};

export const login = async (
  prevState: any,
  formData: FormData
): Promise<Response> => {
  const validatedFields = loginSchema.safeParse(Object.fromEntries(formData));

  if (!validatedFields.success) {
    return { success: false, message: validatedFields.error.errors[0].message };
  }

  const { email, password } = validatedFields.data;

  try {
    // Get user role first to determine redirect
    await connectToDB();
    const user = await User.findOne({ email });

    if (!user) {
      return { success: false, message: "Credenciales incorrectas" };
    }

    const redirectTo = getRoleHomePage(user.role);

    await signIn("credentials", { email, password, redirectTo });
    return { success: true };
  } catch (err: any) {
    // NextAuth throws NEXT_REDIRECT on successful login - re-throw it
    if (err?.digest?.includes("NEXT_REDIRECT")) {
      throw err;
    }
    return { success: false, message: "Credenciales incorrectas" };
  }
};

export const logout = async (): Promise<void> => {
  await signOut({ redirectTo: "/" });
};
