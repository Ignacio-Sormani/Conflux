import { RotateCcw } from "lucide-react";
import { cn } from "@/lib/utils";

interface WithdrawalNoticeProps {
  className?: string;
}

export function WithdrawalNotice({ className }: WithdrawalNoticeProps) {
  return (
    <p
      className={cn(
        "flex items-start gap-2 rounded-lg bg-primary-50 p-3 text-xs font-semibold text-primary-800 ring-1 ring-primary-200",
        className
      )}
    >
      <RotateCcw className="mt-0.5 size-3.5 shrink-0" />
      Tenés 10 días corridos desde el pago para arrepentirte sin costo, desde tu reserva o con el
      botón de arrepentimiento.
    </p>
  );
}
