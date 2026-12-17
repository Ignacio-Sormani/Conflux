"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireRole } from "@/lib/auth-guard";
import { connectToDB } from "@/lib/database";
import { UserRole } from "@/lib/enums";
import { getFormFields } from "@/lib/form-fields";
import { fieldErrors, helpArticleSchema, objectIdSchema } from "@/lib/validations";
import { HelpArticle } from "@/models";
import type { ActionResponse } from "./types";

const ARTICLE_FIELDS = ["title", "content"];
const UNAUTHORIZED: ActionResponse = { success: false, message: "No autorizado" };
const ARTICLE_NOT_FOUND: ActionResponse = { success: false, message: "Artículo no encontrado" };

function revalidateHelpCenter() {
  revalidatePath("/superadmin/help");
  revalidatePath("/help", "layout");
}

// A new article is a draft until the Super Admin publishes it.
export async function createHelpArticle(prevState: unknown, formData: FormData): Promise<ActionResponse> {
  if (!(await requireRole(UserRole.SUPERADMIN))) return UNAUTHORIZED;

  const fields = getFormFields(formData, ARTICLE_FIELDS);
  const validated = helpArticleSchema.safeParse(fields);
  if (!validated.success) {
    return { success: false, message: "Revisá los campos marcados", errors: fieldErrors(validated.error), fields };
  }

  try {
    await connectToDB();
    await HelpArticle.create(validated.data);
  } catch {
    return { success: false, message: "No se pudo crear el artículo", fields };
  }

  revalidateHelpCenter();
  redirect("/superadmin/help?saved=created");
}

export async function modifyHelpArticle(prevState: unknown, formData: FormData): Promise<ActionResponse> {
  if (!(await requireRole(UserRole.SUPERADMIN))) return UNAUTHORIZED;

  const parsedId = objectIdSchema.safeParse(formData.get("id"));
  if (!parsedId.success) return ARTICLE_NOT_FOUND;

  const fields = getFormFields(formData, ARTICLE_FIELDS);
  const validated = helpArticleSchema.safeParse(fields);
  if (!validated.success) {
    return { success: false, message: "Revisá los campos marcados", errors: fieldErrors(validated.error), fields };
  }

  try {
    await connectToDB();
    const article = await HelpArticle.findById(parsedId.data);
    if (!article) return { ...ARTICLE_NOT_FOUND, fields };

    article.set(validated.data);
    await article.save();
  } catch {
    return { success: false, message: "No se pudieron guardar los cambios", fields };
  }

  revalidateHelpCenter();
  redirect("/superadmin/help?saved=modified");
}

export async function publishHelpArticle(articleId: string): Promise<ActionResponse> {
  if (!(await requireRole(UserRole.SUPERADMIN))) return UNAUTHORIZED;
  if (!objectIdSchema.safeParse(articleId).success) return ARTICLE_NOT_FOUND;

  try {
    await connectToDB();
    const article = await HelpArticle.findById(articleId);
    if (!article) return ARTICLE_NOT_FOUND;

    article.isPublished = true;
    await article.save();
  } catch {
    return { success: false, message: "No se pudo publicar el artículo" };
  }

  revalidateHelpCenter();
  return { success: true, message: "Artículo publicado" };
}

export async function deleteHelpArticle(articleId: string): Promise<ActionResponse> {
  if (!(await requireRole(UserRole.SUPERADMIN))) return UNAUTHORIZED;
  if (!objectIdSchema.safeParse(articleId).success) return ARTICLE_NOT_FOUND;

  try {
    await connectToDB();
    const article = await HelpArticle.findById(articleId);
    if (!article) return ARTICLE_NOT_FOUND;

    article.deletedAt = new Date();
    await article.save();
  } catch {
    return { success: false, message: "No se pudo eliminar el artículo" };
  }

  revalidateHelpCenter();
  return { success: true, message: "Artículo eliminado" };
}
