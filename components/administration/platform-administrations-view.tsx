"use client";

import { useOptimistic, useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Building2, CircleCheck, CircleOff, Eye, Plus, Search } from "lucide-react";
import {
  AdministrationStatusDialog,
  type AdministrationStatusTarget,
} from "@/components/administration/administration-status-dialog";
import { ListEmptyState } from "@/components/list-empty-state";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ActionButton } from "@/components/work-screen/action-button";
import { BADGE, INACTIVE_BADGE } from "@/components/work-screen/badge-styles";
import { ListFooter } from "@/components/work-screen/list-footer";
import { StatCard } from "@/components/work-screen/stat-card";
import { StatusBadge } from "@/components/work-screen/status-badge";
import { activateAdministration, deactivateAdministration } from "@/lib/actions/administrations";
import { ACTIVATION_REQUIREMENTS } from "@/lib/administration-activation";
import type { AdministrationListItem } from "@/lib/data/administrations";
import { cn } from "@/lib/utils";

const PAGE_SIZE = 10;
const ALL = "all";

type AdministrationRow = AdministrationListItem & { pending?: boolean };

function AdministrationTile({ administration }: { administration: AdministrationRow }) {
  return (
    <span className="relative shrink-0">
      <span
        aria-hidden="true"
        className={cn(
          "flex size-10 items-center justify-center rounded-xl bg-gradient-to-br text-white",
          administration.isActive ? "from-primary-500 to-secondary-500" : "from-neutral-300 to-neutral-400"
        )}
      >
        <Building2 className="size-5" />
      </span>
      <span
        role="img"
        aria-label={administration.isActive ? "Activa" : "Inactiva"}
        title={administration.isActive ? "Activa" : "Inactiva"}
        className={cn(
          "absolute -right-0.5 -bottom-0.5 size-3 rounded-full ring-2 ring-white",
          administration.isActive ? "bg-success-500" : "bg-neutral-400"
        )}
      />
    </span>
  );
}

function PaymentAccountBadge({ administration }: { administration: AdministrationRow }) {
  if (!administration.isActive) {
    return (
      <span className={cn(BADGE, INACTIVE_BADGE)}>{administration.isPaymentAccountLinked ? "Vinculada" : "Sin vincular"}</span>
    );
  }
  return administration.isPaymentAccountLinked ? (
    <span className={cn(BADGE, "bg-success-50 text-success-700 ring-1 ring-success-200")}>Vinculada</span>
  ) : (
    <span className={cn(BADGE, "bg-warning-50 text-warning-700 ring-1 ring-warning-200")}>Sin vincular</span>
  );
}

function RowActions({
  administration,
  onView,
  onToggle,
  align = "end",
}: {
  administration: AdministrationRow;
  onView: () => void;
  onToggle: () => void;
  align?: "center" | "end";
}) {
  return (
    <span className={cn("flex gap-1", align === "center" ? "justify-center" : "justify-end")}>
      <ActionButton
        label="Ver detalle"
        ariaLabel={`Ver el detalle de ${administration.name}`}
        icon={Eye}
        tone="primary"
        onClick={onView}
      />
      {administration.isActive ? (
        <ActionButton
          label="Desactivar"
          ariaLabel={`Desactivar ${administration.name}`}
          icon={CircleOff}
          tone="error"
          pending={administration.pending}
          onClick={onToggle}
        />
      ) : (
        <ActionButton
          label="Activar"
          ariaLabel={`Activar ${administration.name}`}
          icon={CircleCheck}
          tone="success"
          pending={administration.pending}
          onClick={onToggle}
        />
      )}
    </span>
  );
}

