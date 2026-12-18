"use client";

import { useState, useTransition } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Eye, LifeBuoy } from "lucide-react";
import { ListEmptyState } from "@/components/list-empty-state";
import { formatQueryNumber, ratingText, SUPPORT_QUERY_STATUS_LABELS } from "@/components/support/support-labels";
import { SupportStatusBadge } from "@/components/support/support-status-badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ActionButton } from "@/components/work-screen/action-button";
import { ListFooter } from "@/components/work-screen/list-footer";
import type { SupportQueryFilters, SupportQueryListItem } from "@/lib/data/support";
import { formatDayMonth } from "@/lib/date-format";
import { SupportQueryStatus } from "@/lib/enums";
import { cn } from "@/lib/utils";

const PAGE_SIZE = 10;
const ALL = "all";

interface SupportQueriesViewProps {
  queries: SupportQueryListItem[];
  filters: SupportQueryFilters;
}

function QueryIcon({ className }: { className?: string }) {
  return (
    <span className={cn("flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary-100 text-primary-600", className)}>
      <LifeBuoy className="size-5" />
    </span>
  );
}

// Every support query of the platform. The Super Admin attends the escalated
// ones from their detail; the rest are only read.
export function SupportQueriesView({ queries, filters }: SupportQueriesViewProps) {
  const router = useRouter();
  const pathname = usePathname();
  const [isFiltering, startFiltering] = useTransition();
  const [page, setPage] = useState(0);

  // The filter lives in the address, so the server applies it.
  function applyStatus(value: string) {
    setPage(0);
    const href = value === ALL ? pathname : `${pathname}?status=${value}`;
    startFiltering(() => router.replace(href, { scroll: false }));
  }

  const pageCount = Math.max(1, Math.ceil(queries.length / PAGE_SIZE));
  const currentPage = Math.min(page, pageCount - 1);
  const visible = queries.slice(currentPage * PAGE_SIZE, (currentPage + 1) * PAGE_SIZE);

  const viewDetail = (query: SupportQueryListItem) => (
    <ActionButton
      label="Ver detalle"
      ariaLabel={`Ver el detalle de la consulta ${formatQueryNumber(query.number)}`}
      icon={Eye}
      tone="primary"
      onClick={() => router.push(`/superadmin/support/${query.id}`)}
    />
  );

  const header = <h1 className="font-heading text-2xl font-bold text-neutral-900 sm:text-3xl">Soporte</h1>;

  if (queries.length === 0 && filters.status === undefined) {
    return (
      <div className="flex flex-col gap-5">
        {header}
        <ListEmptyState icon={LifeBuoy} title="No hay consultas registradas." />
      </div>
    );
  }

  return (
    <div className="flex min-h-[calc(100dvh-6rem)] flex-col gap-5 md:min-h-[calc(100dvh-2.5rem)] lg:min-h-[calc(100dvh-4rem)]">
      {header}

      <section className="flex flex-1 flex-col overflow-hidden rounded-2xl bg-white ring-1 ring-neutral-200">
        <div className="border-b border-neutral-100 p-4">
          <Select value={filters.status ?? ALL} onValueChange={applyStatus}>
            <SelectTrigger aria-label="Filtrar por estado" className="h-12 rounded-lg sm:max-w-48 md:h-10">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={ALL} className="min-h-10">Todos los estados</SelectItem>
              {Object.values(SupportQueryStatus).map((status) => (
                <SelectItem key={status} value={status} className="min-h-10">
                  {SUPPORT_QUERY_STATUS_LABELS[status]}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className={cn("flex-1 transition-opacity", isFiltering && "opacity-60")}>
          <table className="hidden w-full table-fixed text-sm lg:table">
            <thead className="bg-neutral-50">
              <tr className="border-b border-neutral-200 text-center text-xs text-neutral-500 [&>th]:px-3 [&>th]:py-3 [&>th]:font-medium [&>th:not(:last-child)]:border-r [&>th:not(:last-child)]:border-neutral-200 [&>th:first-child]:pl-4">
                <th className="w-24">Consulta</th>
                <th className="w-44 !text-left">Cliente</th>
                <th className="!text-left">Asunto</th>
                <th className="w-24">Inicio</th>
                <th className="w-32">Estado</th>
                <th className="hidden w-24 xl:table-cell">Derivada</th>
                <th className="hidden w-32 xl:table-cell">Calificación</th>
                <th className="w-24">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {visible.map((query) => (
                <tr
                  key={query.id}
                  className="text-center transition-colors hover:bg-primary-50/50 [&>td]:px-3 [&>td]:py-3 [&>td:first-child]:pl-4"
                >
                  <td className="font-medium text-neutral-900 tabular-nums">{formatQueryNumber(query.number)}</td>
                  <td className="truncate text-left text-neutral-700">{query.clientName}</td>
                  <td className="text-left">
                    <div className="flex min-w-0 items-center gap-3">
                      <QueryIcon />
                      <p className="truncate font-medium text-neutral-900">{query.subject}</p>
                    </div>
                  </td>
                  <td className="text-neutral-700 tabular-nums">{formatDayMonth(query.createdAt)}</td>
                  <td>
                    <SupportStatusBadge status={query.status} />
                  </td>
                  <td className="hidden text-neutral-700 xl:table-cell">{query.isEscalated ? "Sí" : "No"}</td>
                  <td className="hidden text-neutral-700 xl:table-cell">{ratingText(query.status, query.score)}</td>
                  <td>
                    <span className="flex justify-center">{viewDetail(query)}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          <ul className="divide-y divide-neutral-100 lg:hidden">
            {visible.map((query) => (
              <li key={query.id} className="flex items-start gap-3 px-4 py-3.5 transition-colors hover:bg-primary-50/50">
                <QueryIcon className="mt-0.5" />
                <div className="min-w-0 flex-1 space-y-1.5">
                  <p className="truncate text-sm font-semibold text-neutral-900">
                    <span className="tabular-nums">{formatQueryNumber(query.number)}</span> - {query.subject}
                  </p>
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1.5 text-xs text-neutral-500">
                    <SupportStatusBadge status={query.status} />
                    <span>{query.clientName}</span>
                    <span className="tabular-nums">{formatDayMonth(query.createdAt)}</span>
                    <span>Derivada: {query.isEscalated ? "Sí" : "No"}</span>
                    {query.status === SupportQueryStatus.CLOSED && <span>{ratingText(query.status, query.score)}</span>}
                  </div>
                </div>
                {viewDetail(query)}
              </li>
            ))}
          </ul>
        </div>

        <ListFooter
          shown={visible.length}
          total={queries.length}
          noun="consultas"
          page={currentPage}
          pageCount={pageCount}
          onPageChange={setPage}
        />
      </section>
    </div>
  );
}
