"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { connectToDB } from "@/lib/database";
import { User } from "@/models";
import { UserRole } from "@/lib/enums";
import bcrypt from "bcryptjs";
import { AuthError } from "next-auth";
import { signIn, signOut } from "@/auth";
import {
  activateAccountSchema,
  emailSchema,
  loginSchema,
  newPasswordSchema,
  registerSchema,
  resetPasswordSchema,
  verificationCodeSchema,
} from "@/lib/validations";
import { getCallbackPath, getLoginRedirect } from "@/lib/auth-utils";
import { getFormFields } from "@/lib/form-fields";
import { isDuplicateKeyError } from "@/lib/mongo-errors";
import { sendEmail } from "@/lib/email";
import { getVerificationCode, isValidVerificationCode } from "@/lib/verification-code";

import { ActionResponse } from "./types";

const REGISTER_FIELDS = ["firstname", "lastname", "email", "phone"] as const;

export async function register(
  prevState: unknown,
  formData: FormData
): Promise<ActionResponse> {
  const fields = getFormFields(formData, REGISTER_FIELDS);
  const parsed = registerSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    return { success: false, message: parsed.error.issues[0].message, fields };
  }

  const { firstname, lastname, email, phone, password } = parsed.data;

  try {
    await connectToDB();
    await User.create({
      firstname,
      lastname,
      email,
      phone,
      password: await bcrypt.hash(password, 10),
      role: UserRole.CLIENT,
      isActive: false,
    });
    revalidatePath("/superadmin/users");
    await sendEmail({
      to: email,
      subject: "Activá tu cuenta de Conflux",
      text: `Tu código de activación es ${getVerificationCode()}.`,
    });
  } catch (error) {
    if (isDuplicateKeyError(error)) {
      return { success: false, message: "El usuario ya existe", fields };
    }
    return { success: false, message: "No se pudo crear el usuario", fields };
  }

  // The page the visitor wanted before signing up travels to the login, so
  // after activating the account they get back to it.
  const params = new URLSearchParams({ email, created: "1" });
  const callbackPath = getCallbackPath(formData.get("callbackUrl"));
  if (callbackPath) params.set("callbackUrl", callbackPath);
  redirect(`/activate?${params}`);
}

export async function login(
  prevState: unknown,
  formData: FormData
): Promise<ActionResponse> {
  const fields = getFormFields(formData, ["email"]);
  const parsed = loginSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    return { success: false, message: parsed.error.issues[0].message, fields };
  }

  const { email, password } = parsed.data;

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
  } catch (error) {
    if (error instanceof AuthError) {
      return { success: false, message: "Credenciales incorrectas", fields };
    }
    throw error;
  }
}

export async function logout() {
  await signOut({ redirectTo: "/" });
}

// A designated administrator has no password yet: the first submit answers
// needsPassword, and the form asks for it before activating.
export async function activateAccount(
  prevState: unknown,
  formData: FormData
): Promise<ActionResponse & { needsPassword?: boolean }> {
  const fields = getFormFields(formData, ["email", "code"]);
  const parsed = activateAccountSchema.safeParse({
    email: formData.get("email"),
    code: formData.get("code"),
  });
  if (!parsed.success) {
    return { success: false, message: parsed.error.issues[0].message, fields };
  }

  const { email, code } = parsed.data;
  if (!isValidVerificationCode(code)) {
    return { success: false, message: "Código inválido. Intenta nuevamente.", fields };
  }

  try {
    await connectToDB();
    // Only an account that was never activated: a deactivated one cannot come back with the code.
    const user = await User.findOne({ email, isActive: false, activatedAt: null });
    if (!user) {
      return {
        success: false,
        message: "No hay una cuenta pendiente de activación con ese email",
        fields,
      };
    }

    if (!user.password) {
      if (!formData.has("password")) {
        return { success: false, needsPassword: true, fields };
      }
      const passwords = newPasswordSchema.safeParse({
        password: formData.get("password"),
        passwordrepeat: formData.get("passwordrepeat"),
      });
      if (!passwords.success) {
        return {
          success: false,
          needsPassword: true,
          message: passwords.error.issues[0].message,
          fields,
        };
      }
      user.password = await bcrypt.hash(passwords.data.password, 10);
    }

    user.isActive = true;
    user.activatedAt = new Date();
    await user.save();
    revalidatePath("/superadmin/users");
    return { success: true, message: "Cuenta activada. Ya podés iniciar sesión." };
  } catch {
    return { success: false, message: "No se pudo activar la cuenta", fields };
  }
}

// The three recovery steps answer the same whether the email has an account
// or not, so the form cannot be used to find out who is registered.
export async function requestPasswordReset(email: string): Promise<ActionResponse> {
  const parsed = emailSchema.safeParse(email);
  if (!parsed.success) {
    return { success: false, message: parsed.error.issues[0].message };
  }

  try {
    await connectToDB();
    const user = await User.findOne({ email: parsed.data, isActive: true });
    if (user) {
      await sendEmail({
        to: user.email,
        subject: "Recuperá tu contraseña",
        text: `Tu código de verificación es ${getVerificationCode()}.`,
      });
    }
    return { success: true };
  } catch {
    return { success: false, message: "No se pudo enviar el código" };
  }
}

export async function verifyResetCode(code: string): Promise<ActionResponse> {
  const parsed = verificationCodeSchema.safeParse(code);
  if (!parsed.success || !isValidVerificationCode(parsed.data)) {
    return { success: false, message: "Código inválido. Intenta nuevamente." };
  }
  return { success: true };
}

export async function resetPassword(formData: FormData): Promise<ActionResponse> {
  const parsed = resetPasswordSchema.safeParse({
    email: formData.get("email"),
    code: formData.get("code"),
    password: formData.get("password"),
  });
  if (!parsed.success) {
    return { success: false, message: parsed.error.issues[0].message };
  }

  const { email, code, password } = parsed.data;
  if (!isValidVerificationCode(code)) {
    return { success: false, message: "Código inválido. Intenta nuevamente." };
  }

  try {
    await connectToDB();
    await User.updateOne(
      { email, isActive: true },
      { password: await bcrypt.hash(password, 10) }
    );
    return { success: true };
  } catch {
    return { success: false, message: "No se pudo restablecer la contraseña" };
  }
}
