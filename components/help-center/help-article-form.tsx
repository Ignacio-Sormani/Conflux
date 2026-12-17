"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import { ArrowLeft, FileText } from "lucide-react";
import { FormMessage } from "@/components/profile/form-message";
import { FormField, fieldProps } from "@/components/space-management/form-field";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { SectionCard } from "@/components/work-screen/section-card";
import { createHelpArticle, modifyHelpArticle } from "@/lib/actions/help-articles";
import type { HelpArticleFormData } from "@/lib/data/help-articles";
import { ARTICLE_CONTENT_MAX_LENGTH, formErrors, helpArticleSchema, TEXT_MAX_LENGTH } from "@/lib/validations";

// The content is plain text: a blank line starts a new paragraph.
export function HelpArticleForm({ article }: { article?: HelpArticleFormData }) {
  const isEditing = article !== undefined;
  const [state, formAction, isPending] = useActionState(isEditing ? modifyHelpArticle : createHelpArticle, null);
  const [clientErrors, setClientErrors] = useState<Record<string, string>>({});
  const errors = { ...state?.errors, ...clientErrors };

  function validateFields(event: React.FormEvent<HTMLFormElement>) {
    const found = formErrors(helpArticleSchema, event.currentTarget);
    setClientErrors(found);
    if (Object.keys(found).length > 0) event.preventDefault();
  }

  const value = (field: keyof Omit<HelpArticleFormData, "id">) => state?.fields?.[field] ?? article?.[field] ?? "";

  return (
    <div className="mx-auto max-w-3xl space-y-5 md:space-y-6">
      <Link
        href="/superadmin/help"
        className="inline-flex min-h-12 items-center gap-1.5 text-sm font-medium text-neutral-600 hover:text-primary-600 md:min-h-8"
      >
        <ArrowLeft className="size-4" />
        Volver al Centro de Ayuda
      </Link>

      <h1 className="font-heading text-2xl font-bold text-neutral-900 sm:text-3xl">
        {isEditing ? "Modificar artículo" : "Nuevo artículo"}
      </h1>

      <form action={formAction} onSubmit={validateFields} className="space-y-5 md:space-y-6" noValidate>
        {article && <input type="hidden" name="id" value={article.id} />}

        <SectionCard icon={FileText} title="Datos del artículo">
          <div className="space-y-4">
            <FormField id="title" label="Título" required error={errors.title}>
              <Input {...fieldProps("title", errors, value("title"))} maxLength={TEXT_MAX_LENGTH} inputSize="lg" />
            </FormField>

            <FormField id="content" label="Contenido" required error={errors.content}>
              <Textarea {...fieldProps("content", errors, value("content"))} maxLength={ARTICLE_CONTENT_MAX_LENGTH} rows={14} />
            </FormField>
          </div>
        </SectionCard>

        <FormMessage state={state} />

        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Button asChild variant="ghost" size="lg">
            <Link href="/superadmin/help">Cancelar</Link>
          </Button>
          <Button type="submit" variant="gradient" size="lg" disabled={isPending} loading={isPending}>
            Guardar
          </Button>
        </div>
      </form>
    </div>
  );
}