export function PlatformAdministrationsView({ administrations: savedAdministrations }: { administrations: AdministrationListItem[] }) {
  const router = useRouter();
  const [isChanging, startChanging] = useTransition();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState(ALL);
  const [page, setPage] = useState(0);
  const [administrationToConfirm, setAdministrationToConfirm] = useState<AdministrationStatusTarget | null>(null);

  const [administrations, showStatusChange] = useOptimistic<AdministrationRow[], string>(
    savedAdministrations,
    (current, administrationId) =>
      current.map((administration) =>
        administration.id === administrationId
          ? { ...administration, isActive: !administration.isActive, pending: true }
          : administration
      )
  );

  const active = administrations.filter((administration) => administration.isActive).length;
  const needle = search.trim().toLowerCase();
  const filtered = administrations.filter((administration) => {
    if (needle && !administration.name.toLowerCase().includes(needle)) return false;
    if (statusFilter === "active" && !administration.isActive) return false;
    if (statusFilter === "inactive" && administration.isActive) return false;
    return true;
  });

  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, pageCount - 1);
  const visible = filtered.slice(currentPage * PAGE_SIZE, (currentPage + 1) * PAGE_SIZE);

  // An administration without an active administrator or its payment account cannot be activated.
  function askToChange(administration: AdministrationRow) {
    if (!administration.isActive && !administration.canActivate) {
      toast.error(ACTIVATION_REQUIREMENTS);
      return;
    }
    setAdministrationToConfirm(administration);
  }

  function changeStatus(administration: AdministrationStatusTarget) {
    setAdministrationToConfirm(null);
    startChanging(async () => {
      showStatusChange(administration.id);
      const result = administration.isActive
        ? await deactivateAdministration(administration.id)
        : await activateAdministration(administration.id);
      if (result.success) {
        toast.success(result.message);
      } else {
        toast.error(result.message);
      }
    });
  }

  const handlers = (administration: AdministrationRow) => ({
    onView: () => router.push(`/superadmin/administrations/${administration.id}`),
    onToggle: () => askToChange(administration),
  });

  const header = (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <h1 className="font-heading text-2xl font-bold text-neutral-900 sm:text-3xl">Administraciones</h1>
      <Button asChild variant="gradient" className="w-full sm:w-auto">
        <Link href="/superadmin/administrations/new">
          <Plus className="size-4" />
          Nueva administración
        </Link>
      </Button>
    </div>
  );

  if (administrations.length === 0) {
    return (
      <div className="flex flex-col gap-5">
        {header}
        <ListEmptyState
          icon={Building2}
          title="No hay administraciones registradas."
          action={{ label: "Nueva administración", icon: Plus, onClick: () => router.push("/superadmin/administrations/new") }}
        />
      </div>
    );
  }

  return (
    <div className="flex min-h-[calc(100dvh-6rem)] flex-col gap-5 md:min-h-[calc(100dvh-2.5rem)] lg:min-h-[calc(100dvh-4rem)]">
      {header}

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-3">
        <StatCard
          icon={Building2}
          iconClass="bg-gradient-to-br from-primary-500 to-secondary-500 text-white"
          label="Administraciones"
          value={administrations.length}
        />
        <StatCard
          icon={CircleCheck}
          iconClass="bg-success-100 text-success-600"
          label="Activas"
          value={active}
          caption={`de ${administrations.length}`}
        />
        <StatCard
          icon={CircleOff}
          iconClass="bg-neutral-100 text-neutral-500"
          label="Inactivas"
          value={administrations.length - active}
        />
      </div>

      <section className="flex flex-1 flex-col overflow-hidden rounded-2xl bg-white ring-1 ring-neutral-200">
        <div className="grid gap-2 border-b border-neutral-100 p-4 sm:grid-cols-[1fr_minmax(0,13rem)]">
          <label className="relative">
            <span className="sr-only">Buscar por nombre</span>
            <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-neutral-400" />
            <input
              type="search"
              placeholder="Buscar por nombre..."
              value={search}
              onChange={(event) => {
                setSearch(event.target.value);
                setPage(0);
              }}
              className="h-12 w-full rounded-lg border border-neutral-300 bg-white pr-3 pl-9 text-sm text-neutral-900 outline-none transition-all hover:border-primary-400 focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 md:h-10"
            />
          </label>
          <Select
            value={statusFilter}
            onValueChange={(value) => {
              setStatusFilter(value);
              setPage(0);
            }}
          >
            <SelectTrigger aria-label="Filtrar por estado" className="h-12 rounded-lg md:h-10">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={ALL} className="min-h-10">Todos los estados</SelectItem>
              <SelectItem value="active" className="min-h-10">Activas</SelectItem>
              <SelectItem value="inactive" className="min-h-10">Inactivas</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="flex-1">
          <table className="hidden w-full table-fixed text-sm lg:table">
            <thead className="bg-neutral-50">
              <tr className="border-b border-neutral-200 text-center text-xs text-neutral-500 [&>th]:px-3 [&>th]:py-3 [&>th]:font-medium [&>th:not(:last-child)]:border-r [&>th:not(:last-child)]:border-neutral-200 [&>th:first-child]:pl-4 [&>th:first-child]:text-left">
                <th>Nombre</th>
                <th className="w-36">Administradores</th>
                <th className="w-28">Espacios</th>
                <th className="w-40">Cuenta de cobro</th>
                <th className="w-32">Estado</th>
                <th className="w-32">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {visible.map((administration) => (
                <tr
                  key={administration.id}
                  className={cn(
                    "text-center transition-colors hover:bg-primary-50/50 [&>td]:px-3 [&>td]:py-3 [&>td:first-child]:pl-4 [&>td:first-child]:text-left",
                    !administration.isActive && "text-neutral-400"
                  )}
                >
                  <td>
                    <div className="flex min-w-0 items-center gap-3">
                      <AdministrationTile administration={administration} />
                      <p className={cn("truncate font-medium", administration.isActive && "text-neutral-900")}>
                        {administration.name}
                      </p>
                    </div>
                  </td>
                  <td className={cn("tabular-nums", administration.isActive && "text-neutral-700")}>
                    {administration.adminCount}
                  </td>
                  <td className={cn("tabular-nums", administration.isActive && "text-neutral-700")}>
                    {administration.spaceCount}
                  </td>
                  <td>
                    <PaymentAccountBadge administration={administration} />
                  </td>
                  <td>
                    <StatusBadge isActive={administration.isActive} feminine />
                  </td>
                  <td>
                    <RowActions administration={administration} {...handlers(administration)} align="center" />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          <ul className="divide-y divide-neutral-100 lg:hidden">
            {visible.map((administration) => (
              <li
                key={administration.id}
                className="flex items-start gap-3 px-4 py-3.5 transition-colors hover:bg-primary-50/50"
              >
                <span className="mt-0.5">
                  <AdministrationTile administration={administration} />
                </span>
                <div className="min-w-0 flex-1 space-y-1.5">
                  <p
                    className={cn(
                      "truncate text-sm font-semibold",
                      administration.isActive ? "text-neutral-900" : "text-neutral-400"
                    )}
                  >
                    {administration.name}
                  </p>
                  <p className="text-xs text-neutral-500">
                    {administration.adminCount} administradores · {administration.spaceCount} espacios
                  </p>
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1.5">
                    <PaymentAccountBadge administration={administration} />
                    <StatusBadge isActive={administration.isActive} feminine />
                  </div>
                </div>
                <RowActions administration={administration} {...handlers(administration)} />
              </li>
            ))}
          </ul>
        </div>

        <ListFooter
          shown={visible.length}
          total={filtered.length}
          noun="administraciones"
          page={currentPage}
          pageCount={pageCount}
          onPageChange={setPage}
        />
      </section>

      <AdministrationStatusDialog
        administration={administrationToConfirm}
        isPending={isChanging}
        onConfirm={changeStatus}
        onClose={() => setAdministrationToConfirm(null)}
      />
    </div>
  );
}
