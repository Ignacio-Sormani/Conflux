import type { BookingBreakdown } from "@/lib/pricing/booking-pricing";
import { formatUsd, formatUsdAsArs, withoutNationalTaxes } from "@/lib/currency";
import { cn } from "@/lib/utils";

interface BookingBreakdownTableProps {
  breakdown: BookingBreakdown;
  totalLabel?: string;
  className?: string;
}

export function BookingBreakdownTable({
  breakdown,
  totalLabel = "Total",
  className,
}: BookingBreakdownTableProps) {
  const rows = [
    { label: "Precio del espacio", amountUsd: breakdown.spacePrice },
    { label: "Servicios opcionales", amountUsd: breakdown.servicesPrice },
  ];

  return (
    <div className={cn("text-sm", className)}>
      <dl className="divide-y divide-neutral-100">
        {rows.map((row) => (
          <div key={row.label} className="flex items-start justify-between gap-4 py-2.5">
            <dt className="text-neutral-600">{row.label}</dt>
            <dd className="shrink-0 text-right tabular-nums">
              <span className="block text-neutral-900">{formatUsdAsArs(row.amountUsd)}</span>
              <span className="block text-xs text-neutral-400">{formatUsd(row.amountUsd)}</span>
            </dd>
          </div>
        ))}
      </dl>
      <div className="mt-1 flex items-baseline justify-between gap-4 rounded-xl bg-gradient-to-r from-primary-50 to-secondary-50 px-3 py-3">
        <span className="font-heading font-bold text-neutral-900">{totalLabel}</span>
        <span className="text-right">
          <span className="block font-heading text-xl font-bold tabular-nums text-neutral-900">
            {formatUsdAsArs(breakdown.totalAmount)}
          </span>
          <span className="block text-xs tabular-nums text-neutral-500">
            {formatUsd(breakdown.totalAmount)}
          </span>
        </span>
      </div>
      <p className="mt-2 text-xs text-neutral-500">
        Incluye un cargo por servicio de{" "}
        <span className="tabular-nums">{formatUsdAsArs(breakdown.commission)}</span>: el pago
        seguro, la política de cancelación y el soporte.
      </p>
      <p className="mt-1 text-right text-xs text-neutral-500">
        Precio sin impuestos nacionales:{" "}
        <span className="tabular-nums">{formatUsdAsArs(withoutNationalTaxes(breakdown.totalAmount))}</span>
      </p>
    </div>
  );
}
