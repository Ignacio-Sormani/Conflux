"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { FormMessage } from "@/components/profile/form-message";
import { FormField } from "@/components/space-management/form-field";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { registerRating } from "@/lib/actions/bookings";
import type { BookingDetail } from "@/lib/data/bookings";
import { formatTimeRange, formatWeekdayDate } from "@/lib/date-format";
import { DESCRIPTION_MAX_LENGTH, formErrors, ratingSchema } from "@/lib/validations";
import { cn } from "@/lib/utils";

const SCORES = [
  { value: "1", label: "1 - Muy malo" },
  { value: "2", label: "2 - Malo" },
  { value: "3", label: "3 - Regular" },
  { value: "4", label: "4 - Muy bueno" },
  { value: "5", label: "5 - Excelente" },
];

function Block({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="rounded-2xl bg-white p-5 ring-1 ring-neutral-200">
      <h2 className="font-heading text-xs font-bold tracking-[0.14em] text-neutral-500 uppercase">{title}</h2>
      <div className="mt-3 text-sm text-neutral-700">{children}</div>
    </section>
  );
}

// CU-002-006, prototype P-006.
export function RatingForm({ booking }: { booking: BookingDetail }) {
  const [state, formAction, isPending] = useActionState(registerRating, null);
  const [clientErrors, setClientErrors] = useState<Record<string, string>>({});
  const errors = { ...state?.errors, ...clientErrors };
  const [score, setScore] = useState(state?.fields?.score ?? "");
  const detailHref = `/client/bookings/${booking.id}`;

  function validateFields(event: React.FormEvent<HTMLFormElement>) {
    const found = formErrors(ratingSchema, event.currentTarget);
    setClientErrors(found);
    if (Object.keys(found).length > 0) event.preventDefault();
  }

  return (
    <div className="mx-auto max-w-2xl space-y-5">
      <Link
        href={detailHref}
        className="inline-flex min-h-12 items-center gap-1.5 text-sm font-medium text-neutral-600 hover:text-primary-600 md:min-h-8"
      >
        <ArrowLeft className="size-4" />
        Volver al detalle de la reserva
      </Link>
      <h1 className="font-heading text-2xl font-bold text-neutral-900 sm:text-3xl">Calificar Espacio</h1>

      <Block title="Reserva">
        <p className="font-medium text-neutral-900">{booking.space.name}</p>
        <p className="tabular-nums">
          {formatWeekdayDate(booking.slot.startsAt, true)} | {formatTimeRange(booking.slot.startsAt, booking.slot.endsAt).replace(" a ", " - ")}
        </p>
      </Block>

      <form action={formAction} onSubmit={validateFields} noValidate className="space-y-5">
        <input type="hidden" name="bookingId" value={booking.id} />
        <Block title="Calificación">
          <div className="space-y-4">
            <FormField id="score" label="Puntuación" required error={errors.score}>
              <Select name="score" value={score} onValueChange={setScore}>
                <SelectTrigger
                  id="score"
                  aria-invalid={errors.score ? true : undefined}
                  className={cn("h-12 rounded-lg sm:max-w-60", errors.score && "border-error-500")}
                >
                  <SelectValue placeholder="Seleccionar puntuación" />
                </SelectTrigger>
                <SelectContent>
                  {SCORES.map((option) => (
                    <SelectItem key={option.value} value={option.value} className="min-h-10">
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <p className="text-xs text-neutral-500">(1 Muy malo / 2 Malo / 3 Regular / 4 Muy bueno / 5 Excelente)</p>
            </FormField>
            <FormField id="comment" label="Comentario (opcional)" error={errors.comment}>
              <Textarea
                id="comment"
                name="comment"
                defaultValue={state?.fields?.comment ?? ""}
                maxLength={DESCRIPTION_MAX_LENGTH}
                rows={4}
              />
            </FormField>
          </div>
        </Block>

        {!state?.errors && <FormMessage state={state} />}

        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Button asChild variant="ghost" size="lg">
            <Link href={detailHref}>Cancelar</Link>
          </Button>
          <Button type="submit" variant="gradient" size="lg" disabled={isPending} loading={isPending}>
            Enviar calificación
          </Button>
        </div>
      </form>
    </div>
  );
}
