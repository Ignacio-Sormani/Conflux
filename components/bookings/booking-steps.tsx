import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

const STEPS = ["Horario y servicios", "Pago", "Confirmación"];

// The steps of the booking flow, as in the mockups: 0 choosing, 1 paying, 2 confirmed.
export function BookingSteps({ current }: { current: number }) {
  return (
    <ol className="flex items-center gap-2 text-xs font-medium sm:text-sm" aria-label="Pasos de la reserva">
      {STEPS.map((step, index) => {
        const done = index < current;
        const active = index === current;
        return (
          <li key={step} className="flex items-center gap-2">
            <span
              className={cn(
                "flex size-6 shrink-0 items-center justify-center rounded-full text-[11px] font-bold",
                done && "bg-primary-500 text-white",
                active && "bg-gradient-to-br from-primary-500 to-secondary-500 text-white",
                !done && !active && "bg-neutral-200 text-neutral-500"
              )}
            >
              {done ? <Check className="size-3.5" /> : index + 1}
            </span>
            <span
              className={cn(active ? "text-neutral-900" : "text-neutral-500", !active && "max-sm:hidden")}
              aria-current={active ? "step" : undefined}
            >
              {step}
            </span>
            {index < STEPS.length - 1 && <span className="h-px w-4 bg-neutral-300 sm:w-8" />}
          </li>
        );
      })}
    </ol>
  );
}
