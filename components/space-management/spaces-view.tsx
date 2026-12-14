"use client";

import { useEffect, useOptimistic, useState, useTransition } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { toast } from "sonner";
import { CircleCheck, CircleOff, Eye, House, Pencil, Plus, Search } from "lucide-react";
import { ListEmptyState } from "@/components/list-empty-state";
import { CategoryBadge } from "@/components/space-management/space-badges";
import { SpaceStatusDialog, type StatusTarget } from "@/components/space-management/space-status-dialog";
import { SpaceThumbnail } from "@/components/space-management/space-thumbnail";
import { SPACE_CATEGORY_LABELS } from "@/components/spaces/space-labels";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ActionButton } from "@/components/work-screen/action-button";
import { ListFooter } from "@/components/work-screen/list-footer";
import { StatusBadge } from "@/components/work-screen/status-badge";
import { activateSpace, deactivateSpace } from "@/lib/actions/spaces";
import type { SpaceFilters, SpaceListItem } from "@/lib/data/spaces";
import { SpaceCategory } from "@/lib/enums";
import { cn } from "@/lib/utils";

const PAGE_SIZE = 10;
const ALL = "all";
const SEARCH_DELAY_MS = 300;


type SpaceRow = SpaceListItem & { pending?: boolean };

interface SpacesViewProps {
  spaces: SpaceListItem[];
  filters: SpaceFilters;
}

function RowActions({
  space,
  onView,
  onEdit,
  onToggle,
  align = "end",
}: {
  space: SpaceRow;
  onView: () => void;
  onEdit: () => void;
  onToggle: () => void;
  align?: "center" | "end";
}) {
  return (
    <span className={cn("flex gap-1", align === "center" ? "justify-center" : "justify-end")}>
      <ActionButton label="Editar" ariaLabel={`Editar ${space.name}`} icon={Pencil} tone="secondary" onClick={onEdit} />
      {space.isActive ? (
        <ActionButton
          label="Desactivar"
          ariaLabel={`Desactivar ${space.name}`}
          icon={CircleOff}
          tone="error"
          pending={space.pending}
          onClick={onToggle}
        />
      ) : (
        <ActionButton
          label="Activar"
          ariaLabel={`Activar ${space.name}`}
          icon={CircleCheck}
          tone="success"
          pending={space.pending}
          onClick={onToggle}
        />
      )}
      <ActionButton label="Ver detalle" ariaLabel={`Ver el detalle de ${space.name}`} icon={Eye} tone="primary" onClick={onView} />
    </span>
  );
}

