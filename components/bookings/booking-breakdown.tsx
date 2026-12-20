import { formatArs, withoutNationalTaxes } from "@/lib/currency";
import type { BookingBreakdown as BreakdownData } from "@/lib/pricing/booking-pricing";
import { cn } from "@/lib/utils";

interface BookingBreakdownProps {
  breakdown: BreakdownData | null;
  totalLabel: string;
  className?: string;
}

// The breakdown of a booking: the final price of the space and of the services,
// the total, the service charge it includes and the price without national taxes.
export function BookingBreakdown({ breakdown, totalLabel, className }: BookingBreakdownProps) {
  const amount = (value: number | undefined) => (value === undefined ? "—" : formatArs(value));
  const rows = [
    { label: "Precio del espacio", value: breakdown?.spacePrice },
    { label: "Servicios opcionales", value: breakdown?.servicesPrice },
  ];

  return (
    <div className={cn("text-sm", className)}>
      <dl className="divide-y divide-neutral-100">
        {rows.map((row) => (
          <div key={row.label} className="flex items-start justify-between gap-4 px-3 py-2.5">
            <dt className="text-neutral-600">{row.label}</dt>
            <dd className="shrink-0 text-right text-neutral-900 tabular-nums">{amount(row.value)}</dd>
          </div>
        ))}
      </dl>
      <div className="mt-1 flex items-baseline justify-between gap-4 rounded-xl bg-gradient-to-r from-primary-50 to-secondary-50 px-3 py-3">
        <span className="font-heading font-bold text-neutral-900">{totalLabel}</span>
        <span className="font-heading text-xl font-bold text-neutral-900 tabular-nums">{amount(breakdown?.totalAmount)}</span>
      </div>
      <p className="mt-2 px-3 text-xs text-neutral-500">
        Incluye un cargo por servicio de <span className="tabular-nums">{amount(breakdown?.commission)}</span>: el pago
        seguro, la política de cancelación y el soporte.
      </p>
      <p className="mt-1 px-3 text-right text-xs text-neutral-500">
        Precio sin impuestos nacionales:{" "}
        <span className="tabular-nums">{breakdown ? formatArs(withoutNationalTaxes(breakdown.totalAmount)) : "—"}</span>
      </p>
    </div>
  );
}
