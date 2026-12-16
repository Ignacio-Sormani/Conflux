import { formatArs, withoutNationalTaxes } from "@/lib/currency";
import type { BookingBreakdown as BreakdownData } from "@/lib/pricing/booking-pricing";

interface BookingBreakdownProps {
  breakdown: BreakdownData | null;
  // "Total" (P-003), "TOTAL A PAGAR" (P-004) or "TOTAL" (P-005).
  totalLabel: string;
}

// The breakdown of a booking: the final price of the space and of the services,
// the total, the service charge it includes and the price without national taxes.
export function BookingBreakdown({ breakdown, totalLabel }: BookingBreakdownProps) {
  const amount = (value: number | undefined) => (value === undefined ? "—" : formatArs(value));

  return (
    <div className="text-sm">
      <table className="w-full">
        <thead className="border-b border-neutral-200 text-left text-xs text-neutral-500">
          <tr>
            <th className="pb-2 font-medium">Concepto</th>
            <th className="pb-2 text-right font-medium">Monto</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-neutral-100">
          <tr>
            <td className="py-2.5 text-neutral-700">Precio del espacio</td>
            <td className="py-2.5 text-right text-neutral-900 tabular-nums">{amount(breakdown?.spacePrice)}</td>
          </tr>
          <tr>
            <td className="py-2.5 text-neutral-700">Servicios</td>
            <td className="py-2.5 text-right text-neutral-900 tabular-nums">{amount(breakdown?.servicesPrice)}</td>
          </tr>
          <tr className="bg-gradient-to-r from-primary-50 to-secondary-50">
            <td className="px-2 py-3 font-heading font-bold text-neutral-900">{totalLabel}</td>
            <td className="px-2 py-3 text-right font-heading text-lg font-bold text-neutral-900 tabular-nums">
              {amount(breakdown?.totalAmount)}
            </td>
          </tr>
        </tbody>
      </table>
      <p className="mt-2 text-xs text-neutral-500">
        Incluye un cargo por servicio de <span className="tabular-nums">{amount(breakdown?.commission)}</span>: el
        pago seguro, la política de cancelación y el soporte.
      </p>
      <p className="mt-1 text-xs text-neutral-500">
        Precio sin impuestos nacionales:{" "}
        <span className="tabular-nums">
          {breakdown ? formatArs(withoutNationalTaxes(breakdown.totalAmount)) : "—"}
        </span>
      </p>
    </div>
  );
}
