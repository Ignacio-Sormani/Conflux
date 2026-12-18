"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import { Star } from "lucide-react";
import { FormMessage } from "@/components/profile/form-message";
import { fieldProps, FormField } from "@/components/space-management/form-field";
import { QueryHeading, SupportBackLink } from "@/components/support/client-query-view";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Textarea } from "@/components/ui/textarea";
import { SectionCard } from "@/components/work-screen/section-card";
import { rateAttention } from "@/lib/actions/support";
import type { ClientQueryDetail } from "@/lib/data/support";
import { DESCRIPTION_MAX_LENGTH, formErrors, ratingSchema } from "@/lib/validations";

const SCORES = ["1", "2", "3", "4", "5"];

// CU-004-006, prototype P-005.
export function RateAttentionForm({ query }: { query: ClientQueryDetail }) {
  const [state, formAction, isPending] = useActionState(rateAttention, null);
  const [clientErrors, setClientErrors] = useState<Record<string, string>>({});
  const errors = { ...state?.errors, ...clientErrors };
  // Controlled, so the choice survives the reset of the form after an error.
  const [score, setScore] = useState("");

  function validateFields(event: React.FormEvent<HTMLFormElement>) {
    const found = formErrors(ratingSchema, event.currentTarget);
    setClientErrors(found);
    if (Object.keys(found).length > 0) event.preventDefault();
  }

  return (
    <div className="space-y-5">
      <SupportBackLink />
      <QueryHeading query={query} />

      <form action={formAction} onSubmit={validateFields} noValidate className="space-y-5">
        <input type="hidden" name="queryId" value={query.id} />
        <SectionCard icon={Star} title="¿Cómo fue la atención que recibiste?">
          <div className="space-y-4">
            <FormField id="score" label="Puntaje" required error={errors.score}>
              <RadioGroup
                id="score"
                name="score"
                value={score}
                onValueChange={setScore}
                aria-invalid={errors.score ? true : undefined}
                className="flex flex-wrap gap-4"
              >
                {SCORES.map((score) => (
                  <div key={score} className="flex min-h-12 items-center gap-2 md:min-h-8">
                    <RadioGroupItem value={score} id={`score-${score}`} />
                    <Label htmlFor={`score-${score}`} className="text-sm text-neutral-700">
                      {score}
                    </Label>
                  </div>
                ))}
              </RadioGroup>
            </FormField>
            <FormField id="comment" label="Comentario" error={errors.comment}>
              <Textarea
                {...fieldProps("comment", errors, state?.fields?.comment ?? "")}
                maxLength={DESCRIPTION_MAX_LENGTH}
                rows={4}
              />
            </FormField>
            {!state?.errors && <FormMessage state={state} />}
          </div>
        </SectionCard>

        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-between">
          <Button asChild variant="ghost" className="w-full sm:w-auto">
            <Link href="/client/support">Omitir</Link>
          </Button>
          <Button type="submit" variant="gradient" disabled={isPending} loading={isPending} className="w-full sm:w-auto">
            Enviar calificación
          </Button>
        </div>
      </form>
    </div>
  );
}
