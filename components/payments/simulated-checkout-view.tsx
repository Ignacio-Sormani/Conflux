"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import { CreditCard, FlaskConical, Lock, Wallet } from "lucide-react";
import { FieldError } from "@/components/auth/field-error";
import { Button } from "@/components/ui/button";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { formatArs } from "@/lib/currency";
import { formatDay, formatTime } from "@/lib/date-format";
import { installmentOptions, TEST_PAYMENT_METHODS, type TestPaymentMethodId } from "@/lib/payments/gateway";
import { payAtGateway } from "@/lib/payments/simulated-checkout";
import { cn } from "@/lib/utils";

const METHOD_ICONS = { credit: CreditCard, debit: CreditCard, account: Wallet } as const;

interface SimulatedCheckoutViewProps {
  bookingId: string;
  spaceName: string;
  startsAt: string;
  amount: number;
}

export function SimulatedCheckoutView({ bookingId, spaceName, startsAt, amount }: SimulatedCheckoutViewProps) {
  const [state, formAction, isPending] = useActionState(payAtGateway.bind(null, bookingId), null);
  const [method, setMethod] = useState<TestPaymentMethodId>("credit");
  const installments = installmentOptions(amount);

  return (
    <div className="min-h-dvh bg-neutral-100">
      <div className="border-b border-warning-200 bg-warning-50">
        <div className="mx-auto flex max-w-5xl flex-col gap-2 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="flex items-center gap-2 text-sm text-warning-800">
            <FlaskConical className="size-4 shrink-0" />
            Simulación de la pasarela de pago. No se procesan pagos reales.
          </p>
          <Button asChild variant="outline" className="border-warning-400 text-warning-800 hover:bg-warning-100">
            <Link href={`/client/bookings/${bookingId}/payment?payment=rejected`}>Simular pago rechazado</Link>
          </Button>
        </div>
      </div>

      <header className="border-b border-neutral-200 bg-white">
        <div className="mx-auto flex max-w-5xl items-center gap-2 px-4 py-4">
          <Lock className="size-4 text-neutral-500" />
          <span className="font-heading text-base font-bold text-neutral-900">Pasarela de pago (simulación)</span>
        </div>
      </header>

      <main className="mx-auto grid max-w-5xl items-start gap-5 px-4 py-6 lg:grid-cols-[1fr_340px] lg:py-10">
        <aside className="rounded-2xl bg-white p-5 ring-1 ring-neutral-200 lg:order-last">
          <h2 className="font-heading text-sm font-bold text-neutral-900">Resumen de la compra</h2>
          <p className="mt-3 text-sm text-neutral-700">Reserva en {spaceName}</p>
          <p className="text-sm text-neutral-500">
            {formatDay(startsAt)} · {formatTime(startsAt)}
          </p>
          <p className="mt-3 text-xs text-neutral-500">Vendido por Conflux</p>
          <div className="mt-4 flex items-baseline justify-between border-t border-neutral-200 pt-4">
            <span className="text-sm text-neutral-700">Pagás</span>
            <span className="font-heading text-2xl font-bold text-neutral-900 tabular-nums">{formatArs(amount)}</span>
          </div>
        </aside>

        <form action={formAction} className="space-y-5">
          <h1 className="font-heading text-xl font-bold text-neutral-900 sm:text-2xl">¿Cómo querés pagar?</h1>

          <RadioGroup
            name="method"
            value={method}
            onValueChange={(value) => setMethod(value as TestPaymentMethodId)}
            className="gap-0 overflow-hidden rounded-2xl bg-white ring-1 ring-neutral-200"
          >
            {TEST_PAYMENT_METHODS.map((option) => {
              const Icon = METHOD_ICONS[option.id];
              const selected = method === option.id;
              return (
                <div key={option.id} className={cn("border-b border-neutral-100 last:border-b-0", selected && "bg-primary-50/50")}>
                  <label className="flex min-h-16 cursor-pointer items-center gap-3 px-4 py-3">
                    <RadioGroupItem value={option.id} />
                    <span className="flex size-10 items-center justify-center rounded-xl bg-primary-100 text-primary-600">
                      <Icon className="size-5" />
                    </span>
                    <span>
                      <span className="block text-sm font-semibold text-neutral-900">{option.name}</span>
                      <span className="block text-xs text-neutral-500">{option.detail}</span>
                    </span>
                  </label>
                  {option.id === "credit" && selected && (
                    <div className="px-4 pb-4 sm:pl-[4.75rem]">
                      <Select name="installments" defaultValue="1">
                        <SelectTrigger aria-label="Cuotas" className="h-12 md:h-10">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {installments.map((installment) => (
                            <SelectItem key={installment.count} value={String(installment.count)}>
                              {installment.count === 1
                                ? `1 cuota de ${formatArs(installment.amount)}`
                                : `${installment.count} cuotas de ${formatArs(installment.amount)} sin interés`}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  )}
                </div>
              );
            })}
          </RadioGroup>

          {state && !state.success && <FieldError message={state.message} />}

          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-between">
            <Button asChild variant="ghost" size="lg">
              <Link href="/client/bookings">Volver sin pagar</Link>
            </Button>
            <Button type="submit" size="lg" className="sm:min-w-40" disabled={isPending} loading={isPending}>
              Pagar
            </Button>
          </div>
        </form>
      </main>
    </div>
  );
}
