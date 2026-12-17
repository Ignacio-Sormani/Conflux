import type { OutreachStatus } from "@/lib/data/events";

// CU-003-008, prototype P-010.
export function OutreachStatusView({ status }: { status: OutreachStatus }) {
  const columns = [
    { label: "Invitados", value: status.invited },
    { label: "Sin enviar", value: status.notSent },
    { label: "Pendientes", value: status.pending },
    { label: "Confirmados", value: status.confirmed },
    { label: "Declinados", value: status.declined },
    ...(status.checkedIn !== undefined ? [{ label: "Asistentes", value: status.checkedIn }] : []),
  ];

  return (
    <section className="space-y-4 rounded-2xl bg-white p-5 ring-1 ring-neutral-200 sm:p-6">
      <div className="overflow-x-auto rounded-xl ring-1 ring-neutral-200">
        <table className="w-full table-fixed text-sm">
          <thead className="bg-neutral-50">
            <tr className="border-b border-neutral-200 text-xs text-neutral-500 [&>th]:px-3 [&>th]:py-3 [&>th]:text-center [&>th]:font-medium [&>th:not(:last-child)]:border-r [&>th:not(:last-child)]:border-neutral-200">
              {columns.map((column) => (
                <th key={column.label} className="w-28">
                  {column.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            <tr className="[&>td]:px-3 [&>td]:py-4 [&>td]:text-center">
              {columns.map((column) => (
                <td key={column.label} className="font-heading text-2xl font-bold text-neutral-900 tabular-nums">
                  {column.value}
                </td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>
      <p className="text-sm text-neutral-700">
        Capacidad máxima: <span className="font-semibold text-neutral-900 tabular-nums">{status.maxCapacity}</span>
        {" | "}
        Lugares disponibles: <span className="font-semibold text-neutral-900 tabular-nums">{status.availablePlaces}</span>
      </p>
    </section>
  );
}
