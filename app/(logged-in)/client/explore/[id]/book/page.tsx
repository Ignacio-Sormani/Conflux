import Link from "next/link";
import { ChevronLeft, CreditCard, Clock, Lock, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { SpaceImage } from "@/components/space-image";

// Confirmar Reserva — Pago (CU-002-003 / CU-002-007). Desglose de precio +
// metodo de pago simulado. UI de ejemplo, sin funcionalidad.

const RESERVATION = [
  { label: "Espacio", value: "Salón Imperial" },
  { label: "Slot", value: "Domingo 19/07 · 20:00 – 02:00" },
  { label: "Servicios", value: "Pack Fiesta Total" },
];

const BREAKDOWN = [
  { label: "Precio base del slot", value: "$180.000" },
  { label: "Subtotal de servicios", value: "$45.000" },
  { label: "Comisión base (8%)", value: "$18.000", divider: true },
  { label: "Descuento por volumen (−2%)", value: "−$4.500", discount: true },
  { label: "Comisión efectiva", value: "$13.500" },
];

function BlockTitle({ children }: { children: React.ReactNode }) {
  return (
    <h2 className="mb-4 font-heading text-[13px] font-bold uppercase tracking-wider text-neutral-500">
      {children}
    </h2>
  );
}

export default function BookPage() {
  return (
    <div className="space-y-4 pb-8 md:pb-6">
      <Link
        href="/client/explore/1"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-neutral-500 transition-colors hover:text-primary-600"
      >
        <ChevronLeft className="h-4 w-4" />
        Volver al espacio
      </Link>

      <div>
        <h1 className="font-heading text-2xl font-bold tracking-tight text-neutral-900 sm:text-3xl">
          Confirmar reserva
        </h1>
        <div className="mt-1.5 flex items-center gap-2 text-[12.5px] text-neutral-400">
          <span>Espacio</span> › <span>Servicios</span> ›{" "}
          <span className="font-bold text-secondary-600">Pago</span>
        </div>
      </div>

      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[1fr_360px]">
        {/* LEFT: reservation + breakdown + payment method */}
        <div className="space-y-5">
          <Card variant="elevated" className="border border-neutral-100">
            <CardContent className="p-6">
              <BlockTitle>Resumen de la reserva</BlockTitle>
              {RESERVATION.map((r) => (
                <div
                  key={r.label}
                  className="flex justify-between py-2 text-sm text-neutral-500"
                >
                  <span>{r.label}</span>
                  <b className="text-neutral-800">{r.value}</b>
                </div>
              ))}
            </CardContent>
          </Card>

          <Card variant="elevated" className="border border-neutral-100">
            <CardContent className="p-6">
              <BlockTitle>Desglose de precio</BlockTitle>
              {BREAKDOWN.map((b) => (
                <div
                  key={b.label}
                  className={
                    "flex justify-between py-2 text-sm" +
                    (b.divider ? " border-t border-neutral-100" : "") +
                    (b.discount
                      ? " font-semibold text-success-600"
                      : " text-neutral-600")
                  }
                >
                  <span>{b.label}</span>
                  <span
                    className={
                      b.discount
                        ? ""
                        : "font-heading font-bold text-neutral-900"
                    }
                  >
                    {b.value}
                  </span>
                </div>
              ))}
            </CardContent>
          </Card>

          <Card variant="elevated" className="border border-neutral-100">
            <CardContent className="p-6">
              <BlockTitle>Método de pago</BlockTitle>
              <div className="flex items-center gap-3.5 rounded-xl border-[1.5px] border-primary-500 bg-primary-50 p-4">
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-info-500 to-info-600 text-white">
                  <CreditCard className="h-5 w-5" />
                </span>
                <div>
                  <b className="block font-heading text-sm font-bold text-neutral-800">
                    Mercado Pago
                  </b>
                  <span className="text-[12.5px] text-neutral-500">
                    Tarjeta de crédito/débito, dinero en cuenta o transferencia
                  </span>
                </div>
                <span className="ml-auto flex h-5 w-5 items-center justify-center rounded-full border-2 border-primary-500">
                  <span className="h-2.5 w-2.5 rounded-full bg-primary-500" />
                </span>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* RIGHT: sticky pay card */}
        <aside>
          <Card variant="elevated" className="sticky top-20 border border-neutral-100">
            <CardContent className="p-6">
              <div className="mb-4 flex items-center gap-3 border-b border-neutral-100 pb-4">
                <SpaceImage className="h-14 w-14 rounded-xl" iconClassName="h-5 w-5" />
                <div>
                  <h3 className="font-heading text-[15px] font-bold text-neutral-900">
                    Salón Imperial
                  </h3>
                  <p className="mt-0.5 text-xs text-neutral-500">
                    Dom 19/07 · 20:00 – 02:00
                  </p>
                </div>
              </div>

              <div className="my-4 flex items-baseline justify-between rounded-xl bg-gradient-to-br from-primary-50 to-secondary-50 p-4">
                <span className="text-[13px] font-semibold text-neutral-600">
                  Total a pagar
                </span>
                <span className="bg-gradient-to-r from-primary-500 to-secondary-500 bg-clip-text font-heading text-[28px] font-extrabold text-transparent">
                  $238.500
                </span>
              </div>

              <div className="mb-4 flex items-start gap-2.5 rounded-xl border border-warning-200 bg-warning-50 px-3.5 py-3 text-[12.5px] text-warning-700">
                <Clock className="mt-0.5 h-4 w-4 shrink-0" />
                <div>
                  <b>Vence en 7 días.</b> Si no se realiza el pago, la reserva se
                  cancelará automáticamente.
                </div>
              </div>

              <Button variant="gradient" size="lg" className="w-full gap-2 shadow-lg shadow-primary-500/20">
                <Lock className="h-4 w-4" />
                Confirmar y pagar
              </Button>

              <div className="mt-3 flex items-center justify-center gap-1.5 text-[11.5px] text-neutral-400">
                <ShieldCheck className="h-3.5 w-3.5" />
                Pago protegido · datos cifrados
              </div>
            </CardContent>
          </Card>
        </aside>
      </div>
    </div>
  );
}
