import { Star } from "lucide-react";
import { cn } from "@/lib/utils";

interface RatingBadgeProps {
  average: number;
  count: number;
  inverted?: boolean;
  className?: string;
}

const decimalFormatter = new Intl.NumberFormat("es-AR", {
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
});

export function RatingBadge({ average, count, inverted = false, className }: RatingBadgeProps) {
  if (count === 0) {
    return <span className={cn("text-xs text-neutral-400", className)}>Sin calificaciones</span>;
  }
  return (
    <span
      className={cn("inline-flex items-center gap-1 text-sm", className)}
      aria-label={`Calificación ${decimalFormatter.format(average)} de 5, ${count} opiniones`}
    >
      <Star className="size-4 fill-warning-400 text-warning-400" />
      <span className={cn("font-semibold", inverted ? "text-white" : "text-neutral-900")}>
        {decimalFormatter.format(average)}
      </span>
      <span className={inverted ? "text-neutral-300" : "text-neutral-500"}>({count})</span>
    </span>
  );
}

export function StarRow({ score, className }: { score: number; className?: string }) {
  return (
    <span className={cn("inline-flex gap-0.5", className)} aria-label={`${score} de 5`}>
      {Array.from({ length: 5 }, (_, i) => (
        <Star
          key={i}
          className={cn(
            "size-3.5",
            i < score ? "fill-warning-400 text-warning-400" : "fill-neutral-200 text-neutral-200"
          )}
        />
      ))}
    </span>
  );
}