export function SpacesView({ spaces: savedSpaces, filters }: SpacesViewProps) {
  const router = useRouter();
  const pathname = usePathname();
  const [isFiltering, startFiltering] = useTransition();
  const [isChanging, startChanging] = useTransition();
  const [search, setSearch] = useState(filters.name ?? "");
  const [page, setPage] = useState(0);
  const [spaceToConfirm, setSpaceToConfirm] = useState<StatusTarget | null>(null);

  const [spaces, showStatusChange] = useOptimistic<SpaceRow[], string>(savedSpaces, (current, spaceId) =>
    current.map((space) => (space.id === spaceId ? { ...space, isActive: !space.isActive, pending: true } : space))
  );

  // The filters live in the address, so the server applies them.
  function applyFilters(next: SpaceFilters) {
    const merged = { ...filters, ...next };
    const searchParams = new URLSearchParams();
    if (merged.category) searchParams.set("category", merged.category);
    if (merged.isActive !== undefined) searchParams.set("isActive", String(merged.isActive));
    if (merged.name) searchParams.set("name", merged.name);
    setPage(0);
    startFiltering(() => router.replace(searchParams.size ? `${pathname}?${searchParams}` : pathname, { scroll: false }));
  }

  // The name filter waits until the user stops typing.
  useEffect(() => {
    if (search.trim() === (filters.name ?? "")) return;
    const timer = setTimeout(() => applyFilters({ name: search.trim() || undefined }), SEARCH_DELAY_MS);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- only the typed text restarts the wait
  }, [search]);


  const pageCount = Math.max(1, Math.ceil(spaces.length / PAGE_SIZE));
  const currentPage = Math.min(page, pageCount - 1);
  const visible = spaces.slice(currentPage * PAGE_SIZE, (currentPage + 1) * PAGE_SIZE);

  function changeStatus(space: StatusTarget) {
    setSpaceToConfirm(null);
    startChanging(async () => {
      showStatusChange(space.id);
      const result = space.isActive ? await deactivateSpace(space.id) : await activateSpace(space.id);
      if (result.success) {
        toast.success(result.message);
      } else {
        toast.error(result.message);
      }
    });
  }

  const handlers = (space: SpaceRow) => ({
    onView: () => router.push(`/admin/spaces/${space.id}`),
    onEdit: () => router.push(`/admin/spaces/${space.id}/edit`),
    onToggle: () => setSpaceToConfirm(space),
  });

  const hasFilters = filters.category !== undefined || filters.isActive !== undefined || filters.name !== undefined;

  const header = (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <h1 className="font-heading text-2xl font-bold text-neutral-900 sm:text-3xl">Espacios</h1>
      <Button asChild variant="gradient" className="w-full sm:w-auto">
        <Link href="/admin/spaces/new">
          <Plus className="size-4" />
          Crear espacio
        </Link>
      </Button>
    </div>
  );

  if (spaces.length === 0 && !hasFilters) {
    return (
      <div className="flex flex-col gap-5">
        {header}
        <ListEmptyState
          icon={House}
          title="No hay espacios registrados."
          action={{ label: "Crear el primer espacio", icon: Plus, onClick: () => router.push("/admin/spaces/new") }}
        />
      </div>
    );
  }

  return (
    <div className="flex min-h-[calc(100dvh-6rem)] flex-col gap-5 md:min-h-[calc(100dvh-2.5rem)] lg:min-h-[calc(100dvh-4rem)]">
      {header}

      <section className="flex flex-1 flex-col overflow-hidden rounded-2xl bg-white ring-1 ring-neutral-200">
        <div className="grid gap-2 border-b border-neutral-100 p-4 sm:grid-cols-2 lg:grid-cols-[1fr_minmax(0,13rem)_minmax(0,13rem)]">
          <label className="relative sm:col-span-2 lg:col-span-1">
            <span className="sr-only">Buscar por nombre</span>
            <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-neutral-400" />
            <input
              type="search"
              placeholder="Buscar por nombre..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              className="h-12 w-full rounded-lg border border-neutral-300 bg-white pr-3 pl-9 text-sm text-neutral-900 outline-none transition-all hover:border-primary-400 focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 md:h-10"
            />
          </label>
          <Select
            value={filters.category ?? ALL}
            onValueChange={(value) => applyFilters({ category: value === ALL ? undefined : (value as SpaceCategory) })}
          >
            <SelectTrigger aria-label="Filtrar por categoría" className="h-12 rounded-lg md:h-10">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={ALL} className="min-h-10">Todas las categorías</SelectItem>
              {Object.values(SpaceCategory).map((category) => (
                <SelectItem key={category} value={category} className="min-h-10">
                  {SPACE_CATEGORY_LABELS[category]}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select
            value={filters.isActive === undefined ? ALL : String(filters.isActive)}
            onValueChange={(value) => applyFilters({ isActive: value === ALL ? undefined : value === "true" })}
          >
            <SelectTrigger aria-label="Filtrar por estado" className="h-12 rounded-lg md:h-10">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={ALL} className="min-h-10">Todos los estados</SelectItem>
              <SelectItem value="true" className="min-h-10">Activos</SelectItem>
              <SelectItem value="false" className="min-h-10">Inactivos</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className={cn("flex-1 transition-opacity", isFiltering && "opacity-60")}>
              <table className="hidden w-full table-fixed text-sm lg:table">
                <thead className="bg-neutral-50">
                  <tr className="border-b border-neutral-200 text-center text-xs text-neutral-500 [&>th]:px-3 [&>th]:py-3 [&>th]:font-medium [&>th:not(:last-child)]:border-r [&>th:not(:last-child)]:border-neutral-200 [&>th:first-child]:pl-4 [&>th:first-child]:text-left">
                    <th>Nombre</th>
                    <th className="w-40">Categoría</th>
                    <th className="w-28">Capacidad</th>
                    <th className="w-32">Estado</th>
                    <th className="w-40">Acciones</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-100">
                  {visible.map((space) => (
                    <tr
                      key={space.id}
                      className={cn(
                        "text-center transition-colors hover:bg-primary-50/50 [&>td]:px-3 [&>td]:py-3 [&>td:first-child]:pl-4 [&>td:first-child]:text-left",
                        !space.isActive && "text-neutral-400"
                      )}
                    >
                      <td>
                        <div className="flex min-w-0 items-center gap-3">
                          <SpaceThumbnail category={space.category} isActive={space.isActive} className="size-10" />
                          <p className={cn("truncate font-medium", space.isActive && "text-neutral-900")}>{space.name}</p>
                        </div>
                      </td>
                      <td>
                        <CategoryBadge category={space.category} muted={!space.isActive} />
                      </td>
                      <td className={cn("tabular-nums", space.isActive && "text-neutral-700")}>{space.capacity}</td>
                      <td>
                        <StatusBadge isActive={space.isActive} />
                      </td>
                      <td>
                        <RowActions space={space} {...handlers(space)} align="center" />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              <ul className="divide-y divide-neutral-100 lg:hidden">
                {visible.map((space) => (
                  <li key={space.id} className="flex items-start gap-3 px-4 py-3.5 transition-colors hover:bg-primary-50/50">
                    <SpaceThumbnail category={space.category} isActive={space.isActive} className="mt-0.5 size-10" />
                    <div className="min-w-0 flex-1 space-y-1.5">
                      <p
                        className={cn(
                          "truncate text-sm font-semibold",
                          space.isActive ? "text-neutral-900" : "text-neutral-400"
                        )}
                      >
                        {space.name}
                      </p>
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-1.5 text-xs text-neutral-500">
                        <CategoryBadge category={space.category} muted={!space.isActive} />
                        <span className="whitespace-nowrap">{space.capacity} personas</span>
                        <StatusBadge isActive={space.isActive} />
                      </div>
                    </div>
                    <RowActions space={space} {...handlers(space)} />
                  </li>
                ))}
              </ul>
        </div>

        <ListFooter
          shown={visible.length}
          total={spaces.length}
          noun="espacios"
          page={currentPage}
          pageCount={pageCount}
          onPageChange={setPage}
        />
      </section>

      <SpaceStatusDialog
        space={spaceToConfirm}
        isPending={isChanging}
        onConfirm={changeStatus}
        onClose={() => setSpaceToConfirm(null)}
      />
    </div>
  );
}
