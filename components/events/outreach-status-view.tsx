import type { OutreachStatus } from "@/lib/data/events";
import { cn } from "@/lib/utils";

interface Counter {
  label: string;
  value: number;
  // The color of its share in the bar by status; the totals have none.
  color?: string;
}

// CU-003-008, prototype P-010.
export function OutreachStatusView({ status }: { status: OutreachStatus }) {
  const counters: Counter[] = [
    { label: "Invitados", value: status.invited },
    { label: "Sin enviar", value: status.notSent, color: "bg-neutral-300" },
    { label: "Pendientes", value: status.pending, color: "bg-warning-400" },
    { label: "Confirmados", value: status.confirmed, color: "bg-primary-500" },
    { label: "Declinados", value: status.declined, color: "bg-error-400" },
    ...(status.checkedIn !== undefined ? [{ label: "Asistentes", value: status.checkedIn }] : []),
  ];
  const shares = counters.filter((counter) => counter.color && counter.value > 0);
  const occupancy = status.maxCapacity > 0 ? Math.min(100, Math.round((status.confirmed / status.maxCapacity) * 100)) : 0;

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {counters.map((counter) => (
          <div key={counter.label} className="rounded-2xl bg-white p-4 ring-1 ring-neutral-200">
            <p className="flex items-center gap-2 text-xs font-medium text-neutral-500">
              {counter.color && <span className={cn("size-2 rounded-full", counter.color)} aria-hidden="true" />}
              {counter.label}
            </p>
            <p className="mt-1 font-heading text-2xl font-bold text-neutral-900 tabular-nums">{counter.value}</p>
          </div>
        ))}
      </div>

      <section className="space-y-4 rounded-2xl bg-white p-5 ring-1 ring-neutral-200 sm:p-6">
        <p className="text-sm text-neutral-700">
          Capacidad máxima: <span className="font-semibold text-neutral-900 tabular-nums">{status.maxCapacity}</span>
          {" | "}
          Lugares disponibles: <span className="font-semibold text-neutral-900 tabular-nums">{status.availablePlaces}</span>
        </p>
        <div className="h-2.5 overflow-hidden rounded-full bg-neutral-100" aria-hidden="true">
          <div className="h-full rounded-full bg-gradient-to-r from-primary-500 to-secondary-500" style={{ width: `${occupancy}%` }} />
        </div>
        {status.invited > 0 && (
          <div className="flex h-2.5 gap-0.5 overflow-hidden rounded-full" aria-hidden="true">
            {shares.map((share) => (
              <div key={share.label} className={share.color} style={{ width: `${(share.value / status.invited) * 100}%` }} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
