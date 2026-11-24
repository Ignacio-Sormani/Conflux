import { formatUsd, formatUsdAsArs, withoutNationalTaxes } from "@/lib/currency";
import { cn } from "@/lib/utils";

interface PriceTagProps {
  amountUsd: number;
  prefix?: string;
  size?: "sm" | "md" | "lg";
  inverted?: boolean;
  align?: "start" | "end";
  className?: string;
}

const SIZES = {
  sm: { main: "text-sm", secondary: "text-[11px]" },
  md: { main: "text-lg", secondary: "text-xs" },
  lg: { main: "text-2xl sm:text-3xl", secondary: "text-sm" },
};

export function PriceTag({
  amountUsd,
  prefix,
  size = "md",
  inverted = false,
  align = "start",
  className,
}: PriceTagProps) {
  return (
    <div
      className={cn(
        "flex flex-col leading-tight",
        align === "end" ? "items-end text-right" : "items-start",
        className
      )}
    >
      <div className="flex items-baseline gap-1">
        {prefix && (
          <span className={cn("text-xs", inverted ? "text-neutral-300" : "text-neutral-500")}>
            {prefix}
          </span>
        )}
        <span
          className={cn(
            "font-heading font-bold tabular-nums",
            SIZES[size].main,
            inverted ? "text-white" : "text-neutral-900"
          )}
        >
          {formatUsdAsArs(amountUsd)}
        </span>
      </div>
      <span
        className={cn(
          "tabular-nums",
          SIZES[size].secondary,
          inverted ? "text-neutral-400" : "text-neutral-500"
        )}
      >
        {formatUsd(amountUsd)}
      </span>
      <span
        className={cn(
          "text-[10px] tabular-nums",
          inverted ? "text-neutral-400" : "text-neutral-500"
        )}
      >
        Precio sin impuestos nacionales: {formatUsdAsArs(withoutNationalTaxes(amountUsd))}
      </span>
    </div>
  );
}
