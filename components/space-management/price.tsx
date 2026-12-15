import { formatArs, withoutNationalTaxes } from "@/lib/currency";
import { cn } from "@/lib/utils";

// The price with taxes and, below it, the price without national taxes.
export function Price({ amount, className }: { amount: number; className?: string }) {
  return (
    <span className={cn("flex flex-col leading-tight", className)}>
      <span className="font-semibold text-neutral-900 tabular-nums">{formatArs(amount)}</span>
      <span className="text-[11px] text-neutral-500 tabular-nums">
        {formatArs(withoutNationalTaxes(amount))} sin imp. nac.
      </span>
    </span>
  );
}
